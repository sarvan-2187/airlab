import { describe, expect, it } from 'vitest';
import { OHMS_LAW_EN, OHMS_LAW_LOCAL_KEYS, OHMS_LAW_RULES, ohmsLawAgent, ohmsLawT, ohmsLawVivaFor } from '../src/experiments/ohms-law/index';

const clean = (s: string) => {
  expect(s.trim()).toBe(s);
  expect(s).not.toBe('');
  expect(s).not.toMatch(/NaN|undefined|TODO|—|--/);
};
const slots = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("Ohm's law words", () => {
  it('has clean English for every key, and a title and advice for every rule', () => {
    Object.values(OHMS_LAW_EN).forEach(clean);
    for (const r of OHMS_LAW_RULES) expect(OHMS_LAW_LOCAL_KEYS).toEqual(expect.arrayContaining([`${r}.title`, `${r}.advice`]));
    expect(OHMS_LAW_LOCAL_KEYS).toEqual(expect.arrayContaining(['heating.adviceAlloy', 'noline.title', 'noline.advice', 'part.wire']));
  });

  it('never claims that the phone sees the meters', () => {
    const watching = Object.values(OHMS_LAW_EN).filter((s) => /watch|camera|phone (reads|sees|measures)/i.test(s));
    expect(watching).toEqual([OHMS_LAW_EN.honest]);
    expect(OHMS_LAW_EN.honest).toContain('does not watch');
  });

  it('explains the hard words', () => {
    expect(OHMS_LAW_EN['need.rheostat']).toContain('resistor you change');
    expect(OHMS_LAW_EN['lc.iHint']).toContain('smallest division');
    expect(OHMS_LAW_EN['reel.3']).toContain('slope');
    expect(OHMS_LAW_EN['reel.meaning']).toContain('Resistivity');
  });

  it('fills in values, and leaves no gap showing', () => {
    expect(ohmsLawT('outlier.title', 'en', { r: 3 })).toBe('Reading 3 does not fit');
    expect(ohmsLawT('coach.more', 'en', { n: 2 })).not.toContain('{');
  });

  it('asks 3 questions after a clean run and 2 for each rule, with three different options', () => {
    for (const key of ['none', ...OHMS_LAW_RULES]) {
      const qs = ohmsLawVivaFor(key, 'en');
      expect(qs).toHaveLength(key === 'none' ? 3 : 2);
      for (const q of qs) {
        expect(q).toMatchObject({ mistake: key, lang: 'en' });
        [q.question, q.reason, ...q.options].forEach(clean);
        expect(new Set(q.options).size).toBe(3);
      }
    }
    const all = ['none', ...OHMS_LAW_RULES].flatMap((k) => ohmsLawVivaFor(k, 'en'));
    expect(new Set(all.map((q) => q.id)).size).toBe(15);
    expect(new Set(all.map((q) => q.correct)).size).toBe(3);
  });

  it('covers the topics S-2 asks for', () => {
    const text = ['none', ...OHMS_LAW_RULES].flatMap((k) => ohmsLawVivaFor(k, 'en')).map((q) => `${q.question} ${q.options[q.correct]} ${q.reason}`).join('\n');
    for (const topic of [/rheostat/i, /parallel/i, /series/i, /open the key/i, /twice as long/i, /twice as thick/i, /depends? only on the material/i, /long, thin wire/i, /does not (obey|follow) Ohm's law/i]) expect(text).toMatch(topic);
  });

  it('tells the agent only what the physics worked out', () => {
    const r = { ohms: 3.107, ohmsErr: 0.068, ohmsPerM: 3.884, rho: 4.88e-7, rhoErr: 1.6e-8, diffPercent: null, bookRho: null, scattered: false, used: 6, mistakes: [] };
    expect(ohmsLawAgent.facts(r, 'en').map((f) => [f.key, f.unit])).toEqual([['rho', '× 10⁻⁷ Ω m'], ['ohms', 'Ω'], ['ohmsErr', 'Ω'], ['ohmsPerM', 'Ω/m'], ['used', '']]);
    expect(ohmsLawAgent.facts(r, 'en')[0]!.value).toBeCloseTo(4.88, 6);
    expect(ohmsLawAgent.facts({ ...r, ohms: null, ohmsErr: null, ohmsPerM: null, rho: null }, 'en').map((f) => f.key)).toEqual(['used']);
    expect(ohmsLawAgent.nextSteps({ ...r, mistakes: [{ id: 'narrow_range' }] }, 'en')).toEqual([{ id: 'narrow_range', text: OHMS_LAW_EN['narrow_range.advice'] }]);
    const first = (x: object) => ohmsLawAgent.nextSteps({ ...r, ...x }, 'en')[0]!.text;
    expect(first({ ohms: null })).toBe(OHMS_LAW_EN['noline.advice']);
    expect(first({ scattered: true })).toBe(OHMS_LAW_EN['scattered.advice']);
    expect(first({ bookRho: 4.9e-7, mistakes: [{ id: 'heating' }] })).toBe(OHMS_LAW_EN['heating.adviceAlloy']);
    expect(first({ bookRho: 1.68e-8, mistakes: [{ id: 'heating' }] })).toBe(OHMS_LAW_EN['heating.advice']);
    expect(ohmsLawAgent.nextSteps(r, 'en').length).toBeGreaterThan(0);
    expect(ohmsLawAgent.theory('en').length).toBeGreaterThanOrEqual(4);
    expect(ohmsLawAgent.apparatus('en')).toHaveLength(9);
    expect(ohmsLawAgent.apparatus('en').some((a) => a.home)).toBe(false); // needs real meters
  });

  describe.each([
    ['hi', /[\u0900-\u097F]/],
    ['te', /[\u0C00-\u0C7F]/],
    ['ta', /[\u0B80-\u0BFF]/],
    ['kn', /[\u0C80-\u0CFF]/],
  ] as const)('in %s', (lang, script) => {
    const others = [/[\u0900-\u0963\u0966-\u097F]/, /[\u0C00-\u0C7F]/, /[\u0B80-\u0BFF]/, /[\u0C80-\u0CFF]/].filter((r) => r.source !== script.source && !(lang === 'hi' && r.source.includes('0900')));
    const digits = (s: string) => (s.replace(/\{\w+\}/g, '').match(/\d+/g) ?? []).sort();

    it('has every line, in its own script, with the same gaps and numbers', () => {
      for (const key of OHMS_LAW_LOCAL_KEYS) {
        const en = ohmsLawT(key, 'en');
        const text = ohmsLawT(key, lang);
        clean(text);
        if (key !== 'w.bookLine') expect(text, key).toMatch(script);
        others.forEach((o) => expect(text, key).not.toMatch(o));
        expect(slots(text), key).toEqual(slots(en));
        expect(digits(text), key).toEqual(digits(en));
      }
      // The record splits this on the comma: one item each.
      expect(ohmsLawT('apparatus', lang).split(', ')).toHaveLength(9);
    });

    it('has all 15 viva questions with the same right answers and numbers', () => {
      for (const key of ['none', ...OHMS_LAW_RULES]) {
        const en = ohmsLawVivaFor(key, 'en');
        ohmsLawVivaFor(key, lang).forEach((q, i) => {
          expect(q.correct).toBe(en[i]!.correct);
          expect(new Set(q.options).size).toBe(3);
          [q.question, q.reason, ...q.options].forEach(clean);
          [q.question, q.reason, ...q.options].forEach((s) => expect(s).toMatch(script));
          expect(digits(q.question + q.reason)).toEqual(digits(en[i]!.question + en[i]!.reason));
        });
      }
    });
  });

  it('gives every line the gaps it needs', () => {
    expect(slots(ohmsLawT('resultGood'))).toEqual(['err', 'perM', 'pow', 'rho']);
  });
});
