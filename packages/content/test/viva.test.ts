import { describe, expect, it } from 'vitest';
import type { Lang, MistakeId, VivaQuestion } from '@airlab/contracts';
import { vivaFor } from '../src/index';

const LANGS: Lang[] = ['en', 'hi', 'te', 'ta', 'kn'];

/** Fewest questions for each main mistake (CONTEXT.md section 10). The Record type makes a new MistakeId fail here. */
const MIN: Record<MistakeId | 'none', number> = {
  wide_release: 5,
  bob_lost: 2,
  too_few: 2,
  out_of_plane: 2,
  length_suspect: 2,
  none: 2,
};
const MISTAKES = Object.keys(MIN) as (MistakeId | 'none')[];
const CASES = LANGS.flatMap((lang) => MISTAKES.map((m) => [lang, m] as const));

const SCRIPT: Record<Lang, RegExp> = {
  en: /[A-Za-z]/,
  hi: /\p{Script=Devanagari}/u,
  te: /\p{Script=Telugu}/u,
  ta: /\p{Script=Tamil}/u,
  kn: /\p{Script=Kannada}/u,
};
const texts = (q: VivaQuestion) => [q.question, ...q.options, q.reason];
const numbers = (text: string) => (text.match(/\d+(\.\d+)?/g) ?? []).sort();

describe('vivaFor', () => {
  it.each(CASES)('%s %s has enough questions, each complete', (lang, mistake) => {
    const qs = vivaFor(mistake, lang);
    expect(qs.length).toBeGreaterThanOrEqual(MIN[mistake]);
    for (const q of qs) {
      expect(q.lang).toBe(lang);
      expect(q.mistake).toBe(mistake);
      expect(q.options).toHaveLength(3);
      expect(new Set(q.options).size).toBe(3);
      expect([0, 1, 2]).toContain(q.correct);
      expect(q.question).toMatch(SCRIPT[lang]);
      expect(q.reason).toMatch(SCRIPT[lang]);
      for (const text of texts(q)) {
        expect(text).not.toBe('');
        expect(text.trim()).toBe(text);
        expect(text).not.toMatch(/—|--|undefined|\n/);
      }
    }
  });

  it.each(CASES)('%s %s matches the English questions, answers and numbers', (lang, mistake) => {
    const en = vivaFor(mistake, 'en');
    const qs = vivaFor(mistake, lang);
    expect(qs.map((q) => [q.id, q.correct])).toEqual(en.map((q) => [q.id, q.correct]));
    qs.forEach((q, i) => {
      // Option by option, so a translation with its options in another order fails when they hold numbers.
      expect(texts(q).map(numbers)).toEqual(texts(en[i]!).map(numbers));
    });
  });

  it('uses each id once', () => {
    const ids = MISTAKES.flatMap((m) => vivaFor(m, 'en').map((q) => q.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('does not always put the right answer in the same place', () => {
    const places = MISTAKES.flatMap((m) => vivaFor(m, 'en').map((q) => q.correct));
    for (const place of [0, 1, 2]) {
      expect(places.filter((p) => p === place).length).toBeLessThanOrEqual(places.length / 2);
    }
  });
});
