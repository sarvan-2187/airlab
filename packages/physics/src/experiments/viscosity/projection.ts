import type { DropSample } from './drops';

export type Pixel = { x: number; y: number };
export type Marks = readonly [Pixel, Pixel];
export type TrackedPoint = { t: number } & ((Pixel & { found: true }) | { found: false });

/** Signed projection onto the ruler. Misses count for tracking quality only. */
export function toDropSamples(points: readonly TrackedPoint[], [a,b]: Marks, distanceM: number): DropSample[] {
  const dx = b.x - a.x, dy = b.y - a.y;
  const squared = dx * dx + dy * dy;
  if (!(squared > 0 && distanceM > 0 && Number.isFinite(squared + distanceM))) {
    throw new RangeError('Invalid ruler scale');
  }
  return points.map(p => ({
    t: p.t, found: p.found,
    y: p.found ? ((p.x - a.x) * dx + (p.y - a.y) * dy) / squared * distanceM : 0,
  }));
}
