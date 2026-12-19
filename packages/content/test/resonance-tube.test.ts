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

  const SCRIPT = { hi: /[\u0900-\u097f]/, te: /[\u0c00-\u0c7f]/, ta: /[\u0b80-\u0bff]/, kn: /[\u0c80-\u0cff]/ };
  const BLOCKS = { hi: /[\u0c00-\u0c7f\u0b80-\u0bff\u0c80-\u0cff]/, te: /[\u0900-\u0963\u0b80-\u0bff\u0c80-\u0cff]/, ta: /[\u0900-\u0963\u0c00-\u0c7f\u0c80-\u0cff]/, kn: /[\u0900-\u0963\u0c00-\u0c7f\u0b80-\u0bff]/ };
  const slots = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  const nums = (s: string) => (s.replace(/\{\w+\}/g, '').match(/\d+(\.\d+)?/g) ?? []).sort();
  const symbols = (s: string) => (s.match(/[ℓ₁₂±°×−]|m\/s|\bcm\b/g) ?? []).sort();

  it.each(['hi', 'te', 'ta', 'kn'] as const)('has every spoken and record line in %s, with the same gaps and numbers', (lang) => {
    for (const k of TUBE_LOCAL_KEYS) {
      const s = tubeT(k, lang);
      clean(s);
      expect(s, k).toMatch(SCRIPT[lang]);
      expect(s, k).not.toMatch(BLOCKS[lang]);
      expect(slots(s), k).toEqual(slots(tubeT(k)));
      expect(nums(s), k).toEqual(nums(tubeT(k)));
      expect(symbols(s), k).toEqual(symbols(tubeT(k)));
    }
    for (const k of ['apparatus', 'apparatusFork'] as const) expect(tubeT(k, lang).split(', ')).toHaveLength(tubeT(k).split(', ').length);
  });

  it.each(['hi', 'te', 'ta', 'kn'] as const)('asks the same viva in %s', (lang) => {
    for (const key of ['none', ...TUBE_RULES]) {
      const en = tubeVivaFor(key, 'en');
      const qs = tubeVivaFor(key, lang);
      expect(qs.map((q) => [q.lang, q.correct, q.id])).toEqual(en.map((q) => [lang, q.correct, q.id]));
      qs.forEach((q, i) => {
        const words = [q.question, q.reason, ...q.options];
        words.forEach(clean);
        expect(q.question).toMatch(SCRIPT[lang]);
        expect(words.join(' ')).not.toMatch(BLOCKS[lang]);
        expect(new Set(q.options).size).toBe(3);
        expect(q.options.map(nums)).toEqual(en[i]!.options.map(nums));
        expect(nums(q.reason)).toEqual(nums(en[i]!.reason));
      });
    }
  });
});
