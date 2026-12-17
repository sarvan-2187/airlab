import { WIDE_RELEASE_DEG } from '@airlab/physics';

// The coach watches the held bob before Start and decides when to speak. It
// uses the same limit as the wide_release rule, so it never asks for something
// the result would not. Time is the video's media time.

/** lower: the bob is held too wide. ready: it came back inside the limit. */
export type CoachLine = 'lower' | 'ready';

/** The bob must stay on one side of the limit this long, so a passing angle is not called out. */
export const HOLD_S = 0.7;
/** Quiet time between two spoken lines. */
export const GAP_S = 4;
export const MAX_WARNINGS = 3;

export type Coach = {
  /** One frame: the held angle, or null when the bob was not found. */
  push(angleDeg: number | null, tS: number): { say: CoachLine | null; show: CoachLine | null };
  reset(): void;
};

export function createCoach(maxWarnings = MAX_WARNINGS): Coach {
  let wide: boolean | null = null; // which side of the limit the bob is on
  let sinceS = 0; // when it got there
  let show: CoachLine | null = null;
  let warnings = 0;
  let owesReady = false; // a warning was spoken and the good news was not
  let lastSaidS = -Infinity;

  return {
    push(angleDeg, tS) {
      if (angleDeg === null) {
        wide = null;
        show = null;
        return { say: null, show };
      }
      const nowWide = angleDeg > WIDE_RELEASE_DEG;
      if (nowWide !== wide) {
        wide = nowWide;
        sinceS = tS;
      }
      if (tS - sinceS < HOLD_S) return { say: null, show };

      if (wide) show = 'lower';
      else if (show === 'lower' || owesReady) show = 'ready';

      if (tS - lastSaidS < GAP_S) return { say: null, show };
      if (wide && warnings < maxWarnings) {
        warnings++;
        owesReady = true;
        lastSaidS = tS;
        return { say: 'lower', show };
      }
      if (!wide && owesReady) {
        owesReady = false;
        lastSaidS = tS;
        return { say: 'ready', show };
      }
      return { say: null, show };
    },
    reset() {
      wide = null;
      show = null;
      warnings = 0;
      owesReady = false;
      lastSaidS = -Infinity;
    },
  };
}
