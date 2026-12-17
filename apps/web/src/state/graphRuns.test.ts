import { describe, expect, it } from 'vitest';
import { fitLengthGraph } from '@airlab/physics';
import { mockRunResult } from '@airlab/contracts/mocks';
import type { MistakeId } from '@airlab/contracts';
import { countsForGraph, exampleReadings, lengthCount, toReading } from './graphRuns';
import type { SavedRun } from './db';

function saved(opts: { demo?: boolean; cycles?: number; mistake?: MistakeId; lengthM?: number } = {}): SavedRun {
  const result = { ...mockRunResult(), cycles: opts.cycles ?? 10, mistakes: opts.mistake ? [{ id: opts.mistake, severity: 'warn' as const, value: 1 }] : [] };
  return {
    id: 'x',
    savedAt: '2026-12-18T10:00:00.000Z',
    run: { frame: { width: 320, height: 240 }, samples: [], calibration: { pivot: { x: 0, y: 0 }, lengthM: opts.lengthM ?? 1 }, settings: { lengthM: opts.lengthM ?? 1, lang: 'en', ...(opts.demo ? { demo: 'wide' as const } : {}) } },
    result,
    interpretation: '',
  };
}

describe('countsForGraph', () => {
  it('takes a clean real run', () => expect(countsForGraph(saved())).toBe(true));
  it('never takes a simulated run', () => expect(countsForGraph(saved({ demo: true }))).toBe(false));
  it('needs 5 full swings', () => {
    expect(countsForGraph(saved({ cycles: 4 }))).toBe(false);
    expect(countsForGraph(saved({ cycles: 5 }))).toBe(true);
  });
  for (const m of ['bob_lost', 'too_few', 'out_of_plane'] as const) it(`drops ${m}`, () => expect(countsForGraph(saved({ mistake: m }))).toBe(false));
  for (const m of ['wide_release', 'length_suspect'] as const) it(`keeps ${m}`, () => expect(countsForGraph(saved({ mistake: m }))).toBe(true));
});

describe('graph inputs', () => {
  it('counts lengths to the millimetre', () => {
    expect(lengthCount([0.4, 0.4004, 0.6].map((l) => toReading(saved({ lengthM: l }))))).toBe(2);
  });
  it('the example gives back g and a 0.99 m second’s pendulum', () => {
    const fit = fitLengthGraph(exampleReadings())!;
    expect(fit.g).toBeCloseTo(9.78, 2);
    expect(fit.secondsLengthM).toBeCloseTo(9.78 / Math.PI ** 2, 3);
  });
});
