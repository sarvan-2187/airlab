import { describe, expect, it } from 'vitest';
import type { ExpRun } from '@airlab/contracts';
import { analyseTube } from '@airlab/physics/experiments/resonance-tube';
import { fromInputs, otherTones, toInputs } from './runs';
import { EMPTY, FIRST_SETUP, readSetup, runOf } from './tube';
import type { Readings } from './tube';

const READ: Readings = { marks: [15.7, 15.9, 50, 50.2].map((l) => ({ lengthM: l / 100, riseDb: 12 })), step: 'done' };

function saved(id: string, hz: string, over: Partial<ExpRun> = {}, readings = READ): ExpRun {
  const text = { ...FIRST_SETUP, hz };
  const read = readSetup(text);
  if (!read.ok) throw new Error('setup');
  return { id, experiment: 'resonance-tube', savedAt: '', demo: false, lang: 'en', headline: '', inputs: toInputs(text, readings), result: analyseTube(runOf(readings), read.setup), interpretation: '', ...over };
}
const at = (hz: number): Readings => ({ marks: [349 / 4 / hz - 0.012, 349 / 4 / hz - 0.012, 1047 / 4 / hz - 0.012, 1047 / 4 / hz - 0.012].map((lengthM) => ({ lengthM, riseDb: null })), step: 'done' });

describe('saved runs', () => {
  it('come back as they were typed', () => {
    expect(fromInputs(toInputs(FIRST_SETUP, READ))).toEqual({ setup: FIRST_SETUP, readings: READ });
    expect(fromInputs(toInputs(FIRST_SETUP, EMPTY))).toEqual({ setup: FIRST_SETUP, readings: EMPTY });
  });

  it('do not throw when damaged', () => {
    for (const bad of [{}, { ...FIRST_SETUP, readings: 'no' }, { ...FIRST_SETUP, readings: '{"marks":[1],"step":0}' }, { ...FIRST_SETUP, from: 'radio', readings: JSON.stringify(READ) }]) {
      expect(fromInputs(bad as ExpRun['inputs'])).toBeNull();
    }
  });

  it('lists up to three clean runs with other tones, demo and real apart', () => {
    const runs = [saved('a', '512'), saved('b', '480', {}, at(480)), saved('c', '480', {}, at(480)), saved('d', '426.7', { demo: true }, at(426.7)), saved('bad', '320'), saved('e', '384', {}, at(384)), saved('f', '341.3', {}, at(341.3)), saved('g', '288', {}, at(288))];
    expect(otherTones(runs, 'a', false, 512).map((r) => r.id)).toEqual(['b', 'e', 'f']);
    expect(otherTones(runs, 'x', true, 512).map((r) => r.id)).toEqual(['d']);
    expect(otherTones(runs, 'x', false, 512).map((r) => r.id)).not.toContain('a');
  });
});
