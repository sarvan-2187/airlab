import type { AgentHooks, Lang, RunResult } from '@airlab/contracts';
import { fillCoach, labCoachText, recordT, spokenFeedback, springRecordT, springVivaFor, vivaFor } from '@airlab/content';
import { pendulumAgent } from '@airlab/content/experiments/pendulum';
import { springAgent } from '@airlab/content/experiments/spring';
import { pickLabCoach } from '@airlab/ai';
import type { ModelId } from '@airlab/ai';
import { nextCoachStep, coachStats, judgeTrial, pendulumCoachTrial, springCoachTrial, COACH_MAX_TRIALS, COACH_MIN_READINGS, COACH_MIN_SPAN_M, COACH_TARGET_REL } from '@airlab/physics';
import type { CoachAction, CoachReason, CoachSession, CoachTrial, SpringResult } from '@airlab/physics';
import { newRunId, requestIn, COACH_STORE } from '../state/db';

type CoachingHooks<R> = AgentHooks<R> & {
  judge(result: R, lengthM: number, rechecked: boolean): CoachTrial;
};
const pendulum: CoachingHooks<RunResult> = { ...pendulumAgent, judge: pendulumCoachTrial };
const spring: CoachingHooks<SpringResult> = { ...springAgent, judge: springCoachTrial };

export type Decision = {
  afterRun: string; action: CoachAction; reason: CoachReason; source: 'rules' | 'model'; text: string;
};
export type Session = {
  id: string; startedAt: string; lang: Lang; mode: CoachSession['mode'];
  trials: (CoachTrial & { runId: string; mainMistake?: string; measured?: number; angle?: number })[];
  readings: string[];
  decisions: Decision[];
  state: 'setup' | 'recording' | 'judging' | 'deciding' | 'redo' | 'reading' | 'viva' | 'record' | 'skipped';
};

export function beginSession(mode: Session['mode'], lang: Lang): Session {
  return { id: newRunId(), startedAt: new Date().toISOString(), lang, mode, trials: [], readings: [], decisions: [], state: 'setup' };
}

function engine(s: Session): CoachSession {
  return { mode: s.mode, trials: s.trials, readings: s.readings.map(id => s.trials.findIndex(t => t.runId === id)) };
}
export const stats = (s: Session) => coachStats(engine(s));
export function progress(s: Session) {
  const w = labCoachText(s.lang);
  return {
    trial: fillCoach(w.trialOf, { a: Math.min(s.trials.length + 1, COACH_MAX_TRIALS), b: COACH_MAX_TRIALS }),
    readings: fillCoach(s.readings.length >= COACH_MIN_READINGS ? w.readingsEnough : w.readingsOf, { a: s.readings.length, b: COACH_MIN_READINGS }),
    logged: s.readings.length, needed: COACH_MIN_READINGS,
  };
}

/** The mistake's name in the student's language, for the "why" line. */
function mistakeName(s: Session, id: CoachReason['id']) {
  if (s.mode === 'spring') return springRecordT(`spring.${id}.title` as Parameters<typeof springRecordT>[0], s.lang);
  return recordT(`mistake.${id}.title` as Parameters<typeof recordT>[0], s.lang);
}

export type CoachSays = { lines: string[]; why: string; advice?: string; source: Decision['source']; button: Decision };

/**
 * What the coach says after the latest trial, in the first person.
 * Every number in it comes from the engine's reason; the model may only reword the advice.
 */
export function coachLines(s: Session): CoachSays | null {
  const last = s.decisions.at(-1);
  if (!last) return null;
  const w = labCoachText(s.lang);
  const mine = s.decisions.filter(d => d.afterRun === last.afterRun);
  const n = s.trials.findIndex(tr => tr.runId === last.afterRun) + 1;
  const lines: string[] = [];
  let advice: string | undefined;
  for (const d of mine) {
    const id = d.reason.id;
    if (d.action === 'log_reading') lines.push(fillCoach(w.sayLog, { n }));
    else if (id === 'max_trials') lines.push(fillCoach(w.sayLimit, { n: d.reason.value }));
    else if (d.action === 'start_viva') lines.push(w.sayViva);
    else if (id === 'new_length') lines.push(fillCoach(w.sayLength, { L: d.reason.value.toFixed(2) + ' m' }));
    else if (d.action === 'ask_reading') lines.push(w.sayMore);
    else if (id === 'length_suspect') { lines.push(fillCoach(w.sayCheck, { n })); advice = d.text; }
    else { lines.push(fillCoach(w.sayRedo, { n })); advice = d.text; }
    if (d.source === 'model' && d.action !== 'ask_redo') advice = d.text;
  }
  const id = last.reason.id;
  const why = id === 'new_length' ? fillCoach(w.spanWhy, { L: COACH_MIN_SPAN_M.toFixed(2) + ' m' })
    : last.action === 'ask_redo' && id !== 'length_suspect' ? mistakeName(s, id) + ' · ' + reasonLine(last.reason, s.lang)
    : reasonLine(last.reason, s.lang);
  return { lines, why, advice, source: mine.some(d => d.source === 'model') ? 'model' : 'rules', button: last };
}

/** Past tense for the decision log. */
export function decidedLine(d: Decision, lang: Lang) {
  const w = labCoachText(lang);
  return d.action === 'ask_redo' ? w.didRedo : d.action === 'log_reading' ? w.didLog : d.action === 'start_viva' ? w.didViva : w.didMore;
}

