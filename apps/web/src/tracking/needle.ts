// Needle reader: the angle of a compass or meter needle in a camera frame, from
// the pivot and the needle's coloured tip, each tapped once. Pure functions over
// raw RGBA bytes, like the bob tracker. Angles in degrees, clockwise as seen on screen.
import { MATCH, MIN_TARGET_SAT, rgbToHsv, sampleHsv } from './tracker';
import type { Frame, Hsv, Point } from './tracker';

const DEG = 180 / Math.PI;
/** The short way round: -180 to 180. */
const wrap = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;

/** Angle of `tip` about `pivot`, from a zero direction. 0 bearing is straight up the frame. */
export const angleFrom = (pivot: Point, tip: Point, zeroDeg: number) => wrap(Math.atan2(tip.x - pivot.x, pivot.y - tip.y) * DEG - zeroDeg);

/** Closer than this, one pixel is several degrees. */
const MIN_RADIUS_PX = 24;
/** The middle of the coloured part keeps its distance from the pivot: from a needle coloured all along one half to a small mark at the tip. */
const RING = { from: 0.25, to: 1.35 };
/** Longer than this many times its width, a patch shows its own direction. */
const LONG = 2.2;
const MIN_PIXELS = 6;

export type NeedleReader = {
  /** The two taps. False if the tip has no colour to follow or is too near the pivot. */
  pick(frame: Frame, pivot: Point, tip: Point): boolean;
  /** A point on the needle, always the same distance out, or null if it is not seen in this frame. Turn it into an angle with angleFrom(). */
  read(frame: Frame): Point | null;
};

export function createNeedleReader(width: number, height: number): NeedleReader {
  let at: { pivot: Point; radius: number; colour: Hsv } | null = null;
  const weight = new Float32Array(width * height);
  const stack = new Int32Array(width * height);

  return {
    pick(frame, pivot, tip) {
      const radius = Math.hypot(tip.x - pivot.x, tip.y - pivot.y);
      const colour = sampleHsv(frame, tip.x, tip.y);
      at = radius >= MIN_RADIUS_PX && colour.s >= Math.max(MIN_TARGET_SAT, MATCH.minSat) ? { pivot, radius, colour } : null;
      return at !== null;
    },
    read({ data }) {
      if (!at) return null;
      const { pivot, radius, colour } = at;
      // Everything the needle's colour in a box around the pivot. Pixels on an edge are half dial, so they count for less.
      const reach = radius * 1.8;
      const x0 = Math.max(0, Math.floor(pivot.x - reach));
      const y0 = Math.max(0, Math.floor(pivot.y - reach));
      const x1 = Math.min(width - 1, Math.ceil(pivot.x + reach));
      const y1 = Math.min(height - 1, Math.ceil(pivot.y + reach));
      const satMin = Math.max(MATCH.minSat, colour.s * MATCH.satFactor);
      const valMin = Math.max(MATCH.minVal, colour.v * MATCH.valFactor);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = (y * width + x) * 4;
          const { h, s, v } = rgbToHsv(data[i]!, data[i + 1]!, data[i + 2]!);
          weight[y * width + x] = s >= satMin && v >= valMin && Math.abs(wrap(h - colour.h)) <= MATCH.hueTolDeg ? s : 0;
        }
      }
      // The heaviest whole patch at the needle's distance. Whole, so an unsteady pivot tap cannot cut it crooked.
      let best: Point | null = null;
      let most = 0;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (weight[y * width + x] === 0) continue;
          let top = 0;
          let [n, w, mx, my, xx, yy, xy] = [0, 0, 0, 0, 0, 0, 0];
          const visit = (px: number, py: number) => {
            const at = py * width + px;
            const v = weight[at]!;
            if (v === 0) return;
            weight[at] = 0;
            stack[top++] = at;
            const dx = px - pivot.x;
            const dy = py - pivot.y;
            n++;
            w += v;
            mx += v * dx;
            my += v * dy;
            xx += v * dx * dx;
            yy += v * dy * dy;
            xy += v * dx * dy;
          };
          visit(x, y);
          while (top > 0) {
            const at = stack[--top]!;
            const py = (at / width) | 0;
            const px = at - py * width;
            for (let ny = Math.max(y0, py - 1); ny <= Math.min(y1, py + 1); ny++) for (let nx = Math.max(x0, px - 1); nx <= Math.min(x1, px + 1); nx++) visit(nx, ny);
          }
          if (n < MIN_PIXELS || w <= most) continue;
          mx /= w;
          my /= w;
          const r = Math.hypot(mx, my);
          if (r < radius * RING.from || r > radius * RING.to) continue;
          most = w;
          best = { x: pivot.x + mx, y: pivot.y + my };
          // A long patch: go out along its own axis, where a pixel is a smaller angle.
          const a = xx / w - mx * mx;
          const c = yy / w - my * my;
          const b = xy / w - mx * my;
          const mid = (a + c) / 2;
          const half = Math.hypot((a - c) / 2, b);
          const long = Math.sqrt(mid + half);
          if (long < LONG * Math.sqrt(Math.max(0.1, mid - half))) continue;
          const tilt = Math.atan2(2 * b, a - c) / 2;
          const out = Math.cos(tilt) * mx + Math.sin(tilt) * my < 0 ? -long : long;
          best.x += 1.7 * out * Math.cos(tilt);
          best.y += 1.7 * out * Math.sin(tilt);
        }
      }
      return best;
    },
  };
}

