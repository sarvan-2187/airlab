import { describe, expect, it } from 'vitest';
import type { ExpRun } from '@airlab/contracts';
import type { OhmsResult } from '@airlab/physics/experiments/ohms-law';
import { fromInputs, otherWires, toInputs } from './runs';
import type { SetupText } from './wire';

const setup: SetupText = { lengthCm: '80', diameterMm: '0.40', material: 'constantan', unit: 'mA', lcI: '20', lcV: '0.1' };
const rows = [{ v: '0.30', i: '100' }];

describe('saved inputs', () => {
  it('come back as they were typed', () => {
    expect(fromInputs(toInputs(setup, rows))).toEqual({ setup, rows });
  });
  it('are refused when damaged, without failing', () => {
    expect(fromInputs({})).toBeNull();
    expect(fromInputs({ ...toInputs(setup, rows), rows: '{oops' })).toBeNull();
    expect(fromInputs({ ...toInputs(setup, rows), material: 'gold' })).toBeNull();
  });
});

describe('other wires', () => {
  const run = (id: string, demo = false, ohms: number | null = 3) => ({ id, demo, result: { ohms } as OhmsResult, inputs: toInputs(setup, rows) }) as ExpRun<OhmsResult>;
  it('lists the three newest, never this run, a demo among real ones, or a run with no line', () => {
    const all = [run('a'), run('me'), run('b', true), run('c', false, null), run('d'), run('e'), run('f')];
    expect(otherWires(all, 'me', false).map((r) => r.id)).toEqual(['a', 'd', 'e']);
    expect(otherWires(all, 'me', true).map((r) => r.id)).toEqual(['b']);
  });
  it('skips a damaged run', () => {
    expect(otherWires([{ ...run('x'), inputs: {} }, { ...run('y'), result: undefined } as unknown as ExpRun, run('z')], 'me', false).map((r) => r.id)).toEqual(['z']);
  });
});
