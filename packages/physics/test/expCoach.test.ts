import { describe, expect, it } from 'vitest';
import { EXP_COACH, expCoachStep, ohmsCoach, screwGaugeCoach, sonometerCoach, tangentCoach, tubeCoach, vernierCoach, dropsCoach } from '../src/expCoach';
import type { ExpCoachId, ExpCoachSummary } from '../src/expCoach';
import { analyseVernier } from '../src/experiments/vernier';

const ids = Object.keys(EXP_COACH) as ExpCoachId[];
const summary = (s: Partial<ExpCoachSummary>): ExpCoachSummary => ({ readings: 0, mistakes: [], rel: null, target: 0.02, ...s });

describe('Lab Coach for the seven platform experiments', () => {
  it.each(ids)('%s: a bad reading is redone, a setup fault is checked, a short table gets more readings', (id) => {
    const spec = EXP_COACH[id];
    for (const [mistake, kind] of Object.entries(spec.kinds)) {
      const step = expCoachStep(id, summary({ readings: spec.minReadings, mistakes: [{ id: mistake, value: 1.5, reading: 2 }] }));
      expect(step.action).toBe(kind === 'more' ? 'ask_reading' : 'ask_redo');
      expect(step.reason).toMatchObject({ id: mistake, value: 1.5, kind, reading: 2 });
    }
  });

  it.each(ids)('%s: counts readings, then checks precision, then moves to the viva', (id) => {
    const { minReadings, maxReadings } = EXP_COACH[id];
    expect(minReadings).toBeGreaterThan(0);
    expect(maxReadings).toBeGreaterThan(minReadings);
    expect(expCoachStep(id, summary({ readings: minReadings - 1, rel: 0 }))).toEqual({ action: 'ask_reading', reason: { id: 'count', value: minReadings - 1, target: minReadings } });
    expect(expCoachStep(id, summary({ readings: minReadings, rel: 0.0201, target: 0.02 })).reason.id).toBe('spread');
    expect(expCoachStep(id, summary({ readings: minReadings, rel: 0.0199, target: 0.02 })).action).toBe('start_viva');
    // Exactly on the target is good enough: round-off must not cost a reading.
    expect(expCoachStep(id, summary({ readings: minReadings, rel: 0.02, target: 0.02 })).action).toBe('start_viva');
    expect(expCoachStep(id, summary({ readings: minReadings, rel: null })).action).toBe('start_viva');
  });

  it.each(ids)('%s: stops at the reading cap, even with a mistake left', (id) => {
    const { maxReadings, kinds } = EXP_COACH[id];
    const mistake = Object.keys(kinds)[0]!;
    const step = expCoachStep(id, summary({ readings: maxReadings, mistakes: [{ id: mistake, value: 1 }], rel: 0.5 }));
    expect(step).toEqual({ action: 'start_viva', reason: { id: 'max_trials', value: maxReadings, target: maxReadings } });
  });

  it('follows the engine order: the first mistake decides', () => {
    const step = expCoachStep('ohms-law', summary({ readings: 6, mistakes: [{ id: 'too_few', value: 2 }, { id: 'outlier', value: 1, reading: 3 }] }));
    expect(step).toMatchObject({ action: 'ask_reading', reason: { id: 'too_few' } });
  });

  it('ignores a mistake id it does not know, then judges count and precision', () => {
    expect(expCoachStep('sonometer', summary({ readings: 6, mistakes: [{ id: 'new_rule', value: 1 }], rel: 0.01 })).action).toBe('start_viva');
  });

  it('reads precision from each result the way its engine reports it', () => {
    expect(sonometerCoach({ rows: [{}, {}, {}, {}] as never, used: 4, nl: 100, nlSd: 4, mistakes: [] } as never)).toMatchObject({ readings: 4, rel: 0.02, target: 0.02 });
    expect(tubeCoach({ v: 340, vErr: 3.4, mistakes: [] } as never, 4)).toMatchObject({ readings: 4, rel: 0.01 });
    expect(dropsCoach({ rows: [{}, {}, {}] as never, eta: 1, error: 0.03, mistakes: [] } as never)).toMatchObject({ readings: 3, rel: 0.03, target: 0.05 });
    expect(ohmsCoach({ rows: Array(5).fill({}), ohms: 10, ohmsErr: null, mistakes: [] } as never).rel).toBeNull();
    expect(tangentCoach({ rows: Array(3).fill({}), k: 0.2, kErr: 0.002, mistakes: [] } as never).rel).toBeCloseTo(0.01);
    expect(screwGaugeCoach({ trials: 3, meanMm: 0.5, uncertaintyMm: 0.01, lcMm: 0.01, mistakes: [] } as never)).toMatchObject({ readings: 3, rel: 0.02, target: 0.02 });
  });

  it('vernier: three readings within a least count go to the viva; two get one more', () => {
    const t = (msrMm: number, vsc: number) => ({ msrMm, vsc, student: {} });
    const three = vernierCoach(analyseVernier([t(20, 3), t(20, 3), t(20, 4)], 0, 0.1));
    expect(expCoachStep('vernier', three).action).toBe('start_viva');
    const two = vernierCoach(analyseVernier([t(20, 3), t(20, 3)], 0, 0.1));
    expect(expCoachStep('vernier', two)).toMatchObject({ action: 'ask_reading', reason: { id: 'too_few_trials' } });
    const scattered = vernierCoach(analyseVernier([t(20, 3), t(21, 3), t(22, 3)], 0, 0.1));
    expect(expCoachStep('vernier', scattered)).toMatchObject({ action: 'ask_reading', reason: { id: 'spread' } });
  });
});
