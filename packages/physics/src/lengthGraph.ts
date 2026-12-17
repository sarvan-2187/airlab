// L–T² graph (PRD section 6.7, N5 to N7): g from the slope of saved runs at
// three or more lengths, the length of a second's pendulum, and a check on
// the typed lengths from the intercept. Pure functions, SI units.

export type LengthReading = { lengthM: number; periodS: number; agmSquared: number };

export type LengthGraph = {
  points: { lengthM: number; t2: number }[]; // t2 in s², corrected to a small swing
  slope: number; // m/s², L = slope * T² + intercept
  interceptM: number;
  interceptErrorM: number;
  g: number;
  gError: number;
  secondsLengthM: number; // the line's L at T² = 4 s²
  spanM: number; // longest minus shortest length
  lengthCheck: 'ok' | 'too_short' | 'too_long' | 'cannot_tell';
};

/**
 * Error on one typed length: a metre scale read at both ends, plus finding the
 * centre of the bob by eye. 2 mm, not the 1 mm least count used for a single run.
 */
export const LENGTH_READING_ERROR_M = 0.002;

/**
 * Error on one period: the app times 10 swings from interpolated crossings at
 * 30 fps, so each mean period is good to a few milliseconds. 2 ms, as in the
 * PRD precision table.
 */
export const PERIOD_READING_ERROR_S = 0.002;

/** Smallest length offset the graph reports. */
export const LENGTH_OFFSET_LIMIT_M = 0.01;

/** Lengths must spread at least this far for the intercept to mean anything. */
export const MIN_SPAN_M = 0.4;

const EPS = 1e-9; // keeps 1.00 - 0.60 on the right side of 0.40

type Point = { lengthM: number; t2: number; count: number; t2ErrS2: number };

export function fitLengthGraph(readings: LengthReading[]): LengthGraph | null {
  const groups = new Map<number, LengthReading[]>();
  for (const r of readings) {
    if (!(r.lengthM > 0 && r.periodS > 0 && r.agmSquared > 0)) continue;
    const mm = Math.round(r.lengthM * 1000);
    groups.set(mm, [...(groups.get(mm) ?? []), r]);
  }
  if (groups.size < 3) return null;

  const pts: Point[] = [...groups.values()].map((g) => {
    const n = g.length;
    const mean = (f: (r: LengthReading) => number) => g.reduce((a, r) => a + f(r), 0) / n;
    return {
      lengthM: mean((r) => r.lengthM),
      t2: mean((r) => r.periodS ** 2 * r.agmSquared),
      count: n,
      t2ErrS2: mean((r) => 2 * r.periodS * PERIOD_READING_ERROR_S * r.agmSquared),
    };
  });
  pts.sort((a, b) => a.lengthM - b.lengthM);

  // Least squares with L up and T² across. Both fit values are weighted sums of
  // the lengths, so each point's error carries straight through its weight.
  const n = pts.length;
  const xBar = pts.reduce((a, p) => a + p.t2, 0) / n;
  const yBar = pts.reduce((a, p) => a + p.lengthM, 0) / n;
  const sxx = pts.reduce((a, p) => a + (p.t2 - xBar) ** 2, 0);
  const slope = pts.reduce((a, p) => a + (p.t2 - xBar) * (p.lengthM - yBar), 0) / sxx;
  const interceptM = yBar - slope * xBar;
  const slopeW = pts.map((p) => (p.t2 - xBar) / sxx);
  const interW = pts.map((p) => 1 / n - (xBar * (p.t2 - xBar)) / sxx);

  // Known errors: each point's length error plus its T² error turned into metres
  // by the slope, shrunk by repeats at that length.
  const known = pts.map((p) => Math.hypot(LENGTH_READING_ERROR_M, slope * p.t2ErrS2) / Math.sqrt(p.count));
  // Scatter: how far the points sit from the line. With 3 points this rests on
  // one degree of freedom, so alone it would often be far too small.
  const ssr = pts.reduce((a, p) => a + (p.lengthM - (slope * p.t2 + interceptM)) ** 2, 0);
  const scatter = Math.sqrt(ssr / (n - 2));
  const through = (w: number[], e: (i: number) => number) =>
    Math.sqrt(w.reduce((a, wi, i) => a + (wi * e(i)) ** 2, 0));
  const slopeErr = Math.max(through(slopeW, (i) => known[i]!), through(slopeW, () => scatter));
  const interceptErrorM = Math.max(through(interW, (i) => known[i]!), through(interW, () => scatter));

  const spanM = pts[n - 1]!.lengthM - pts[0]!.lengthM;
  let lengthCheck: LengthGraph['lengthCheck'] = 'ok';
  if (spanM < MIN_SPAN_M - EPS || 2 * interceptErrorM >= LENGTH_OFFSET_LIMIT_M) lengthCheck = 'cannot_tell';
  else if (Math.abs(interceptM) > 2 * interceptErrorM) {
    if (interceptM < -LENGTH_OFFSET_LIMIT_M) lengthCheck = 'too_short';
    else if (interceptM > LENGTH_OFFSET_LIMIT_M) lengthCheck = 'too_long';
  }

  return {
    points: pts.map((p) => ({ lengthM: p.lengthM, t2: p.t2 })),
    slope,
    interceptM,
    interceptErrorM,
    g: 4 * Math.PI ** 2 * slope,
    gError: 4 * Math.PI ** 2 * slopeErr,
    secondsLengthM: slope * 4 + interceptM,
    spanM,
    lengthCheck,
  };
}
