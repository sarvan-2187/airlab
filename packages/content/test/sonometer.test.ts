import { describe, expect, it } from 'vitest';
import { SONOMETER_EN, SONOMETER_LOCAL_KEYS, SONOMETER_RULES, sonometerAgent, sonometerT, sonometerVivaFor } from '../src/experiments/sonometer/index';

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

  const SCRIPT = { hi: /[\u0900-\u097f]/, te: /[\u0c00-\u0c7f]/, ta: /[\u0b80-\u0bff]/, kn: /[\u0c80-\u0cff]/ };
  const FORMULA_ONLY = ['w.formulaLine'];

  it.each(['hi', 'te', 'ta', 'kn'] as const)('has every spoken and record line in %s, with the same gaps', (lang) => {
    for (const k of SONOMETER_LOCAL_KEYS) {
      const s = sonometerT(k, lang);
      clean(s);
      expect(slots(s), k).toEqual(slots(sonometerT(k)));
      if (!FORMULA_ONLY.includes(k)) expect(s, k).toMatch(SCRIPT[lang]);
      // Numbers must survive translation: 5 lengths, 60 cm, 25 cm.
      const nums = (x: string) => (x.replace(/\{\w+\}/g, '').match(/\d+/g) ?? []).filter((n) => Number(n) > 2).sort();
      expect(nums(s), k).toEqual(nums(sonometerT(k)));
    }
    expect(sonometerT('apparatus', lang).split(', ')).toHaveLength(5);
  });

  it.each(['hi', 'te', 'ta', 'kn'] as const)('asks the same viva in %s', (lang) => {
    for (const key of ['none', ...SONOMETER_RULES]) {
      const en = sonometerVivaFor(key, 'en');
      const qs = sonometerVivaFor(key, lang);
      expect(qs.map((q) => [q.lang, q.correct, q.id])).toEqual(en.map((q) => [lang, q.correct, q.id]));
      qs.forEach((q) => {
        [q.question, q.reason, ...q.options].forEach(clean);
        expect(q.question).toMatch(SCRIPT[lang]);
        expect(new Set(q.options).size).toBe(3);
      });
    }
  });
});
