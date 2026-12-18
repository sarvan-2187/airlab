import { describe, expect, it } from 'vitest';
import type { Lang } from '@airlab/contracts';
import { SPRING_TEXT, springExplanation, springRecordT, springVivaFor } from '../src/spring';
import type { SpringKey, SpringVivaKey } from '../src/spring';

const LANGS: Lang[] = ['en', 'hi', 'te', 'ta', 'kn'];
const clean = (s: string) => {
  expect(s.trim()).toBe(s);
  expect(s).not.toBe('');
  expect(s).not.toMatch(/NaN|undefined|Infinity|[{}]|\$\{/);
  expect(s).not.toMatch(/—|--/);
};

describe('spring content', () => {
  it('has clean text for every key, and local keys only from English', () => {
    Object.values(SPRING_TEXT.EN).forEach(clean);
    for (const local of Object.values(SPRING_TEXT.LOCAL)) {
      for (const [k, v] of Object.entries(local)) {
        expect(SPRING_TEXT.EN).toHaveProperty(k);
        clean(v!);
      }
    }
  });

  it('translates the same record keys in hi, te and ta', () => {
    const keys = Object.keys(SPRING_TEXT.LOCAL.hi).sort();
    expect(keys.length).toBeGreaterThan(20);
    expect(Object.keys(SPRING_TEXT.LOCAL.te).sort()).toEqual(keys);
    expect(Object.keys(SPRING_TEXT.LOCAL.ta).sort()).toEqual(keys);
    expect(Object.keys(SPRING_TEXT.LOCAL.kn).sort()).toEqual(keys);
    expect(springRecordT('spring.aim' as SpringKey, 'en')).toBe('Aim');
    expect(springRecordT('spring.viva', 'ta')).toBe(SPRING_TEXT.EN['spring.viva']);
  });

  it('has viva questions for every spring mistake in all four languages', () => {
    const keys: SpringVivaKey[] = ['bob_lost', 'too_few', 'too_fast', 'sideways', 'none'];
    for (const lang of LANGS) {
      for (const k of keys) {
        const qs = springVivaFor(k, lang);
        expect(qs.length).toBeGreaterThan(0);
        for (const q of qs) {
          [q.question, q.reason, ...q.options].forEach(clean);
          expect(new Set(q.options).size).toBe(3);
          expect(q.lang).toBe(lang);
        }
      }
    }
  });

  it('fills the explanation from the numbers', () => {
    const text = springExplanation({ periodS: 0.6438, massKg: 0.2, springMassKg: 0.03, k: 20, kNoSpringMass: 19.05, cycles: 10 });
    clean(text);
    expect(text).toContain('20.0 N/m');
    expect(text).toContain('19.1 N/m');
    clean(springExplanation({ periodS: 0.6, massKg: 0.2, springMassKg: 0, k: 21.9, kNoSpringMass: 21.9, cycles: 10 }));
    clean(springExplanation({ periodS: 0, massKg: 0.2, springMassKg: 0, k: 0, kNoSpringMass: 0, cycles: 0 }));
  });
});
