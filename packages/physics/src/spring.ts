// Spring-mass oscillation: spring constant k from the period of a mass bobbing
// on a spring. Pure, SI units. Uses the same tracked samples as the pendulum
// (bob centre in the analysis frame) with the "pivot" tap at the top of the spring.
//
//   T = 2π √((m + mₛ/3) / k)   so   k = 4π² (m + mₛ/3) / T²
//
// mₛ/3 is the spring's own mass share (Rayleigh's correction); with mₛ = 0 it
// is the textbook formula. Kept apart from @airlab/contracts on purpose: the
// spring is an extra experiment and does not change the pendulum's contract.
import type { Sample } from '@airlab/contracts';

export type SpringCalibration = {
  pivot: { x: number; y: number }; // top of the spring, pixels
  massKg: number; // hanging mass
  springMassKg: number; // the spring's own mass, 0 if unknown
};

export type SpringMistakeId = 'bob_lost' | 'too_few' | 'too_fast' | 'sideways';

export type SpringMistake = { id: SpringMistakeId; severity: 'warn' | 'strong'; value: number };

export type SpringResult = {
  periodS: number;
  cycles: number;
  massKg: number;
  springMassKg: number;
  k: number; // N/m, with the spring's mass share
  kError: number; // N/m, from the timing and the mass reading
  kNoSpringMass: number; // N/m, the textbook formula with the spring's mass ignored
  amplitudePx: number; // mean peak displacement from rest, pixels
  swayRatio: number; // sideways movement against up-down movement
  lostFraction: number;
  mistakes: SpringMistake[]; // in rule order; mistakes[0] is the main one
};

export const SPRING_MAX_LOST_FRACTION = 0.1;
export const SPRING_MIN_CYCLES = 5;
/** Under this period a 30 fps camera gets fewer than 12 frames a cycle. */
export const SPRING_MIN_PERIOD_S = 0.4;
/** Sideways movement above this share of the up-down movement: the mass is swinging, not only bobbing. */
export const SPRING_MAX_SWAY = 0.3;
export const SPRING_STRONG_SWAY = 0.6;
/** A kitchen scale reads to about 1 g. */
export const MASS_READING_ERROR_KG = 0.001;
/** A crossing time is good to about half a frame at 30 fps. */
const CROSSING_ERROR_S = 1 / 60;
/** A crossing counts only after the bob passes this share of the widest movement: as CROSSING_HYSTERESIS for the pendulum. */
const HYSTERESIS = 0.15;
const MIN_MOVE_PX = 1;

export const SPRING_RULE_ORDER: readonly SpringMistakeId[] = ['bob_lost', 'too_few', 'too_fast', 'sideways'];

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
const rms = (v: number[]) => Math.sqrt(v.reduce((a, b) => a + b * b, 0) / Math.max(1, v.length));

/** Crossing times of a signal through 0, interpolated, with hysteresis against jitter. */
export function crossings(ts: number[], s: number[]): number[] {
  const peak = Math.max(0, ...s.map(Math.abs));
  const gate = Math.max(MIN_MOVE_PX, HYSTERESIS * peak);
  const out: number[] = [];
  let side = 0;
  let pending: number | null = null;
  for (let i = 0; i < s.length; i++) {
    if (i > 0 && s[i - 1]! !== 0 && s[i]! !== 0 && Math.sign(s[i]!) !== Math.sign(s[i - 1]!)) {
      pending = ts[i - 1]! + ((ts[i]! - ts[i - 1]!) * -s[i - 1]!) / (s[i]! - s[i - 1]!);
    }
    const clear = Math.abs(s[i]!) > gate ? Math.sign(s[i]!) : 0;
    if (clear === 0) continue;
    if (side !== 0 && clear !== side) out.push(pending ?? ts[i]!);
    side = clear;
  }
  return out;
}

export function springRules(r: Omit<SpringResult, 'mistakes'>): SpringMistake[] {
  const out: SpringMistake[] = [];
  if (r.lostFraction > SPRING_MAX_LOST_FRACTION) out.push({ id: 'bob_lost', severity: 'strong', value: r.lostFraction });
  if (r.cycles < SPRING_MIN_CYCLES) out.push({ id: 'too_few', severity: 'strong', value: r.cycles });
  if (r.cycles > 0 && r.periodS < SPRING_MIN_PERIOD_S) out.push({ id: 'too_fast', severity: 'warn', value: r.periodS });
  if (r.swayRatio > SPRING_MAX_SWAY) {
    out.push({ id: 'sideways', severity: r.swayRatio > SPRING_STRONG_SWAY ? 'strong' : 'warn', value: r.swayRatio });
  }
  return out;
}

export function analyseSpring(samples: Sample[], cal: SpringCalibration): SpringResult {
  const found = samples.filter((s) => s.found);
  const lostFraction = samples.length ? 1 - found.length / samples.length : 1;
  // Distance from the top of the spring: the spring hangs straight down, so this is the stretch plus a constant.
  const r = found.map((s) => Math.hypot(s.x - cal.pivot.x, s.y - cal.pivot.y));
  const rest = mean(r);
  const along = r.map((v) => v - rest);
  const xs = found.map((s) => s.x);
  const xMean = mean(xs);
  const sway = xs.map((x) => x - xMean);
  const ts = found.map((s) => s.t);

  const c = crossings(ts, along);
  const cycles = c.length > 0 ? Math.floor((c.length - 1) / 2) : 0;
  const periodS = cycles > 0 ? (c[2 * cycles]! - c[0]!) / cycles : 0;

  // Peak displacement in each half cycle, averaged.
  const peaks: number[] = [];
  for (let i = 0; i + 1 < c.length; i++) {
    let p = 0;
    ts.forEach((t, j) => {
      if (t >= c[i]! && t <= c[i + 1]!) p = Math.max(p, Math.abs(along[j]!));
    });
    peaks.push(p);
  }
  const amplitudePx = mean(peaks);
  const swayRatio = rms(along) > 0 ? rms(sway) / rms(along) : 0;

  const m = cal.massKg + cal.springMassKg / 3;
  const k = periodS > 0 ? (4 * Math.PI ** 2 * m) / periodS ** 2 : 0;
  const kNoSpringMass = periodS > 0 ? (4 * Math.PI ** 2 * cal.massKg) / periodS ** 2 : 0;
  // dk/k from dT/T (twice) and dm/m, added in quadrature.
  const dT = cycles > 0 ? (Math.SQRT2 * CROSSING_ERROR_S) / cycles : 0;
  const kError = periodS > 0 && m > 0 ? k * Math.hypot((2 * dT) / periodS, MASS_READING_ERROR_KG / m) : 0;

  const base = {
    periodS,
    cycles,
    massKg: cal.massKg,
    springMassKg: cal.springMassKg,
    k,
    kError,
    kNoSpringMass,
    amplitudePx,
    swayRatio,
    lostFraction,
  };
  return { ...base, mistakes: springRules(base) };
}
