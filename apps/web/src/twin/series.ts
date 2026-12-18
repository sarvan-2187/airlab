// The run beside its ideal twin: the measured angle against time, and an ideal
// pendulum of the same length started at the same first peak. The physics
// (periods, lag) comes from @airlab/physics; this file only lines them up.
import { idealPeriodS, lagBehindIdealS } from '@airlab/physics';
import type { Sample } from '@airlab/contracts';

const DEG = 180 / Math.PI;

export type TwinPoint = { t: number; a: number }; // seconds from the first sample, degrees
export type TwinSeries = {
  pts: TwinPoint[];
  periodS: number; // measured
  idealS: number; // small-angle period for the typed length
  peak: TwinPoint; // the first peak: where the twin starts, at the same angle
  cycles: number;
  endS: number; // last sample
};

export function twinSeries(samples: Sample[], pivot: { x: number; y: number }, lengthM: number, periodS: number, cycles: number): TwinSeries | null {
  const found = samples.filter((s) => s.found);
  if (found.length < 2 || !(periodS > 0) || cycles < 1) return null;
  const t0 = found[0]!.t;
  const pts = found.map((s) => ({ t: s.t - t0, a: Math.atan2(s.x - pivot.x, s.y - pivot.y) * DEG }));
  const idealS = idealPeriodS(lengthM);
  // The release is the first peak; look in the first half swing for the largest angle.
  let peak = pts[0]!;
  for (const p of pts) {
    if (p.t > periodS / 2) break;
    if (Math.abs(p.a) > Math.abs(peak.a)) peak = p;
  }
  return { pts, periodS, idealS, peak, cycles, endS: pts[pts.length - 1]!.t };
}

/** The ideal bob's angle at time t: no friction, its own period, the same first peak. */
export function idealAngle(s: TwinSeries, t: number): number {
  return s.peak.a * Math.cos((2 * Math.PI * (t - s.peak.t)) / s.idealS);
}

/** The measured angle at time t, between the two nearest samples (held across a lost stretch). */
export function realAngle(s: TwinSeries, t: number): number {
  const p = s.pts;
  if (t <= p[0]!.t) return p[0]!.a;
  let lo = 0;
  let hi = p.length - 1;
  if (t >= p[hi]!.t) return p[hi]!.a;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (p[mid]!.t <= t) lo = mid;
    else hi = mid;
  }
  const a = p[lo]!;
  const b = p[hi]!;
  return a.a + ((b.a - a.a) * (t - a.t)) / (b.t - a.t);
}

/** Seconds the real bob is behind the twin at time t (negative: ahead). */
export function lagAt(s: TwinSeries, t: number): number {
  return lagBehindIdealS(Math.max(0, t - s.peak.t), s.periodS, s.idealS);
}

/** The lag after all the full swings the run counted. */
export function finalLag(s: TwinSeries): number {
  return lagBehindIdealS(s.cycles * s.periodS, s.periodS, s.idealS);
}
