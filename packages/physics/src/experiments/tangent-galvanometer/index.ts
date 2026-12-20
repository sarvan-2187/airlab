// Tangent galvanometer: the horizontal component of the Earth's magnetic field.
// With the coil in the magnetic meridian its field is at right angles to the Earth's,
// so tan θ = B / B_H with B = mu0 n I / 2r. Then K = I / tan θ and B_H = mu0 n K / 2r.
// Pure, SI units; angles in degrees because that is what the compass shows.
import type { ExpMistake } from '@airlab/contracts';

/** In rule order. The first that fires is the main mistake. */
export type TgMistakeId = 'needle_lost' | 'not_in_meridian' | 'angle_out_of_range' | 'zero_drift' | 'too_few' | 'bh_suspect';
/** `reading` is the 0-based reading a mistake points at. */
export type TgMistake = ExpMistake<TgMistakeId> & { reading?: number };

export type TgCoil = { turns: number; radiusM: number };
/** Needle angles from the zero, with the current one way and then the other. */
export type TgReading = { i: number; forwardDeg: number; reverseDeg: number };
export type TgRow = TgReading & { meanDeg: number; tan: number; /** I / tan θ, null where the tangent is 0 or runs away. */ k: number | null };
export type TgChecks = {
  /** Share of camera frames in which the needle was not found. */
  lostFraction?: number;
  /** How far the no-current reading moved between the start and the end. */
  zeroDriftDeg?: number;
  /** B_H for the student's place, tesla. */
  expectedT?: number;
};
export type TgResult = {
  rows: TgRow[];
  /** Mean reduction factor and its standard error, ampere. */
  k: number | null;
  kErr: number | null;
  bhT: number | null;
  bhErrT: number | null;
  expectedT: number | null;
  diffPercent: number | null;
  mistakes: TgMistake[];
};

export const MU0 = 4e-7 * Math.PI;
export const TG_MIN_READINGS = 3;
export const TG_RANGE_DEG = { min: 30, max: 60 } as const;
/** Lowest and highest B_H a student in India should get, with room for error. IGRF gives 30.7 µT in Srinagar and 40.8 in Kerala. */
export const TG_INDIA_T = { min: 25e-6, max: 45e-6 } as const; // tune

/**
 * B_H by place, tesla: IGRF-14 worked out for December 2026 at sea level, rounded to 0.1 µT.
 * How: docs/design/tangent-galvanometer/research.md.
 */
export const TG_PLACES = {
  ahmedabad: 36.7e-6,
  bengaluru: 40.5e-6,
  bhopal: 37.1e-6,
  bhubaneswar: 39.0e-6,
  chandigarh: 32.9e-6,
  chennai: 40.7e-6,
  delhi: 34.2e-6,
  guwahati: 36.5e-6,
  hyderabad: 39.5e-6,
  jaipur: 35.1e-6,
  kolkata: 38.2e-6,
  lucknow: 35.5e-6,
  mumbai: 38.4e-6,
  srinagar: 30.7e-6,
  thiruvananthapuram: 40.8e-6,
  vijayawada: 40.0e-6,
  visakhapatnam: 39.8e-6,
} as const;
export type TgPlace = keyof typeof TG_PLACES;

const LOST_MAX = 0.1; // tune: the pendulum's limit for a lost bob
const SIDES_MAX_DEG = 4; // tune: a coil 4 degrees off the meridian gives about this much at 45 degrees
const SIDES_STRONG_DEG = 8; // tune
const DRIFT_MAX_DEG = 2; // tune: four times what the needle reader calls steady

const RAD = Math.PI / 180;

/** Field at the centre of the coil, tesla. */
export const coilField = (i: number, { turns, radiusM }: TgCoil) => (MU0 * turns * i) / (2 * radiusM);

/** Where the needle settles. `offMeridianDeg` is how far the coil's plane is turned from the needle's rest line. */
export function deflectionDeg(i: number, coil: TgCoil, bhT: number, offMeridianDeg = 0): number {
  const b = coilField(i, coil);
  const off = offMeridianDeg * RAD;
  return Math.atan2(b * Math.cos(off), bhT + b * Math.sin(off)) / RAD;
}

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function analyseTangent(readings: readonly TgReading[], coil: TgCoil, checks: TgChecks = {}): TgResult {
  const rows = readings.map(({ i, ...both }): TgRow => {
    const forwardDeg = Math.abs(both.forwardDeg);
    const reverseDeg = Math.abs(both.reverseDeg);
    const meanDeg = (forwardDeg + reverseDeg) / 2;
    const tan = Math.tan(meanDeg * RAD);
    return { i, forwardDeg, reverseDeg, meanDeg, tan, k: meanDeg > 0 && meanDeg < 89 && i > 0 ? i / tan : null };
  });
  const ks = rows.flatMap((r) => (r.k === null ? [] : [r.k]));
  const k = ks.length ? mean(ks) : null;
  const kErr = k === null || ks.length < 2 ? null : Math.sqrt(ks.reduce((a, x) => a + (x - k) ** 2, 0) / (ks.length - 1) / ks.length);
  const bhT = k === null ? null : coilField(k, coil);
  const expectedT = checks.expectedT ?? null;

  const mistakes: TgMistake[] = [];
  const worst = (off: (r: TgRow) => number) => rows.reduce((w, r, at) => (off(r) > off(rows[w]!) ? at : w), 0);
  const { lostFraction = 0, zeroDriftDeg = 0 } = checks;

  if (lostFraction > LOST_MAX) mistakes.push({ id: 'needle_lost', severity: 'strong', value: lostFraction * 100 });
  if (rows.length > 0) {
    const sides = (r: TgRow) => Math.abs(r.forwardDeg - r.reverseDeg);
    const uneven = worst(sides);
    const gap = sides(rows[uneven]!);
    if (gap > SIDES_MAX_DEG) mistakes.push({ id: 'not_in_meridian', severity: gap > SIDES_STRONG_DEG ? 'strong' : 'warn', value: gap, reading: uneven });
    const outside = (r: TgRow) => Math.max(TG_RANGE_DEG.min - r.meanDeg, r.meanDeg - TG_RANGE_DEG.max);
    const far = worst(outside);
    if (outside(rows[far]!) > 0) mistakes.push({ id: 'angle_out_of_range', severity: 'warn', value: rows[far]!.meanDeg, reading: far });
  }
  if (Math.abs(zeroDriftDeg) > DRIFT_MAX_DEG) mistakes.push({ id: 'zero_drift', severity: 'warn', value: Math.abs(zeroDriftDeg) });
  const currents = new Set(rows.map((r) => r.i)).size;
  if (currents < TG_MIN_READINGS) mistakes.push({ id: 'too_few', severity: 'warn', value: currents });
  if (bhT !== null && (bhT < TG_INDIA_T.min || bhT > TG_INDIA_T.max)) mistakes.push({ id: 'bh_suspect', severity: 'strong', value: bhT * 1e6 });

  return {
    rows,
    k,
    kErr,
    bhT,
    bhErrT: kErr === null ? null : coilField(kErr, coil),
    expectedT,
    diffPercent: bhT === null || expectedT === null ? null : ((bhT - expectedT) / expectedT) * 100,
    mistakes,
  };
}