/** A short tip for the next capture: the fix for a redo, or the new length. */
export function liveTip(s: Session): string {
  const w = labCoachText(s.lang);
  const last = s.decisions.at(-1);
  if (!last) return w.liveStart;
  if (last.reason.id === 'new_length') return fillCoach(w.sayLength, { L: last.reason.value.toFixed(2) + ' m' });
  if (last.action === 'ask_redo') return last.text;
  return w.sayMore;
}

export function reasonLine(reason: CoachReason, lang: Lang) {
  const w = labCoachText(lang);
  switch (reason.id) {
    case 'count': return w.count + ' ' + reason.value + '/' + COACH_MIN_READINGS;
    case 'new_length': return w.length + ' ' + reason.value.toFixed(2) + ' m';
    case 'max_trials': return w.trial + ' ' + reason.value + '/' + COACH_MAX_TRIALS;
    case 'spread':
    case 'ready': return w.spread + ' ' + (reason.value * 100).toFixed(2) + '% ' +
      (reason.id === 'spread' ? '>' : '≤') + ' ' + COACH_TARGET_REL * 100 + '%';
    case 'wide_release': return reason.value.toFixed(1) + '°';
    case 'length_suspect': return reason.value.toFixed(2) + ' m/s²';
    case 'too_fast': return reason.value.toFixed(3) + ' s';
    case 'too_few': return String(reason.value);
    case 'clean': return w.log_reading;
    default: return (reason.value * 100).toFixed(1) + '%';
  }
}

export function finishTrial(s: Session, runId: string, result: RunResult | SpringResult, lengthM: number, rechecked = false): Session {
  if (s.trials.some(t => t.runId === runId) || s.trials.length >= COACH_MAX_TRIALS) return s;
  const trial = 'k' in result ? spring.judge(result, lengthM, false) : pendulum.judge(result, lengthM, rechecked);
  const row = { ...trial, runId, mainMistake: trial.mistakes[0]?.id,
    ...('k' in result ? {} : { measured: result.gMeasured, angle: result.theta0Deg }) };
  const { session, steps } = judgeTrial(engine(s), trial);
  const trials = [...s.trials, row];
  const w = labCoachText(s.lang);
  const decisions = steps.map(({ default: action, reason }): Decision => {
    let text = w.repeat;
    if (action === 'ask_redo') {
      text = 'k' in result ? springRecordT(`spring.${result.mistakes[0]!.id}.advice`, s.lang) : spokenFeedback(result, s.lang);
    } else if (action === 'log_reading') text = w.log_reading;
    else if (reason.id === 'max_trials') text = w.limit;
    else if (reason.id === 'new_length') text = reasonLine(reason, s.lang);
    else if (action === 'start_viva') text = w.enough;
    return { afterRun: runId, action, reason, source: 'rules', text };
  });
  return { ...s, trials, readings: session.readings.map(i => trials[i]!.runId),
    decisions: [...s.decisions, ...decisions], state: decisions.at(-1)?.action === 'ask_redo' ? 'redo' : 'reading' };
}

export function sessionViva(s: Session, lang: Lang) {
  const mistakes = new Set(s.trials.flatMap(t => t.mistakes.map(m => m.id)));
  const items = [...mistakes, 'none' as const];
  return items.flatMap(id => {
    if (s.mode === 'spring') {
      return id === 'wide_release' || id === 'length_suspect' || id === 'out_of_plane' ? [] : springVivaFor(id, lang);
    }
    return id === 'too_fast' || id === 'sideways' ? [] : vivaFor(id, lang);
  });
}

export const saveSession = (s: Session) => requestIn(COACH_STORE, 'readwrite', store => store.put(s));
export const listSessions = () => requestIn<Session[]>(COACH_STORE, 'readonly', store => store.getAll());

export function coachResult(s: Session) {
  const { graph, readings, mean, sem } = stats(s);
  if (!readings.length) return '–';
  if (s.mode === 'lt2') return graph ? graph.g.toFixed(2) + ' ± ' + graph.gError.toFixed(2) + ' m/s²' : '–';
  return mean.toFixed(2) + (sem !== null ? ' ± ' + sem.toFixed(2) : '') + (s.mode === 'spring' ? ' N/m' : ' m/s²');
}

// Enable a specific model only after the OPPO accuracy and latency checks.
export function approvedCoachModel(): ModelId | undefined {
  return undefined;
}

export async function refineDecision(s: Session, result: RunResult, model: Parameters<typeof pickLabCoach>[1]): Promise<Session> {
  const last = s.decisions.at(-1);
  if (!model || !last || s.mode === 'spring' || s.lang !== 'en') return s;
  const step = nextCoachStep(engine(s));
  const reply = await pickLabCoach({ result, lang: s.lang, allowed: step.allowed, default: step.default,
    reason: reasonLine(step.reason, s.lang), advice: last.text, trials: s.trials.length, readings: s.readings.length }, model);
  if (reply.source !== 'model') return s;
  const decisions = [...s.decisions.slice(0,-1), { ...last, action: reply.action, source: reply.source, text: reply.text }];
  // A rechecked suspect length can be logged. Ask the engine again after logging.
  if (reply.action === 'log_reading') {
    const logged = { ...s, readings: [...s.readings, last.afterRun] };
    const { default: action, reason } = nextCoachStep(engine(logged));
    const w = labCoachText(s.lang);
    const text = reason.id === 'new_length' ? reasonLine(reason,s.lang) : action === 'start_viva' ? w.enough : w.repeat;
    return { ...logged, state: 'reading', decisions: [...decisions, { afterRun: last.afterRun, action, reason, source: 'rules', text }] };
  }
  return { ...s, decisions };
}
