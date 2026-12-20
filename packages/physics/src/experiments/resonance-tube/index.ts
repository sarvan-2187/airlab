// Resonance tube: the speed of sound in air from two loud points.
// NCERT Laboratory Manual Physics XI, Experiment 16. Pure, SI units; temperature in °C.
// The air column sounds loudest when l + e is 1/4, 3/4, 5/4 of a wavelength, so
// l2 - l1 is half a wavelength and the end correction e drops out: v = 2 f (l2 - l1).
import type { ExpMistake } from '@airlab/contracts';

/** In rule order. The first that fires is the main mistake. */
export type TubeMistakeId = 'tone_not_heard' | 'one_resonance' | 'wrong_harmonic' | 'end_correction_odd' | 'v_off';
/** `skipped` is the loud point that was passed over, for wrong_harmonic. */
export type TubeMistake = ExpMistake<TubeMistakeId> & { skipped?: 'first' | 'second' };

/** One length read at a loud point. riseDb is null when no peak was marked: the student judged by ear. */
export type TubeMark = { lengthM: number; riseDb: number | null };
export type TubeSetup = { hz: number; tempC: number; diameterM: number };
export type TubeRun = { first: TubeMark[]; second: TubeMark[] };

export type TubeResult = {
  l1: number | null;
  l2: number | null;
  v: number | null; // m/s
  vErr: number | null;
  /** True when v comes from one length and the expected end correction. */
  rough: boolean;
  expectedV: number;
  diffPercent: number | null;
  endM: number | null;
  expectedEndM: number;
  mistakes: TubeMistake[];
};

const MIN_RISE_DB = 6; // tune: how far a loud point must stand above the level away from it
const SKIPPED_SECOND = 4; // tune: l2/l1 is about 3, and above 5 when the third point was read
const SKIPPED_FIRST = 7 / 3; // tune: about 1.7 when the second and third points were read
const MAX_OFF_PERCENT = 5; // tune
const LEAST_READING_M = 0.001; // a metre scale reads to 1 mm
const END_PER_DIAMETER = 0.3; // textbook value, not tuned

/** Speed of sound in air, m/s, at tempC. */
export const speedAt = (tempC: number): number => 331 + 0.6 * tempC;

/** Where the first three loud points should be, metres of air. */
export function expectedLengths(s: TubeSetup): [number, number, number] {
  const quarter = speedAt(s.tempC) / (4 * s.hz);
  const e = END_PER_DIAMETER * s.diameterM;
  return [quarter - e, 3 * quarter - e, 5 * quarter - e];
}

/** Mean of the readings, with half the gap between them as its uncertainty. */
function reading(marks: TubeMark[]): { at: number; u: number } | null {
  if (marks.length === 0) return null;
  const l = marks.map((m) => m.lengthM);
  return { at: l.reduce((a, b) => a + b, 0) / l.length, u: Math.max((Math.max(...l) - Math.min(...l)) / 2, LEAST_READING_M) };
}

/** The first thing wrong with the two lengths. The rules explain the same two numbers, so only one is given. */
function lengthMistake(l1: number, l2: number, endM: number, diameterM: number, diffPercent: number | null): TubeMistake | null {
  const ratio = l2 / l1;
  if (ratio > SKIPPED_SECOND) return { id: 'wrong_harmonic', severity: 'strong', value: ratio, skipped: 'second' };
  if (ratio < SKIPPED_FIRST) return { id: 'wrong_harmonic', severity: 'strong', value: ratio, skipped: 'first' };
  if (endM < 0 || endM > diameterM) return { id: 'end_correction_odd', severity: 'warn', value: endM * 100 };
  if (diffPercent !== null && Math.abs(diffPercent) > MAX_OFF_PERCENT) return { id: 'v_off', severity: 'warn', value: diffPercent };
  return null;
}

/** Works out v, its uncertainty, the end correction and the mistakes. Nothing typed is ever changed. */
export function analyseTube(run: TubeRun, s: TubeSetup): TubeResult {
  const a = reading(run.first);
  const b = reading(run.second);
  const expectedV = speedAt(s.tempC);
  const expectedEndM = END_PER_DIAMETER * s.diameterM;
  const mistakes: TubeMistake[] = [];

  const rises = [...run.first, ...run.second].map((m) => m.riseDb).filter((r) => r !== null);
  const weakest = Math.min(...rises);
  if (weakest < MIN_RISE_DB) mistakes.push({ id: 'tone_not_heard', severity: 'strong', value: weakest });

  let v: number | null = null;
  let vErr: number | null = null;
  let endM: number | null = null;
  const rough = a !== null && b === null;
  if (a && !b) {
    v = 4 * s.hz * (a.at + expectedEndM);
    vErr = 4 * s.hz * a.u;
    mistakes.push({ id: 'one_resonance', severity: 'strong', value: 1 });
  } else if (a && b && b.at > a.at) {
    v = 2 * s.hz * (b.at - a.at);
    vErr = 2 * s.hz * Math.hypot(a.u, b.u);
    endM = (b.at - 3 * a.at) / 2;
  }
  const diffPercent = v === null ? null : (v / expectedV - 1) * 100;
  if (a && b) {
    const m = lengthMistake(a.at, b.at, endM ?? 0, s.diameterM, diffPercent);
    if (m) mistakes.push(m);
  }
  return { l1: a?.at ?? null, l2: b?.at ?? null, v, vErr, rough, expectedV, diffPercent, endM, expectedEndM, mistakes };
}
