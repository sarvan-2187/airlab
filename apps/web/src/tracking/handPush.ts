// Hand evidence for a pushed release. Pure, so it runs in tests.
//
// A bob let go from rest leaves the hand behind: the fingers stay where the bob was
// held. A push or a flick keeps the fingers on the bob after it has started to move.

/** One look for a hand early in the run, in analysis-frame pixels. */
export type HandMark = {
  t: number; // media time, seconds
  dPx: number; // nearest fingertip to the bob centre; Infinity if no hand was seen
  movedPx: number; // how far the bob is from where it sat at Start
};

/** Fingertips this close to the bob, as a share of the string in pixels, count as touching. */
export const HAND_NEAR_FRAC = 0.06;
/** The bob must have moved this many touch radii from its held spot before a touch counts. */
export const HAND_MOVED_RADII = 1.5;
/** Touches needed, so one stray frame does not call a push. */
export const HAND_MIN_MARKS = 2;

/** True when a hand was seen on the bob after the bob had moved away from where it was held. */
export function handPushed(marks: readonly HandMark[], stringPx: number): boolean {
  if (!(stringPx > 0)) return false;
  const near = HAND_NEAR_FRAC * stringPx;
  return marks.filter((m) => m.dPx <= near && m.movedPx > HAND_MOVED_RADII * near).length >= HAND_MIN_MARKS;
}
