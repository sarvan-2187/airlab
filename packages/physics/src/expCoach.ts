// Lab Coach for the seven platform experiments. Pure, no DOM.
// The pendulum and spring keep their trial-by-trial loop in labCoach.ts. Here a
// student builds one table of readings; after each look at the result the coach
// picks one step from the engine's own mistakes, the reading count and the
// precision of the result. The model never sees these numbers.
import type { CoachAction } from './labCoach';
import type { SonometerMistakeId, SonometerResult } from './experiments/sonometer';
import { SONOMETER_MIN_LENGTHS } from './experiments/sonometer';
import type { TubeMistakeId, TubeResult } from './experiments/resonance-tube';
import type { DropMistakeId, DropsResult } from './experiments/viscosity/drops';
import { RULES as DROP_RULES } from './experiments/viscosity/drops';
import type { VernierMistakeId, VernierResult } from './experiments/vernier';
import { VERNIER_MIN_READINGS } from './experiments/vernier';
import type { ScrewGaugeMistakeId, ScrewGaugeResult } from './experiments/screw-gauge';
import { SCREW_GAUGE_MIN_TRIALS } from './experiments/screw-gauge';
import type { OhmsMistakeId, OhmsResult } from './experiments/ohms-law';
import { OHMS_MIN_READINGS } from './experiments/ohms-law';
import type { TgMistakeId, TgResult } from './experiments/tangent-galvanometer';
import { TG_MIN_READINGS } from './experiments/tangent-galvanometer';

export type ExpCoachId = 'sonometer' | 'resonance-tube' | 'viscosity' | 'vernier' | 'screw-gauge' | 'ohms-law' | 'tangent-galvanometer';

/**
 * What a mistake asks of the student.
 * redo: one reading is bad, take it again. check: the setup is off, fix it, then measure again.
 * more: the table is too short or too narrow, add readings.
 */
export type ExpCoachKind = 'redo' | 'check' | 'more';

export type ExpCoachSpec = {
  /** Readings before the result can count. From each experiment's own rule. */
  minReadings: number;
  /** Stop asking for more after this many, even when the target is missed. */
  maxReadings: number;
  /** Relative uncertainty of the result at which the coach moves on. Vernier and screw gauge use one least count instead. */
  targetRel: number;
  kinds: Record<string, ExpCoachKind>;
};

export const EXP_COACH: Record<ExpCoachId, ExpCoachSpec> = {
  sonometer: {
    minReadings: SONOMETER_MIN_LENGTHS, maxReadings: 10, targetRel: 0.02, // tune
    kinds: { pitch_unclear: 'redo', octave_jump: 'redo', outlier_length: 'redo', tension_drift: 'check', too_few_lengths: 'more', narrow_range: 'more' } satisfies Record<SonometerMistakeId, ExpCoachKind>,
  },
  'resonance-tube': {
    // Four lengths, two at each loud point. A run never holds more, so the cap is never reached.
    minReadings: 4, maxReadings: 5, targetRel: 0.02, // tune
    kinds: { tone_not_heard: 'redo', wrong_harmonic: 'redo', one_resonance: 'more', end_correction_odd: 'check', v_off: 'check' } satisfies Record<TubeMistakeId, ExpCoachKind>,
  },
  viscosity: {
    minReadings: DROP_RULES.minDrops, maxReadings: 8, targetRel: 0.05, // tune
    kinds: { bead_lost: 'redo', not_terminal: 'check', fast_fall: 'check', wall_too_close: 'check', too_few_beads: 'more', spread: 'more' } satisfies Record<DropMistakeId, ExpCoachKind>,
  },
  vernier: {
    minReadings: VERNIER_MIN_READINGS, maxReadings: 8, targetRel: 0,
    kinds: { zero_error_sign: 'redo', lc_wrong: 'redo', msr_misread: 'redo', vsc_misread: 'redo', no_zero_correction: 'redo', too_few_trials: 'more' } satisfies Record<VernierMistakeId, ExpCoachKind>,
  },
  'screw-gauge': {
    minReadings: SCREW_GAUGE_MIN_TRIALS, maxReadings: 8, targetRel: 0,
    kinds: { zero_error_sign: 'redo', lc_wrong: 'redo', psr_misread: 'redo', csr_misread: 'redo', no_zero_correction: 'redo', too_few_trials: 'more' } satisfies Record<ScrewGaugeMistakeId, ExpCoachKind>,
  },
  'ohms-law': {
    // A clean six-reading demo with school meter divisions gives about 2.2%, so 2% would never be met.
    minReadings: OHMS_MIN_READINGS, maxReadings: 10, targetRel: 0.03, // tune
    kinds: { outlier: 'redo', heating: 'check', not_through_origin: 'check', rho_suspect: 'check', too_few: 'more', narrow_range: 'more' } satisfies Record<OhmsMistakeId, ExpCoachKind>,
  },
  'tangent-galvanometer': {
    minReadings: TG_MIN_READINGS, maxReadings: 8, targetRel: 0.03, // tune
    kinds: { needle_lost: 'redo', angle_out_of_range: 'redo', not_in_meridian: 'check', zero_drift: 'check', bh_suspect: 'check', too_few: 'more' } satisfies Record<TgMistakeId, ExpCoachKind>,
  },
};

