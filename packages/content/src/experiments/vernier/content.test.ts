import { describe, expect, it } from 'vitest';
import { vernierAgent, vernierKeys, vernierT, vernierVivaFor } from './index';

describe('vernier content', () => {
  it('has English copy for every key', () => {
    for (const key of vernierKeys) expect(vernierT(key)).toMatch(/^(?!.*(?:TODO|—)).+$/);
  });
  for (const lang of ['en', 'hi', 'te', 'ta', 'kn'] as const) {
    it(`has complete, distinct viva cards and apparatus in ${lang}`, () => {
      for (const id of ['none', 'zero_error_sign', 'lc_wrong', 'msr_misread', 'vsc_misread', 'no_zero_correction', 'too_few_trials']) {
        const cards = vernierVivaFor(id, lang);
        expect(cards.length).toBeGreaterThanOrEqual(id === 'none' ? 3 : 2);
        expect(new Set(cards.map(q => q.question)).size).toBe(cards.length);
        for (const q of cards) {
          expect(q.lang).toBe(lang);
          expect(q.mistake).toBe(id);
          expect(q.options).toHaveLength(3);
          expect(new Set(q.options).size).toBe(3);
          expect(q.options[q.correct]).toBeTruthy();
          expect(q.reason).toBeTruthy();
          if (lang !== 'en') expect(q.question + q.reason).not.toMatch(/^[\x20-\x7e]+$/);
        }
      }
      expect(vernierAgent.apparatus(lang).every(x => x.name && x.home)).toBe(true);
      expect(vernierAgent.theory(lang).length).toBeGreaterThanOrEqual(3);
    });
  }
  it('quotes the saved physics result and first rule', () => {
    const r = { meanMm: 9.9, errorMm: 0.1, readings: 2, digits: 1, lcMm: 0.1, zeroErrorMm: 0.2,
      mistakes: [{ id: 'lc_wrong' }, { id: 'too_few_trials' }], hasMismatch: true };
    expect(vernierAgent.facts(r, 'en')[0]?.value).toBe(r.meanMm);
    expect(vernierAgent.nextSteps(r, 'hi')[0]?.text).toBe(vernierT('lc_wrong.advice', 'hi'));
  });
});