/** Below this much turning, a short arc says little about its centre. */
const FIT = { minTurnDeg: 50, maxMovePx: 12, maxMissPx: 1.5 } as const; // tune

/**
 * The true pivot, from tips seen at several angles: they lie on a circle around it. A thumb
 * misses by a few pixels, and on a compass a few pixels is a few degrees. Gives back the tap
 * when the needle has not turned far enough, or the points do not make a circle near it.
 */
export function fitPivot(tips: readonly Point[], tapped: Point): Point {
  if (tips.length < 3) return tapped;
  const turns = tips.map((p) => angleFrom(tapped, p, angleFrom(tapped, tips[0]!, 0)));
  if (Math.max(...turns) - Math.min(...turns) < FIT.minTurnDeg) return tapped;
  // Least squares for x² + y² = a x + b y + c, measured from the mean so c drops out.
  const n = tips.length;
  const cx = tips.reduce((a, p) => a + p.x, 0) / n;
  const cy = tips.reduce((a, p) => a + p.y, 0) / n;
  let [xx, yy, xy, xz, yz] = [0, 0, 0, 0, 0];
  for (const p of tips) {
    const x = p.x - cx;
    const y = p.y - cy;
    const z = x * x + y * y;
    xx += x * x;
    yy += y * y;
    xy += x * y;
    xz += x * z;
    yz += y * z;
  }
  const det = 2 * (xx * yy - xy * xy);
  if (Math.abs(det) < 1e-6) return tapped;
  const fit = { x: cx + (xz * yy - yz * xy) / det, y: cy + (yz * xx - xz * xy) / det };
  const radii = tips.map((p) => Math.hypot(p.x - fit.x, p.y - fit.y));
  const mean = radii.reduce((a, b) => a + b, 0) / n;
  const miss = Math.max(...radii.map((r) => Math.abs(r - mean)));
  return miss <= FIT.maxMissPx && Math.hypot(fit.x - tapped.x, fit.y - tapped.y) <= FIT.maxMovePx ? fit : tapped;
}

/** One frame: its media time in seconds and the needle's angle, null if it was not seen. */
export type NeedleSample = { t: number; deg: number | null };

export const SETTLE = { windowS: 1, withinDeg: 0.5, seenShare: 0.9 } as const;

/** The steady angle over the last second, and how far it strayed; null while the needle still moves. */
export function settled(samples: readonly NeedleSample[]): { deg: number; spread: number } | null {
  const end = samples[samples.length - 1];
  if (!end || end.deg === null || end.t - samples[0]!.t < SETTLE.windowS - 1e-6) return null;
  const last = samples.filter((s) => s.t >= end.t - SETTLE.windowS - 1e-6);
  const offs = last.flatMap((s) => (s.deg === null ? [] : [wrap(s.deg - end.deg!)]));
  if (offs.length < last.length * SETTLE.seenShare) return null;
  const mean = offs.reduce((a, b) => a + b, 0) / offs.length;
  const spread = Math.max(...offs.map((o) => Math.abs(o - mean)));
  return spread <= SETTLE.withinDeg ? { deg: wrap(end.deg + mean), spread } : null;
}

/** The largest swing away from zero between two times, signed, with its time. */
export function peak(samples: readonly NeedleSample[], fromS: number, toS: number): { deg: number; t: number } | null {
  let best: { deg: number; t: number } | null = null;
  for (const { t, deg } of samples) {
    if (deg !== null && t >= fromS && t <= toS && (!best || Math.abs(deg) > Math.abs(best.deg))) best = { deg, t };
  }
  return best;
}