/** What the coach reads from a result: the engine's mistakes in rule order, the reading count and the result's precision. */
export type ExpCoachSummary = {
  readings: number;
  mistakes: { id: string; value: number; reading?: number }[];
  /** Relative uncertainty of the result, or null when there is none yet. */
  rel: number | null;
  /** The relative uncertainty to reach. */
  target: number;
};

export type ExpCoachReason =
  | { id: 'count'; value: number; target: number }
  | { id: 'spread' | 'ready'; value: number; target: number }
  | { id: 'max_trials'; value: number; target: number }
  | { id: string; value: number; kind: ExpCoachKind; reading?: number };

export type ExpCoachStep = { action: Exclude<CoachAction, 'log_reading'>; reason: ExpCoachReason };

const EPS = 1e-9;

export function expCoachStep(id: ExpCoachId, s: ExpCoachSummary): ExpCoachStep {
  const spec = EXP_COACH[id];
  if (s.readings >= spec.maxReadings) return { action: 'start_viva', reason: { id: 'max_trials', value: s.readings, target: spec.maxReadings } };
  const first = s.mistakes.find(m => spec.kinds[m.id]);
  if (first) {
    const kind = spec.kinds[first.id]!;
    return {
      action: kind === 'more' ? 'ask_reading' : 'ask_redo',
      reason: { id: first.id, value: first.value, kind, ...(first.reading !== undefined ? { reading: first.reading } : {}) },
    };
  }
  if (s.readings < spec.minReadings) return { action: 'ask_reading', reason: { id: 'count', value: s.readings, target: spec.minReadings } };
  if (s.rel !== null && s.rel > s.target + EPS) return { action: 'ask_reading', reason: { id: 'spread', value: s.rel, target: s.target } };
  return { action: 'start_viva', reason: { id: 'ready', value: s.rel ?? 0, target: s.target } };
}

const rel = (err: number | null | undefined, value: number | null | undefined) =>
  err === null || err === undefined || value === null || value === undefined || !Number.isFinite(err) || !value ? null : Math.abs(err / value);

export function sonometerCoach(r: SonometerResult): ExpCoachSummary {
  const sem = r.nlSd !== null && r.used > 1 ? r.nlSd / Math.sqrt(r.used) : null;
  return { readings: r.rows.length, mistakes: r.mistakes, rel: rel(sem, r.nl), target: EXP_COACH.sonometer.targetRel };
}

/** marks: the loud points the student marked at both resonances. */
export function tubeCoach(r: TubeResult, marks: number): ExpCoachSummary {
  return { readings: marks, mistakes: r.mistakes, rel: rel(r.vErr, r.v), target: EXP_COACH['resonance-tube'].targetRel };
}

export function dropsCoach(r: DropsResult): ExpCoachSummary {
  return { readings: r.rows.length, mistakes: r.mistakes, rel: rel(r.error, r.eta), target: EXP_COACH.viscosity.targetRel };
}

/** An instrument reading is as good as it gets when the scatter is within one least count. */
export function vernierCoach(r: VernierResult): ExpCoachSummary {
  return { readings: r.readings, mistakes: r.mistakes, rel: rel(r.errorMm, r.meanMm), target: rel(r.lcMm, r.meanMm) ?? 0 };
}

export function screwGaugeCoach(r: ScrewGaugeResult): ExpCoachSummary {
  return { readings: r.trials, mistakes: r.mistakes, rel: rel(r.uncertaintyMm, r.meanMm), target: rel(r.lcMm, r.meanMm) ?? 0 };
}

export function ohmsCoach(r: OhmsResult): ExpCoachSummary {
  return { readings: r.rows.length, mistakes: r.mistakes, rel: rel(r.ohmsErr, r.ohms), target: EXP_COACH['ohms-law'].targetRel };
}

export function tangentCoach(r: TgResult): ExpCoachSummary {
  return { readings: r.rows.length, mistakes: r.mistakes, rel: rel(r.kErr, r.k), target: EXP_COACH['tangent-galvanometer'].targetRel };
}
