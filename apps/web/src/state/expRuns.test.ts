import { describe, expect, it } from 'vitest';
import type { ExpRun } from '@airlab/contracts';
import { newestFirst, shownRuns } from './expRuns';

const run = (id: string, experiment: ExpRun['experiment'], savedAt: string): ExpRun => ({
  id, experiment, savedAt, demo: false, lang: 'en', headline: 'x', inputs: {}, result: {}, interpretation: '',
});

describe('experiment runs', () => {
  it('lists the newest first', () => {
    const r = newestFirst([run('a', 'sonometer', '2026-12-19T08:00:00Z'), run('b', 'sonometer', '2026-12-19T09:00:00Z')]);
    expect(r.map((x) => x.id)).toEqual(['b', 'a']);
  });
  it('hides runs of hidden experiments', () => {
    const r = shownRuns([run('a', 'sonometer', '1'), run('b', 'viscosity', '2')], (id) => id === 'viscosity');
    expect(r.map((x) => x.id)).toEqual(['b']);
  });
});
