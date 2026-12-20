import type { MistakeId, RunResult } from '@airlab/contracts';
import { fitLengthGraph, MIN_SPAN_M } from './lengthGraph';
import type { LengthReading } from './lengthGraph';
import type { SpringMistakeId, SpringResult } from './spring';

export const COACH_MIN_READINGS = 3; // Minimum for a record and a length fit.
export const COACH_TARGET_REL = 0.01; // Precision of the mean across trials.
export const COACH_MAX_TRIALS = 6; // Stop even when the apparatus never works.
export const COACH_MIN_SPAN_M = MIN_SPAN_M;

export type CoachAction = 'ask_redo' | 'ask_reading' | 'log_reading' | 'start_viva';
export type CoachMistake = MistakeId | SpringMistakeId;
export type CoachReason = {
  id: CoachMistake | 'max_trials' | 'clean' | 'count' | 'spread' | 'ready' | 'new_length';
  value: number;
};
export type CoachTrial = LengthReading & {
  value: number; // corrected g, or k for a spring
  mistakes: { id: CoachMistake; value: number }[];
  rechecked?: boolean;
};
export type CoachSession = {
  mode: 'one_length' | 'lt2' | 'spring';
  trials: CoachTrial[];
  readings: number[]; // indices into trials, separate from persistent run IDs
};
export type CoachStep = { allowed: CoachAction[]; default: CoachAction; reason: CoachReason };

export function coachStats(s: CoachSession) {
  const readings = s.readings.map(i => s.trials[i]!);
  const n = readings.length;
  const mean = n ? readings.reduce((sum, t) => sum + t.value, 0) / n : 0;
  const sem = n < 2 ? null : Math.sqrt(readings.reduce((sum, t) => sum + (t.value - mean) ** 2, 0) / (n * (n - 1)));
  const relativeSem = sem === null || mean <= 0 ? null : sem / mean;
  const fit = s.mode === 'lt2' ? fitLengthGraph(readings) : null;
  const graph = fit && Number.isFinite(fit.g) && fit.g > 0 && fit.spanM >= MIN_SPAN_M - 1e-9 ? fit : null;
  return { readings, mean, sem, relativeSem, graph };
}

// Use classroom lengths within the setup range. Widen the span first, then
// fill a gap. From 1 m the suggested demo lengths are 0.6 and 0.8 m.
function suggestLength(rows: LengthReading[]) {
  const lengths = rows.map(r => r.lengthM);
  const lo = Math.min(...lengths), hi = Math.max(...lengths);
  if (hi - lo < MIN_SPAN_M - 1e-9) {
    return Math.round(100 * (hi >= 0.6 ? hi - MIN_SPAN_M : lo + MIN_SPAN_M)) / 100;
  }
  const candidates = [(lo + hi) / 2, 0.6, 0.8, 1, 1.2, 0.4];
  return Math.round(100 * candidates.find(x => lengths.every(l => Math.abs(l - x) >= 0.01))!) / 100;
}

export function nextCoachStep(s: CoachSession): CoachStep {
  function choose(id: CoachReason['id'], value: number, action: CoachAction, ...others: CoachAction[]): CoachStep {
    return { allowed: [action, ...others], default: action, reason: { id, value } };
  }
  const n = s.trials.length;
  if (n >= COACH_MAX_TRIALS) return choose('max_trials', n, 'start_viva');
  const last = s.trials[n - 1];
  if (last && !s.readings.includes(n - 1)) {
    const m = last.mistakes[0];
    if (!m) return choose('clean', last.value, 'log_reading');
    if (m.id === 'length_suspect' && last.rechecked && s.trials[n - 2]?.mistakes[0]?.id === m.id) {
      return choose(m.id, m.value, 'ask_redo', 'log_reading');
    }
    return choose(m.id, m.value, 'ask_redo');
  }
  const { readings, relativeSem, graph } = coachStats(s);
  if (s.mode === 'lt2' && readings.length && !graph) return choose('new_length', suggestLength(readings), 'ask_reading');
  if (readings.length < COACH_MIN_READINGS || relativeSem === null) return choose('count', readings.length, 'ask_reading');
  // Floating point noise at exactly 1% must not cost an extra trial.
  return relativeSem > COACH_TARGET_REL + Number.EPSILON
    ? choose('spread', relativeSem, 'ask_reading', 'start_viva')
    : choose('ready', relativeSem, 'start_viva', 'ask_reading');
}

export function judgeTrial(previous: CoachSession, trial: CoachTrial) {
  if (previous.trials.length >= COACH_MAX_TRIALS) return { session: previous, steps: [nextCoachStep(previous)] };
  const session = { ...previous, trials: [...previous.trials, trial] };
  const step = nextCoachStep(session);
  const steps = [step];
  if (step.default === 'log_reading') {
    session.readings = [...previous.readings, previous.trials.length];
    steps.push(nextCoachStep(session));
  }
  return { session, steps };
}

export function pendulumCoachTrial(r: RunResult, lengthM: number, rechecked = false): CoachTrial {
  return { lengthM, periodS: r.periodS, agmSquared: r.agmSquared, value: r.gCorrected, mistakes: r.mistakes, rechecked };
}

export function springCoachTrial(r: SpringResult): CoachTrial {
  return { lengthM: 0, periodS: r.periodS, agmSquared: 1, value: r.k, mistakes: r.mistakes };
}
