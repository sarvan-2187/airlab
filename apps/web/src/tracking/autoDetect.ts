// Suggests the pivot and the bob from one still frame, so the student only
// has to confirm them. Bob: the one compact, strongly coloured patch. Pivot:
// follow the string up from the bob until it ends. When either is unclear it
// suggests nothing and the student taps as before. Pure: runs in tests.
import { rgbToHsv } from './tracker';
import type { Frame, Point } from './tracker';

export const DETECT = {
  minSat: 0.45, // tape colours; skin and walls sit lower
  minVal: 0.3,
  minAreaPx: 20,
  maxAreaShare: 0.08, // a patch this big is a wall or a shirt, not a bob
  minFill: 0.55, // share of the bounding box the patch covers: round or square bobs
  maxAspect: 2,
  clearWin: 1.6, // the best patch must score this many times the next
  rayMaxDeg: 50, // the string leans at most this far from vertical while held
  edgeContrast: 18, // grey levels between the string and the wall beside it
  sidePx: 3,
  maxGapPx: 3,
  minStringPx: 30,
} as const;

export type BobGuess = Point & { radius: number };
export type Detection = { pivot: Point; bob: Point };

/** The bob: the strongly coloured, compact patch that clearly beats every other. */
export function findBob(frame: Frame): BobGuess | null {
  const { width: w, height: h, data } = frame;
  const mask = new Uint8Array(w * h);
  const sat = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const { s, v } = rgbToHsv(data[i * 4]!, data[i * 4 + 1]!, data[i * 4 + 2]!);
    if (s >= DETECT.minSat && v >= DETECT.minVal) {
      mask[i] = 1;
      sat[i] = s;
    }
  }
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  const found: Array<BobGuess & { score: number }> = [];
  for (let start = 0; start < w * h; start++) {
    if (!mask[start] || seen[start]) continue;
    let area = 0, sx = 0, sy = 0, ss = 0;
    let x0 = w, x1 = 0, y0 = h, y1 = 0;
    stack.push(start);
    seen[start] = 1;
    while (stack.length) {
      const i = stack.pop()!;
      const x = i % w;
      const y = (i - x) / w;
      area++;
      sx += x;
      sy += y;
      ss += sat[i]!;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      const next = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1];
      for (const j of next) {
        if (j >= 0 && mask[j] && !seen[j]) {
          seen[j] = 1;
          stack.push(j);
        }
      }
    }
    const bw = x1 - x0 + 1;
    const bh = y1 - y0 + 1;
    const fill = area / (bw * bh);
    const aspect = Math.max(bw, bh) / Math.min(bw, bh);
    if (area < DETECT.minAreaPx || area > DETECT.maxAreaShare * w * h) continue;
    if (fill < DETECT.minFill || aspect > DETECT.maxAspect) continue;
    found.push({ x: sx / area, y: sy / area, radius: Math.max(bw, bh) / 2, score: area * fill * (ss / area) });
  }
  found.sort((a, b) => b.score - a.score);
  const [best, next] = found;
  if (!best) return null;
  if (next && best.score < DETECT.clearWin * next.score) return null;
  return { x: best.x, y: best.y, radius: best.radius };
}

function grey(frame: Frame, x: number, y: number): number | null {
  const xi = Math.round(x);
  const yi = Math.round(y);
  if (xi < 0 || yi < 0 || xi >= frame.width || yi >= frame.height) return null;
  const i = (yi * frame.width + xi) * 4;
  return 0.299 * frame.data[i]! + 0.587 * frame.data[i + 1]! + 0.114 * frame.data[i + 2]!;
}

/** Walks up from the bob at each lean; the lean with the longest unbroken line is the string. Its far end is the pivot. */
export function findPivot(frame: Frame, bob: BobGuess): Point | null {
  let best: { len: number; end: Point } | null = null;
  for (let deg = -DETECT.rayMaxDeg; deg <= DETECT.rayMaxDeg; deg += 1) {
    const a = (deg * Math.PI) / 180;
    const ux = Math.sin(a);
    const uy = -Math.cos(a);
    const px = -uy; // across the string
    const py = ux;
    let gap = 0;
    let len = 0;
    let end: Point | null = null;
    for (let d = bob.radius + 2; ; d++) {
      const x = bob.x + ux * d;
      const y = bob.y + uy * d;
      const c = grey(frame, x, y);
      const l = grey(frame, x + px * DETECT.sidePx, y + py * DETECT.sidePx);
      const r = grey(frame, x - px * DETECT.sidePx, y - py * DETECT.sidePx);
      if (c === null || l === null || r === null) break;
      const onLine = Math.abs(c - l) >= DETECT.edgeContrast && Math.abs(c - r) >= DETECT.edgeContrast && Math.sign(c - l) === Math.sign(c - r);
      if (onLine) {
        gap = 0;
        len = d - bob.radius;
        end = { x, y };
      } else if (end || d - bob.radius > DETECT.maxGapPx * 2) {
        if (++gap > DETECT.maxGapPx) break;
      }
    }
    if (end && len >= DETECT.minStringPx && (!best || len > best.len)) best = { len, end };
  }
  return best?.end ?? null;
}

/**
 * The top of a spring: climbs straight up from the mass, row by row, while the
 * band above it holds something that differs from the wall on both sides. A
 * coil zigzags, so this looks across a band, not along one thin line.
 */
export function findSpringTop(frame: Frame, bob: BobGuess): Point | null {
  const half = Math.max(8, Math.round(bob.radius * 1.2));
  let gap = 0;
  let top: Point | null = null;
  for (let y = Math.round(bob.y - bob.radius - 2); y >= 0; y--) {
    const wl = grey(frame, bob.x - half - 6, y);
    const wr = grey(frame, bob.x + half + 6, y);
    if (wl === null || wr === null) break;
    const wall = (wl + wr) / 2;
    let sx = 0;
    let n = 0;
    for (let x = bob.x - half; x <= bob.x + half; x++) {
      const c = grey(frame, x, y);
      if (c !== null && Math.abs(c - wall) >= DETECT.edgeContrast) {
        sx += x;
        n++;
      }
    }
    if (n > 0) {
      gap = 0;
      top = { x: sx / n, y };
    } else if (++gap > DETECT.maxGapPx * 2) break;
  }
  if (!top || bob.y - bob.radius - top.y < DETECT.minStringPx) return null;
  return top;
}

/** Both points, or null when either is not clear enough to suggest. */
export function detectPoints(frame: Frame, mode: 'pendulum' | 'spring' = 'pendulum'): Detection | null {
  const bob = findBob(frame);
  if (!bob) return null;
  const pivot = mode === 'spring' ? findSpringTop(frame, bob) : findPivot(frame, bob);
  return pivot ? { pivot, bob: { x: bob.x, y: bob.y } } : null;
}
