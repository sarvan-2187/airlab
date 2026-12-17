// How sure we are of g, the way the CBSE practical record works it out:
// maximum relative error  δg/g = δL/L + 2 δT/T.
// Mirrors analysis/run_clips.py `g_uncertainty`.

/** Least count of a metre scale: the student's length is good to about 1 mm. */
export const LENGTH_LEAST_COUNT_M = 0.001;

/**
 * Standard error of the mean period, from the spread of each full swing's
 * own period (crossing k to crossing k + 2, for even k). 0 with under two swings.
 */
export function periodErrorS(cross: number[], cycles: number): number {
  const periods: number[] = [];
  for (let i = 0; i < cycles; i++) periods.push(cross[2 * i + 2]! - cross[2 * i]!);
  const n = periods.length;
  if (n < 2) return 0;
  const mean = periods.reduce((a, b) => a + b, 0) / n;
  const variance = periods.reduce((a, p) => a + (p - mean) ** 2, 0) / (n - 1);
  return Math.sqrt(variance / n);
}

/** ± on g, in the same units as g. */
export function gUncertainty(g: number, lengthM: number, periodS: number, periodErrS: number): number {
  if (g <= 0 || lengthM <= 0 || periodS <= 0) return 0;
  return g * (LENGTH_LEAST_COUNT_M / lengthM + (2 * periodErrS) / periodS);
}
