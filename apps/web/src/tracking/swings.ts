// Live swing counter for the Live screen: counts zero crossings of the angle
// with hysteresis, so jitter near the vertical is not counted. It only drives
// the on-screen count, the live period and the auto stop; the real analysis
// is analyseRun in @airlab/physics.

/** The angle must pass at least this far beyond vertical before a crossing counts. */
const MIN_SWING_RAD = (1.5 * Math.PI) / 180;
/** And this share of the widest angle so far: CROSSING_HYSTERESIS in packages/physics, so both count the same swings. */
const PEAK_SHARE = 0.15;

export type SwingState = {
  swings: number;          // full swings (there and back) between crossings
  periodS: number | null;  // mean period so far, null before one full swing
};

export type SwingCounter = { push(tS: number, thetaRad: number): SwingState };

export function createSwingCounter(): SwingCounter {
  const crossings: number[] = [];
  let prev: { t: number; theta: number } | null = null;
  let peak = 0;
  let side = 0;              // last side the bob was clearly on: -1, 0 or 1
  let pending: number | null = null; // interpolated time of the latest sign flip

  return {
    push(tS, thetaRad) {
      if (prev && thetaRad !== 0 && Math.sign(thetaRad) !== Math.sign(prev.theta) && prev.theta !== 0) {
        pending = prev.t + ((tS - prev.t) * -prev.theta) / (thetaRad - prev.theta);
      }
      peak = Math.max(peak, Math.abs(thetaRad));
      const clear = Math.abs(thetaRad) > Math.max(MIN_SWING_RAD, PEAK_SHARE * peak) ? Math.sign(thetaRad) : 0;
      if (clear !== 0) {
        if (side === 0) side = clear;
        else if (clear !== side) {
          crossings.push(pending ?? tS);
          side = clear;
        }
      }
      prev = { t: tS, theta: thetaRad };

      // Full swings are measured between crossing 0 and crossing 2k.
      const swings = crossings.length > 0 ? Math.floor((crossings.length - 1) / 2) : 0;
      const periodS = swings > 0 ? (crossings[2 * swings]! - crossings[0]!) / swings : null;
      return { swings, periodS };
    },
  };
}
