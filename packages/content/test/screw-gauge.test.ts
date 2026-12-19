import { describe, expect, it } from 'vitest';
import {
  SCREW_GAUGE_ERRORS,
  SCREW_GAUGE_PRECAUTIONS,
  screwGaugeAgent,
  screwGaugeT,
  screwGaugeVivaFor,
} from '../src/experiments/screw-gauge';

const LANGS = ['en', 'hi', 'te', 'ta', 'kn'] as const;
// The physics rule order (packages/physics screw-gauge); content does not import physics.
const SCREW_GAUGE_RULE_ORDER = [
  'zero_error_sign',
  'lc_wrong',
  'psr_misread',
  'csr_misread',
  'no_zero_correction',
  'too_few_trials',
] as const;

describe('screw gauge content', () => {
  it('has at least 3 viva questions for none and 2 per rule, in every language', () => {
    for (const lang of LANGS) {
      expect(screwGaugeVivaFor('none', lang).length).toBeGreaterThanOrEqual(3);
      for (const id of SCREW_GAUGE_RULE_ORDER) {
        const qs = screwGaugeVivaFor(id, lang);
        expect(qs.length, `${id} ${lang}`).toBeGreaterThanOrEqual(2);
        for (const q of qs) {
          expect(q.mistake).toBe(id);
          expect(q.options).toHaveLength(3);
          expect(new Set(q.options).size).toBe(3);
          expect(q.reason.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('keeps the answer key the same across languages', () => {
    for (const id of ['none', ...SCREW_GAUGE_RULE_ORDER]) {
      const en = screwGaugeVivaFor(id, 'en').map((q) => q.correct);
      for (const lang of LANGS) expect(screwGaugeVivaFor(id, lang).map((q) => q.correct)).toEqual(en);
    }
  });

  it('has a title and advice for every rule, translated outside English', () => {
    for (const id of SCREW_GAUGE_RULE_ORDER) {
      for (const part of ['title', 'advice'] as const) {
        const key = `${id}.${part}` as const;
        expect(screwGaugeT(key, 'en').length).toBeGreaterThan(0);
        for (const lang of ['hi', 'te', 'ta', 'kn'] as const) expect(screwGaugeT(key, lang)).not.toBe(screwGaugeT(key, 'en'));
      }
    }
  });

  it('carries the manual aim, precautions and sources of error, with backlash', () => {
    expect(screwGaugeT('aim')).toContain('irregular lamina');
    expect(SCREW_GAUGE_PRECAUTIONS).toHaveLength(5);
    expect(SCREW_GAUGE_ERRORS.map((k) => screwGaugeT(k)).join(' ')).toMatch(/Backlash/);
  });

  it('uses no em dashes in English', () => {
    for (const lang of ['en'] as const) {
      for (const q of ['none', ...SCREW_GAUGE_RULE_ORDER].flatMap((id) => screwGaugeVivaFor(id, lang))) {
        expect(`${q.question} ${q.options.join(' ')} ${q.reason}`).not.toContain('—');
      }
    }
  });

  it('agent hooks label physics numbers and give advice for the main mistake', () => {
    const r = { meanMm: 0.75, uncertaintyMm: 0.01, decimals: 2, lcMm: 0.01, zeroErrorMm: -0.03, trials: 4, mistakes: [{ id: 'zero_error_sign' }] };
    expect(screwGaugeAgent.facts(r, 'en').find((f) => f.key === 'mean')?.value).toBe(0.75);
    expect(screwGaugeAgent.nextSteps(r, 'te')[0]?.text).toBe(screwGaugeT('zero_error_sign.advice', 'te'));
    expect(screwGaugeAgent.theory('hi')).toHaveLength(2);
    expect(screwGaugeAgent.apparatus('en').some((a) => a.home)).toBe(true);
  });
});

import { screwGaugeReel } from '../src/experiments/screw-gauge';

describe('screw gauge professor reel', () => {
  const f = { pitchMm: 0.5, divisions: 50, lcMm: 0.01, zeroErrorMm: -0.03, psrMm: 0.5, csrDiv: 22, readingMm: 0.72, correctedMm: 0.75, meanMm: 0.75, uncertaintyMm: 0.01, decimals: 2 };

  it('has the seven steps in order, with the numbers filled in every language', () => {
    for (const lang of LANGS) {
      const r = screwGaugeReel(f, lang);
      expect(r.steps.map((s) => s.label)).toEqual(['Pitch', 'Least count', 'Zero error', 'PSR', 'CSR', 'Correction', 'Result']);
      expect(r.narration).toHaveLength(7);
      expect(r.narration.join(' ')).not.toMatch(/\{\w+\}/);
      expect(r.narration[2]).toContain('−0.03');
      expect(r.narration[6]).toContain('0.75 ± 0.01');
    }
    expect(screwGaugeReel(f, 'en').steps[5]?.line).toBe('0.72 − (−0.03) = 0.75 mm');
  });
});
