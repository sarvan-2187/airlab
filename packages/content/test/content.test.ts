import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mockRunResult } from '@airlab/contracts';
import type { Lang, Mistake, MistakeId, RunResult, StringKey } from '@airlab/contracts';
import { EN } from '../src/en';
import { explanationTemplate, recordT, t } from '../src/index';
import { RECORD_TEXT } from '../src/record';

const LANGS: Lang[] = ['en', 'hi', 'te', 'ta', 'kn'];

/** The StringKey union read from the contract itself, so a new key with no copy fails here. */
function contractKeys(): string[] {
  const src = readFileSync(new URL('../../contracts/src/content.ts', import.meta.url), 'utf8');
  const union = src.slice(src.indexOf('export type StringKey'));
  return [...new Set([...union.matchAll(/\|\s*'([^']+)'/g)].map((m) => m[1]!))];
}

/** A realistic figure for each mistake, as packages/physics reports it. */
const MISTAKES: Record<MistakeId, Mistake> = {
  bob_lost: { id: 'bob_lost', severity: 'warn', value: 0.18 },
  too_few: { id: 'too_few', severity: 'warn', value: 3 },
  out_of_plane: { id: 'out_of_plane', severity: 'warn', value: 0.12 },
  wide_release: { id: 'wide_release', severity: 'strong', value: 45 },
  length_suspect: { id: 'length_suspect', severity: 'warn', value: 10.76 },
};

function resultWith(mistake: Mistake | null, over: Partial<RunResult> = {}): RunResult {
  return { ...mockRunResult(), mistakes: mistake ? [mistake] : [], ...over };
}

/** What analyseRun returns when it could not time one full swing. */
const NOTHING_MEASURED: Partial<RunResult> = {
  periodS: 0, cycles: 0, theta0Deg: 0, gMeasured: 0, gCorrected: 0, agmSquared: 1, biasPercent: 0,
};

function expectClean(text: string) {
  expect(text.trim()).toBe(text);
  expect(text).not.toBe('');
  expect(text).not.toMatch(/NaN|undefined|null|Infinity|\[object/);
  expect(text).not.toMatch(/[{}]|\$\{|\s{2,}|\(\s*\)/); // an empty or unfilled slot
  expect(text).not.toMatch(/—|--/); // no em dashes
}

describe('English copy', () => {
  it('has text for every StringKey in the contract, and no extra keys', () => {
    const keys = contractKeys();
    expect(keys.length).toBeGreaterThan(80);
    expect(Object.keys(EN).sort()).toEqual(keys.sort());
  });

  it.each(Object.entries(EN))('%s is clean text, not a key', (key, text) => {
    expectClean(text);
    expect(text).not.toBe(key);
  });
});

describe('t', () => {
  it('returns English from t, and the record text in the language from recordT', () => {
    for (const key of Object.keys(EN) as StringKey[]) {
      expect(t(key)).toBe(EN[key]);
      for (const lang of LANGS) {
        const local = lang === 'en' ? undefined : RECORD_TEXT[lang][key];
        expect(t(key, lang)).toBe(EN[key]);
        expect(recordT(key, lang)).toBe(local ?? EN[key]);
      }
    }
  });

  it('translates the same record keys in hi, te and ta, all clean', () => {
    const keys = Object.keys(RECORD_TEXT.hi).sort();
    expect(keys.length).toBeGreaterThan(30);
    for (const lang of ['hi', 'te', 'ta', 'kn'] as const) {
      expect(Object.keys(RECORD_TEXT[lang]).sort()).toEqual(keys);
      for (const text of Object.values(RECORD_TEXT[lang])) expectClean(text!);
    }
  });
});

describe('explanationTemplate', () => {
  const cases: [string, RunResult][] = [
    ['none', resultWith(null)],
    ...Object.values(MISTAKES).map((m): [string, RunResult] => [m.id, resultWith(m)]),
  ];

  it.each(cases)('%s renders clean in every language setting', (_id, result) => {
    const text = explanationTemplate(result, 'en');
    expectClean(text);
    for (const lang of LANGS) expect(explanationTemplate(result, lang)).toBe(text);
  });

  it('gives each mistake and none its own text', () => {
    expect(new Set(cases.map(([, r]) => explanationTemplate(r, 'en'))).size).toBe(6);
  });

  it('wide_release gives the release angle, the bias and both g values', () => {
    const text = explanationTemplate(mockRunResult(), 'en');
    expect(text).toContain('Your 45° release explains a 7.2% low g.');
    expect(text).toContain('9.07\u00a0m/s²');
    expect(text).toContain('9.78\u00a0m/s²');
  });

  it('does not call a release "10°" when it was just over the 10° limit', () => {
    const just = { ...MISTAKES.wide_release, severity: 'warn' as const, value: 10.01 };
    const text = explanationTemplate(resultWith(just, { biasPercent: 0.38 }), 'en');
    expect(text).toContain('just over 10°');
    expect(text).toContain('0.4%');
  });

  it('bob_lost and out_of_plane show their figure as a percentage', () => {
    expect(explanationTemplate(resultWith(MISTAKES.bob_lost), 'en')).toContain('18%');
    expect(explanationTemplate(resultWith(MISTAKES.out_of_plane), 'en')).toContain('12%');
  });

  it('too_few counts one swing and many swings correctly', () => {
    const text = (n: number) => explanationTemplate(resultWith({ ...MISTAKES.too_few, value: n }, { cycles: n }), 'en');
    expect(text(1)).toContain('only 1 full swing.');
    expect(text(3)).toContain('only 3 full swings.');
  });

  it('length_suspect says which way g is off', () => {
    expect(explanationTemplate(resultWith(MISTAKES.length_suspect), 'en')).toMatch(/10\.76\u00a0m\/s², which is too high.*too long/);
    expect(explanationTemplate(resultWith({ ...MISTAKES.length_suspect, value: 8.9 }), 'en')).toMatch(/8\.90\u00a0m\/s², which is too low.*too short/);
  });

  it('never shows a g of zero when nothing could be measured', () => {
    const empty = [
      resultWith({ ...MISTAKES.bob_lost, value: 1 }, { ...NOTHING_MEASURED, lostFraction: 1 }),
      resultWith({ ...MISTAKES.too_few, value: 0 }, NOTHING_MEASURED),
    ];
    for (const r of empty) {
      const text = explanationTemplate(r, 'en');
      expectClean(text);
      expect(text).not.toMatch(/\b0\.00/);
      expect(text).toContain('could not work out g');
    }
  });

  it('uses the first mistake when there are several', () => {
    const both = { ...mockRunResult(), mistakes: [MISTAKES.out_of_plane, MISTAKES.wide_release] };
    expect(explanationTemplate(both, 'en')).toBe(explanationTemplate(resultWith(MISTAKES.out_of_plane), 'en'));
  });
});

describe('professor voices', () => {
  it('matches each professor to the voice in the character art', async () => {
    const { professorVoice, professorName } = await import('../src/index');
    const all = (['en', 'hi', 'te', 'ta', 'kn'] as const).map((l) => [professorName(l), professorVoice(l)]);
    expect(all).toEqual([
      ['Prof. Ira', 'female'],
      ['Prof. Arjun', 'male'],
      ['Prof. Lasya', 'female'],
      ['Prof. Kathir', 'male'],
      ['Prof. Nila', 'female'],
    ]);
  });
});
