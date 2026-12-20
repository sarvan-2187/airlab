import { describe, expect, it } from 'vitest';
import { fillCoach, labCoachText } from '../src/labCoach';

const langs = ['en', 'hi', 'te', 'ta', 'kn'] as const;

describe('Lab Coach copy', () => {
  it('has every line in all five languages', () => {
    const keys = Object.keys(labCoachText('en')).sort();
    for (const lang of langs) expect(Object.keys(labCoachText(lang)).sort()).toEqual(keys);
  });

  it('keeps the same placeholders in every language', () => {
    const en = labCoachText('en');
    const marks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const lang of langs) {
      const local = labCoachText(lang);
      for (const key of Object.keys(en) as (keyof typeof en)[]) expect(marks(local[key]), `${lang}.${key}`).toEqual(marks(en[key]));
    }
  });

  it('uses no em dashes', () => {
    for (const lang of langs) for (const line of Object.values(labCoachText(lang))) expect(line).not.toContain('\u2014');
  });

  it('fills engine values and leaves unknown marks alone', () => {
    expect(fillCoach(labCoachText('en').sayRedo, { n: 3 })).toBe('I am asking you to repeat trial 3.');
    expect(fillCoach('{a} of {b} and {x}', { a: 1, b: 3 })).toBe('1 of 3 and {x}');
  });
});
