import { describe, expect, it } from 'vitest';
import { SONOMETER_EN, SONOMETER_LOCAL_KEYS, SONOMETER_RULES, sonometerAgent, sonometerT, sonometerVivaFor } from '../src/experiments/sonometer/index';
import type { SonometerKey } from '../src/experiments/sonometer/index';

const clean = (s: string) => {
  expect(s.trim()).toBe(s);
  expect(s).not.toBe('');
  expect(s).not.toMatch(/NaN|undefined|TODO|—|--/);
};
const slots = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('sonometer words', () => {
  it('has clean English for every key, and a title and advice for every rule', () => {
    Object.values(SONOMETER_EN).forEach(clean);
    for (const r of SONOMETER_RULES) expect(SONOMETER_LOCAL_KEYS).toEqual(expect.arrayContaining([`${r}.title`, `${r}.advice`]));
  });

  it('fills in values, and leaves no gap showing', () => {
    expect(sonometerT('coach.next', 'en', { l: '30' })).toContain('30 centimetres');
    expect(sonometerT('octave_jump.title', 'en', { r: '2' })).toBe('Reading 2 is an overtone');
  });

  it('asks 3 questions after a clean run and 2 for each rule, with three different options', () => {
    for (const key of ['none', ...SONOMETER_RULES]) {
      const qs = sonometerVivaFor(key, 'en');
      expect(qs).toHaveLength(key === 'none' ? 3 : 2);
      for (const q of qs) {
        expect(q).toMatchObject({ mistake: key, lang: 'en' });
        [q.question, q.reason, ...q.options].forEach(clean);
        expect(new Set(q.options).size).toBe(3);
      }
    }
    const all = ['none', ...SONOMETER_RULES].flatMap((k) => sonometerVivaFor(k, 'en'));
    expect(new Set(all.map((q) => q.id)).size).toBe(15);
    expect(new Set(all.map((q) => q.correct)).size).toBe(3);
  });

  it('tells the agent only what the physics worked out', () => {
    const r = { nl: 109.6, nlSd: 0.5, lengths: 6, used: 6, theoryNl: null, diffPercent: null, mistakes: [] };
    expect(sonometerAgent.facts(r, 'en').map((f) => [f.key, f.value, f.unit])).toEqual([['nl', 109.6, 'Hz m'], ['nlSd', 0.5, 'Hz m'], ['lengths', 6, ''], ['used', 6, '']]);
    expect(sonometerAgent.facts({ ...r, nl: null, nlSd: null, lengths: 1, used: 1 }, 'en').map((f) => f.key)).toEqual(['lengths', 'used']);
    expect(sonometerAgent.nextSteps({ ...r, mistakes: [{ id: 'narrow_range' }] }, 'en')).toEqual([{ id: 'narrow_range', text: SONOMETER_EN['narrow_range.advice'] }]);
    expect(sonometerAgent.nextSteps(r, 'en').length).toBeGreaterThan(0);
    expect(sonometerAgent.theory('en').length).toBeGreaterThanOrEqual(4);
    expect(sonometerAgent.apparatus('en').every((a) => a.home)).toBe(true);
  });

  it('has every gap in the local strings filled by name', () => {
    for (const k of SONOMETER_LOCAL_KEYS) expect(slots(SONOMETER_EN[k as SonometerKey])).toEqual(slots(sonometerT(k, 'en')));
  });
});
