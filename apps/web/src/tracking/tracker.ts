// Bob tracker: keep pixels near the sampled HSV colour, label connected
// patches, and return the centroid of the largest patch near the last
// position. Pure functions over raw RGBA bytes so it runs in tests and,
// if the UI ever lags, in a Web Worker unchanged.

export type Frame = { data: Uint8ClampedArray; width: number; height: number };
export type Hsv = { h: number; s: number; v: number }; // h in degrees 0..360, s and v 0..1
export type Point = { x: number; y: number };
export type Hit = Point & { area: number };

/** Colour tolerances. Tuned on the phone; kept here so they are easy to find. */
export const MATCH = {
  hueTolDeg: 18,
  minSat: 0.25,       // floor: below this, hue is unreliable
  satFactor: 0.45,    // pixel saturation must be at least this share of the sample's
  minVal: 0.15,
  valFactor: 0.35,    // pixel brightness must be at least this share of the sample's
  windowPx: 64,       // half size of the search box around the last position
  minAreaPx: 6,       // smaller patches are noise
} as const;

/** Lowest sample saturation we can track; paler bobs need coloured tape. */
export const MIN_TARGET_SAT = 0.2;

export function rgbToHsv(r: number, g: number, b: number): Hsv {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max === 0 ? 0 : d / max, v: max / 255 };
}

/** Mean colour of a small square around (x, y); hue is averaged on the circle. */
export function sampleHsv(frame: Frame, x: number, y: number, radius = 2): Hsv {
  let sx = 0;
  let sy = 0;
  let ss = 0;
  let sv = 0;
  let n = 0;
  const cx = Math.round(x);
  const cy = Math.round(y);
  for (let yy = cy - radius; yy <= cy + radius; yy++) {
    if (yy < 0 || yy >= frame.height) continue;
    for (let xx = cx - radius; xx <= cx + radius; xx++) {
      if (xx < 0 || xx >= frame.width) continue;
      const i = (yy * frame.width + xx) * 4;
      const { h, s, v } = rgbToHsv(frame.data[i]!, frame.data[i + 1]!, frame.data[i + 2]!);
      const rad = (h * Math.PI) / 180;
      sx += Math.cos(rad) * s;
      sy += Math.sin(rad) * s;
      ss += s;
      sv += v;
      n++;
    }
  }
  if (n === 0) return { h: 0, s: 0, v: 0 };
  let h = (Math.atan2(sy, sx) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { h, s: ss / n, v: sv / n };
}

export type Tracker = {
  /** Finds the bob. With `near`, searches a box around it; otherwise the whole frame. */
  find(frame: Frame, target: Hsv, near: Point | null): Hit | null;
};

/** Allocates the work buffers once for a given frame size. */
export function createTracker(width: number, height: number): Tracker {
  const size = width * height;
  const mask = new Uint8Array(size);
  const stack = new Int32Array(size);

  return {
    find(frame, target, near) {
      const { data } = frame;
      const satMin = Math.max(MATCH.minSat, target.s * MATCH.satFactor);
      const valMin = Math.max(MATCH.minVal, target.v * MATCH.valFactor);
      const maxByte = valMin * 255;

      let x0 = 0;
      let y0 = 0;
      let x1 = width - 1;
      let y1 = height - 1;
      if (near) {
        x0 = Math.max(0, Math.floor(near.x - MATCH.windowPx));
        y0 = Math.max(0, Math.floor(near.y - MATCH.windowPx));
        x1 = Math.min(width - 1, Math.ceil(near.x + MATCH.windowPx));
        y1 = Math.min(height - 1, Math.ceil(near.y + MATCH.windowPx));
      }

      // 1. Mask: 1 = matches the colour, 0 = not, inside the search box only.
      for (let y = y0; y <= y1; y++) {
        let p = y * width + x0;
        let i = p * 4;
        for (let x = x0; x <= x1; x++, p++, i += 4) {
          const r = data[i]!;
          const g = data[i + 1]!;
          const b = data[i + 2]!;
          const max = r > g ? (r > b ? r : b) : g > b ? g : b;
          if (max < maxByte) {
            mask[p] = 0;
            continue;
          }
          const min = r < g ? (r < b ? r : b) : g < b ? g : b;
          const d = max - min;
          if (d < satMin * max || d === 0) {
            mask[p] = 0;
            continue;
          }
          let h: number;
          if (max === r) h = ((g - b) / d) * 60;
          else if (max === g) h = ((b - r) / d + 2) * 60;
          else h = ((r - g) / d + 4) * 60;
          if (h < 0) h += 360;
          let dh = h > target.h ? h - target.h : target.h - h;
          if (dh > 180) dh = 360 - dh;
          mask[p] = dh <= MATCH.hueTolDeg ? 1 : 0;
        }
      }

      // 2. Flood fill each patch (4-connected), keep the largest.
      let best: Hit | null = null;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const start = y * width + x;
          if (mask[start] !== 1) continue;
          mask[start] = 2;
          let top = 0;
          stack[top++] = start;
          let area = 0;
          let sumX = 0;
          let sumY = 0;
          while (top > 0) {
            const p = stack[--top]!;
            const py = (p / width) | 0;
            const px = p - py * width;
            area++;
            sumX += px;
            sumY += py;
            if (px > x0 && mask[p - 1] === 1) { mask[p - 1] = 2; stack[top++] = p - 1; }
            if (px < x1 && mask[p + 1] === 1) { mask[p + 1] = 2; stack[top++] = p + 1; }
            if (py > y0 && mask[p - width] === 1) { mask[p - width] = 2; stack[top++] = p - width; }
            if (py < y1 && mask[p + width] === 1) { mask[p + width] = 2; stack[top++] = p + width; }
          }
          if (area >= MATCH.minAreaPx && (!best || area > best.area)) {
            best = { x: sumX / area, y: sumY / area, area };
          }
        }
      }
      return best;
    },
  };
}
