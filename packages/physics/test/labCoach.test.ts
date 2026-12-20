import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { Calibration } from '@airlab/contracts';
import { analyseRun, coachStats, nextCoachStep, judgeTrial, fitLengthGraph } from '../src';
import type { CoachTrial, CoachSession } from '../src';

const clean = (value = 9.8): CoachTrial => ({ value, lengthM: 1, periodS: 2, agmSquared: 1, mistakes: [] });
const empty: CoachSession = { mode: 'one_length', trials: [], readings: [] };
const bad = (id: 'length_suspect' | 'wide_release'): CoachTrial =>
  ({ ...clean(), mistakes: [{ id, value: 31 }] });
function logged(...values: number[]) {
  const trials = values.map(x => clean(x));
  return { ...empty, trials, readings: trials.map((_, i) => i) };
}

describe('Lab Coach', () => {
  it('only logs a clean trial once', () => {
    expect(nextCoachStep({ ...empty, trials: [clean()] }).allowed).toEqual(['log_reading']);
    expect(nextCoachStep(logged(9.8)).allowed).toEqual(['ask_reading']);
    expect(nextCoachStep(logged(9.8, 9.8)).allowed).toEqual(['ask_reading']);
    expect(coachStats(empty).relativeSem).toBeNull();
    expect(coachStats(logged(9.8)).relativeSem).toBeNull();
  });
  it.each([0.0099, 0.01, 0.0101])('compares relative SEM at %f without rounding', rel => {
    const delta = 10 * rel * Math.sqrt(3);
    const s = logged(10 - delta, 10, 10 + delta);
    expect(coachStats(s).relativeSem).toBeCloseTo(rel, 10);
    expect(nextCoachStep(s).default).toBe(rel > 0.01 ? 'ask_reading' : 'start_viva');
    expect(nextCoachStep(s).allowed.sort()).toEqual(['ask_reading', 'start_viva']);
  });
  it('uses the first mistake even after enough readings', () => {
    const s = logged(9.8, 9.8, 9.8);
    const t = bad('wide_release');
    expect(nextCoachStep({ ...s, trials: [...s.trials, { ...t, mistakes: [...t.mistakes, ...bad('length_suspect').mistakes] }] }))
      .toMatchObject({ allowed: ['ask_redo'], reason: { id: 'wide_release', value: 31 } });
  });
  it('only offers logging a suspect length after a confirmed recheck and retry', () => {
    const t = bad('length_suspect');
    for (const trials of [[t], [t,t], [clean(), { ...t, rechecked: true }]]) {
      expect(nextCoachStep({ ...empty, trials }).allowed).toEqual(['ask_redo']);
    }
    expect(nextCoachStep({ ...empty, trials: [t,{ ...t, rechecked: true }] }))
      .toMatchObject({ allowed: ['ask_redo','log_reading'], default: 'ask_redo' });
  });
  it('stops before logging or retrying on the sixth attempt', () => {
    for (const t of [clean(), bad('wide_release')]) {
      const s = { ...empty, trials: Array<CoachTrial>(5).fill(t) };
      expect(nextCoachStep(s).default).not.toBe('start_viva');
      expect(nextCoachStep({ ...s, trials: [...s.trials,t] })).toMatchObject({
        allowed: ['start_viva'], reason: { id: 'max_trials', value: 6 },
      });
    }
  });
  it('requires three distinct lengths and a 0.4 m span and uses the Graph fit', () => {
    let s: CoachSession = { ...empty, mode: 'lt2' };
    for (const lengthM of [1, 1, 0.8, 0.7, 0.6]) {
      s = judgeTrial(s, { ...clean(), lengthM, periodS: 2*Math.sqrt(lengthM) }).session;
      if (lengthM > 0.6) expect(nextCoachStep(s).allowed).toEqual(['ask_reading']);
    }
    expect(nextCoachStep(s).default).toBe('start_viva');
    expect(coachStats(s).graph?.g).toBe(fitLengthGraph([...s.trials])?.g);
  });
  it('replays wide, three careful trials and a short run through the real engine', () => {
    function trial(name: string) {
      const f = JSON.parse(readFileSync(__dirname+'/fixtures/synth_L'+name+'.json','utf8')) as {
        calibration: Calibration; samples: [number, number, number, number][];
      };
      const r = analyseRun(f.samples.map(([t,x,y,found]) => ({t,x,y,found:!!found})), f.calibration);
      return { ...r, lengthM: f.calibration.lengthM, value: r.gCorrected };
    }
    let s = empty;
    const actions = ['1.00m_30deg_n6', ...Array<string>(3).fill('1.00m_8deg_n6')].flatMap(name => {
      const next = judgeTrial(s, trial(name));
      s = next.session;
      return next.steps.map(step => step.default);
    });
    expect(actions).toEqual(['ask_redo','log_reading','ask_reading','log_reading','ask_reading','log_reading','start_viva']);
    expect(s.readings).toEqual([1,2,3]);
    expect(judgeTrial(empty,trial('0.50m_8deg_too_few_n6')).steps[0]?.reason.id).toBe('too_few');
  });
});

it('suggests lengths that widen the span and fill the gap', () => {
  const first = judgeTrial({ ...empty, mode: 'lt2' }, clean());
  expect(nextCoachStep(first.session).reason).toEqual({ id: 'new_length', value: 0.6 });
  const second = judgeTrial(first.session, { ...clean(), lengthM: 0.6 });
  expect(nextCoachStep(second.session).reason.value).toBe(0.8);
});
