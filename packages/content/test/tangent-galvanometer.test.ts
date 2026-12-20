import { describe, expect, it } from 'vitest';
import { TG_EN, TG_LOCAL_KEYS, TG_RULES, tangentGalvanometerAgent, tangentGalvanometerT, tangentGalvanometerVivaFor } from '../src/experiments/tangent-galvanometer/index';

const clean = (s: string) => {
  expect(s.trim()).toBe(s);
  expect(s).not.toBe('');
  expect(s).not.toMatch(/NaN|undefined|TODO|—|--/);
};
const slots = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('tangent galvanometer words', () => {
  it('has clean English for every key, and a title and advice for every rule', () => {
    Object.values(TG_EN).forEach(clean);
    for (const r of TG_RULES) expect(TG_LOCAL_KEYS).toEqual(expect.arrayContaining([`${r}.title`, `${r}.advice`]));
  });
  it('says the reader has not met a real compass yet', () => {
    expect(TG_EN.untested).toContain('not been tried on a real compass');
  });
  it('fills in values', () => {
    expect(tangentGalvanometerT('angle_out_of_range.title', 'en', { r: 3 })).toBe('Reading 3 is outside 30° to 60°');
  });
  it('asks 4 questions after a clean run and 2 for each rule, with the right answer in every position', () => {
    const all = ['none', ...TG_RULES].flatMap((key) => {
      const qs = tangentGalvanometerVivaFor(key, 'en');
      expect(qs).toHaveLength(key === 'none' ? 4 : 2);
      return qs;
    });
    expect(all).toHaveLength(16);
    for (const q of all) {
      [q.question, q.reason, ...q.options].forEach(clean);
      expect(new Set(q.options).size).toBe(3);
    }
    expect(new Set(all.map((q) => q.id)).size).toBe(16);
    for (const at of [0, 1, 2]) expect(all.filter((q) => q.correct === at).length).toBeGreaterThan(3);
  });
  it('tells the agent only what the physics worked out', () => {
    const r = { rows: [1, 2, 3], k: 0.1, bhT: 39.27e-6, bhErrT: null, expectedT: null, diffPercent: null, mistakes: [] };
    expect(tangentGalvanometerAgent.facts(r, 'en').map((f) => f.key)).toEqual(['bh', 'k', 'readings']);
    expect(tangentGalvanometerAgent.facts(r, 'en')[0]!.value).toBeCloseTo(39.27, 6);
    for (const id of TG_RULES) expect(tangentGalvanometerAgent.nextSteps({ ...r, mistakes: [{ id }] }, 'en')).toEqual([{ id, text: TG_EN[`${id}.advice`] }]);
    expect(tangentGalvanometerAgent.nextSteps(r, 'en')).toHaveLength(2);
    expect(tangentGalvanometerAgent.theory('en').length).toBeGreaterThanOrEqual(4);
    for (const a of tangentGalvanometerAgent.apparatus('en')) expect(a.home).toBeTruthy();
  });

  const scripts = { hi: /[\u0900-\u0963\u0966-\u097F]/, te: /[\u0C00-\u0C7F]/, ta: /[\u0B80-\u0BFF]/, kn: /[\u0C80-\u0CFF]/ } as const;
  describe.each(['hi', 'te', 'ta', 'kn'] as const)('in %s', (lang) => {
    const others = Object.entries(scripts).filter(([l]) => l !== lang).map(([, r]) => r);
    const digits = (s: string) => (s.replace(/\{\w+\}/g, '').match(/\d+/g) ?? []).sort();
    it('has every line, in its own script, with the same gaps and numbers', () => {
      for (const key of TG_LOCAL_KEYS) {
        const text = tangentGalvanometerT(key, lang);
        clean(text);
        expect(text, key).toMatch(scripts[lang]);
        others.forEach((o) => expect(text, key).not.toMatch(o));
        expect(slots(text), key).toEqual(slots(tangentGalvanometerT(key)));
        expect(digits(text), key).toEqual(digits(tangentGalvanometerT(key)));
      }
      expect(tangentGalvanometerT('apparatus', lang).split(', ')).toHaveLength(8);
    });
    it('has every viva question with the same right answers and numbers', () => {
      for (const key of ['none', ...TG_RULES]) {
        const en = tangentGalvanometerVivaFor(key, 'en');
        tangentGalvanometerVivaFor(key, lang).forEach((q, i) => {
          expect(q.correct).toBe(en[i]!.correct);
          expect(new Set(q.options).size).toBe(3);
          [q.question, q.reason, ...q.options].forEach((s) => {
            clean(s);
            expect(s).toMatch(scripts[lang]);
            others.forEach((o) => expect(s).not.toMatch(o));
          });
          expect(digits(q.question + q.options.join() + q.reason)).toEqual(digits(en[i]!.question + en[i]!.options.join() + en[i]!.reason));
        });
      }
    });
  });
});
