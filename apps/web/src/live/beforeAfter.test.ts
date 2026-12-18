import { describe, expect, it } from 'vitest';
import { mockRunResult } from '@airlab/contracts/mocks';
import type { MistakeId, RunResult } from '@airlab/contracts';
import { compareRuns } from './beforeAfter';

function run(mistake: MistakeId | null, over: Partial<RunResult> = {}): RunResult {
  return { ...mockRunResult(), cycles: 10, mistakes: mistake ? [{ id: mistake, severity: 'warn', value: 1 }] : [], ...over };
}

describe('compareRuns', () => {
  it('says fixed when the last run had a mistake and this one has none', () => {
    expect(compareRuns(run('wide_release'), run(null))).toEqual({ kind: 'fixed', mistake: 'wide_release' });
  });

  it('names the same mistake when it happens again', () => {
    expect(compareRuns(run('wide_release'), run('wide_release'))).toEqual({ kind: 'still', mistake: 'wide_release' });
  });

  it('names a different mistake, including after a clean run', () => {
    expect(compareRuns(run('wide_release'), run('out_of_plane'))).toEqual({ kind: 'other', mistake: 'out_of_plane' });
    expect(compareRuns(run(null), run('bob_lost'))).toEqual({ kind: 'other', mistake: 'bob_lost' });
  });

  it('says clean when neither run had a mistake', () => {
    expect(compareRuns(run(null), run(null))).toEqual({ kind: 'clean' });
  });

  it('never says fixed when the last run had no full swing', () => {
    const none = run('too_few', { cycles: 0 });
    expect(compareRuns(none, run(null))).toEqual({ kind: 'nowClean' });
  });

  it('names the problem when this run has no full swing', () => {
    expect(compareRuns(run('wide_release'), run('too_few', { cycles: 0 }))).toEqual({ kind: 'other', mistake: 'too_few' });
  });

  it('goes by the rules only, never by how close g came to 9.78', () => {
    const far = run('wide_release', { gMeasured: 8.9, gCorrected: 9.6 });
    const near = run('wide_release', { gMeasured: 9.78, gCorrected: 9.8 });
    expect(compareRuns(far, near).kind).toBe('still');
    expect(compareRuns(run(null, { gMeasured: 9.78 }), run(null, { gMeasured: 9.2 })).kind).toBe('clean');
  });

  it('uses the main mistake, the first one in rule order', () => {
    const two = run(null, { mistakes: [{ id: 'out_of_plane', severity: 'warn', value: 0.08 }, { id: 'wide_release', severity: 'warn', value: 15 }] });
    expect(compareRuns(run('wide_release'), two)).toEqual({ kind: 'other', mistake: 'out_of_plane' });
  });
});
