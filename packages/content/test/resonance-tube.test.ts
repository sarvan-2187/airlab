import { describe, expect, it } from 'vitest';
import { TUBE_EN, TUBE_LOCAL_KEYS, TUBE_RULES, tubeAgent, tubeT, tubeVivaFor } from '../src/experiments/resonance-tube/index';

const clean = (s: string) => {
  expect(s.trim()).toBe(s);
  expect(s).not.toBe('');
  expect(s).not.toMatch(/NaN|undefined|TODO|—|--/);
};

describe('resonance tube words', () => {
  it('has clean English for every key, and a title and advice for every rule', () => {
    Object.values(TUBE_EN).forEach(clean);
    for (const r of TUBE_RULES) expect(TUBE_LOCAL_KEYS).toEqual(expect.arrayContaining([`${r}.title`, `${r}.advice`]));
    expect(TUBE_LOCAL_KEYS).toEqual(expect.arrayContaining(['wrong_harmonic.first.title', 'wrong_harmonic.first.advice']));
  });

  it('fills in values, and leaves no gap showing', () => {
    expect(tubeT('expect', 'en', { a: '15.8', b: '49.9', tube: 52 })).toBe('Expect loud points near 15.8 cm and 49.9 cm. Your tube must be longer than 52 cm.');
  });

  it('asks 3 questions after a clean run and 2 for each rule, with three different options', () => {
    for (const key of ['none', ...TUBE_RULES]) {
      const qs = tubeVivaFor(key, 'en');
      expect(qs).toHaveLength(key === 'none' ? 3 : 2);
      for (const q of qs) {
        expect(q).toMatchObject({ mistake: key, lang: 'en' });
        [q.question, q.reason, ...q.options].forEach(clean);
        expect(new Set(q.options).size).toBe(3);
      }
    }
    const all = ['none', ...TUBE_RULES].flatMap((k) => tubeVivaFor(k, 'en'));
    expect(new Set(all.map((q) => q.id)).size).toBe(13);
    expect(new Set(all.map((q) => q.correct)).size).toBe(3);
  });

  it('tells the agent only what the physics worked out', () => {
    const r = { l1: 0.158, l2: 0.501, v: 351.2, vErr: 1.4, rough: false, expectedV: 349, diffPercent: 0.6, endM: 0.0135, mistakes: [] };
    expect(tubeAgent.facts(r, 'en').map((f) => [f.key, f.unit])).toEqual([['v', 'm/s'], ['vErr', 'm/s'], ['expectedV', 'm/s'], ['diffPercent', '%'], ['l1', 'cm'], ['l2', 'cm'], ['end', 'cm']]);
    expect(tubeAgent.facts(r, 'en').find((f) => f.key === 'l1')!.value).toBeCloseTo(15.8, 9);
    expect(tubeAgent.facts({ ...r, l2: null, endM: null }, 'en').map((f) => f.key)).not.toContain('l2');
    expect(tubeAgent.nextSteps({ ...r, mistakes: [{ id: 'v_off' }] }, 'en')).toEqual([{ id: 'v_off', text: TUBE_EN['v_off.advice'] }]);
    expect(tubeAgent.nextSteps({ ...r, mistakes: [{ id: 'wrong_harmonic', skipped: 'second' }] }, 'en')[0]!.text).toBe(TUBE_EN['wrong_harmonic.advice']);
    expect(tubeAgent.nextSteps({ ...r, mistakes: [{ id: 'wrong_harmonic', skipped: 'first' }] }, 'en')[0]!.text).toBe(TUBE_EN['wrong_harmonic.first.advice']);
    expect(tubeAgent.nextSteps(r, 'en').length).toBeGreaterThan(0);
    expect(tubeAgent.theory('en').length).toBeGreaterThanOrEqual(4);
    expect(tubeAgent.apparatus('en').every((a) => a.home)).toBe(true);
  });
});
