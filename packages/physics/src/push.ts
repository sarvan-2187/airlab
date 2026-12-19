// Pushed release, from the bob's own path. A bob let go from rest can never
// swing out past the angle it was held at: friction only takes energy away.
// So if the swing goes clearly wider than the held angle, on either side, the
// bob was pushed. Pure, and cheap: it reads the samples once after the run.
//
// Not one of the five mistake rules: it is an optional warning, off by default,
// and its margin has not been tuned on real pushed releases yet.

import type { Sample } from '@airlab/contracts';

const DEG = 180 / Math.PI;

/** The bob must sit still for this many frames before the release to count as held. */
export const HELD_MIN_FRAMES = 5;
/** Spread of the held frames, degrees: a hand is never perfectly still. */
export const HELD_SPREAD_DEG = 2;
/** The bob has left the hand once it is this far from the held angle, degrees. */
export const RELEASE_MOVE_DEG = 2;
/** Below this held angle there is too little swing to judge, degrees. */
export const HELD_MIN_DEG = 3;
/**
 * How much wider than the held angle the swing must go to call it a push:
 * the larger of 3° and 10% of the held angle. A pivot tapped a few pixels off
 * reads one side wider than the other by up to about 2°.
 */
export function pushMarginDeg(heldDeg: number): number {
  return Math.max(3, 0.1 * heldDeg);
}

export type ReleaseCheck = {
  /** The angle the bob was held at, degrees, unsigned. */
  heldDeg: number;
  /** The widest angle the first swing reached after the release, degrees, unsigned. */
  firstSwingDeg: number;
  /** Media time of the release, seconds. */
  releaseT: number;
  pushed: boolean;
};

/**
 * Null when the run gives nothing to judge: no still stretch before the
 * release (the bob was already moving when Start was pressed), or a held
 * angle too small to tell a push from noise.
 */
export function releaseCheck(samples: Sample[], pivot: { x: number; y: number }): ReleaseCheck | null {
  const pts = samples.filter((s) => s.found).map((s) => ({ t: s.t, a: Math.atan2(s.x - pivot.x, s.y - pivot.y) * DEG }));
  if (pts.length < HELD_MIN_FRAMES + 4) return null;

  // The held stretch: the frames before the bob first moves away from where it started.
  const start = median(pts.slice(0, HELD_MIN_FRAMES).map((p) => p.a));
  const rel = pts.findIndex((p) => Math.abs(p.a - start) > RELEASE_MOVE_DEG);
  if (rel < HELD_MIN_FRAMES) return null;
  // A bob let go from rest starts slowly, so the frames just before rel are
  // already moving: keep only the ones still near where it was held.
  const first = pts.slice(0, HELD_MIN_FRAMES).map((p) => p.a);
  if (Math.max(...first) - Math.min(...first) > HELD_SPREAD_DEG) return null;
  const held = pts.slice(0, rel).filter((p) => Math.abs(p.a - start) <= HELD_SPREAD_DEG / 2);
  if (held.length < HELD_MIN_FRAMES) return null;
  const heldA = median(held.map((p) => p.a));
  if (Math.abs(heldA) < HELD_MIN_DEG) return null;
  const side = Math.sign(heldA);

  // Same side, before the first crossing of the middle: thrown outwards.
  // Far side, up to the crossing back: thrown towards the middle.
  let widest = 0;
  let crossings = 0;
  for (let i = rel; i < pts.length && crossings < 2; i++) {
    const s = side * pts[i]!.a;
    if ((crossings === 0 && s < 0) || (crossings === 1 && s > 0)) crossings++;
    if (crossings < 2) widest = Math.max(widest, Math.abs(pts[i]!.a));
  }
  const heldDeg = Math.abs(heldA);
  return { heldDeg, firstSwingDeg: widest, releaseT: pts[rel]!.t, pushed: widest > heldDeg + pushMarginDeg(heldDeg) };
}

function median(v: number[]): number {
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}
