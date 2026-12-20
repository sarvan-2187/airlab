import { describe, expect, it } from 'vitest';
import type { Lang } from '@airlab/contracts';
import { analyseTube } from '@airlab/physics/experiments/resonance-tube';
import type { TubeMark, TubeRun, TubeSetup } from '@airlab/physics/experiments/resonance-tube';
import { headline, mainPoint, recordResult, reel, working } from './working';

const SETUP: TubeSetup = { hz: 512, tempC: 30, diameterM: 0.04 };
const marks = (...cm: number[]): TubeMark[] => cm.map((l) => ({ lengthM: l / 100, riseDb: 12 }));
const RUN: TubeRun = { first: marks(15.7, 15.9), second: marks(50, 50.2) };
const ONE: TubeRun = { first: marks(15.7, 15.9), second: [] };
const SKIP: TubeRun = { first: marks(15.8), second: marks(84.2) };
const of = (run: TubeRun) => analyseTube(run, SETUP);
const lines = (run: TubeRun) => working(of(run), run, SETUP, 'en').map((w) => w.line);

describe('working', () => {
  it('shows the six lines of the manual with this run in them', () => {
    expect(lines(RUN)).toEqual([
      'ℓ₁ = (15.7 + 15.9) ÷ 2 = 15.8 cm',
      'ℓ₂ = (50.0 + 50.2) ÷ 2 = 50.1 cm',
      'v = 2 f (ℓ₂ − ℓ₁) = 2 × 512 × (0.501 − 0.158)',
      'v = 351 ± 1 m/s',
      '331 + 0.6 × 30 = 349 m/s. Difference\u00a0+0.6%',
      'e = (ℓ₂ − 3 ℓ₁) ÷ 2 = 1.35 cm, expected about 0.3 d = 1.2 cm',
    ]);
  });

  it('uses the one-point form when there is one loud point', () => {
    expect(lines(ONE)).toEqual([
      'ℓ₁ = (15.7 + 15.9) ÷ 2 = 15.8 cm',
      'v = 4 f (ℓ₁ + 0.3 d) = 4 × 512 × (0.158 + 0.012)',
      'v ≈ 348 m/s',
      '331 + 0.6 × 30 = 349 m/s. Difference\u00a0−0.2%',
    ]);
  });

  it('keeps a half millimetre in the mean', () => {
    const run = { first: marks(15.7, 15.8), second: marks(50) };
    expect(lines(run)[0]).toBe('ℓ₁ = (15.7 + 15.8) ÷ 2 = 15.75 cm');
    expect(lines(run)[1]).toBe('ℓ₂ = 50.0 cm');
    expect(lines(run)[2]).toContain('(0.500 − 0.1575)');
  });

  it('stops at the lengths when they give no speed', () => {
    expect(lines({ first: marks(50), second: marks(15.8) })).toHaveLength(2);
  });
});

describe('words for a result', () => {
  it('names the mistake, its figure and what to do', () => {
    expect(mainPoint(of(RUN), 'en')).toBeNull();
    expect(mainPoint(of(SKIP), 'en')).toMatchObject({ title: 'You skipped the second loud point', figure: 'second is 5.3 times the first', severity: 'strong' });
    expect(mainPoint(of({ first: marks(50.1), second: marks(84.2) }), 'en')!.title).toBe('You skipped the first loud point');
  });

  it('writes the headline and the record line', () => {
    expect(headline(of(RUN))).toBe('v = 351 m/s');
    expect(headline(of(ONE))).toBe('v ≈ 348 m/s');
    expect(recordResult(of(RUN), SETUP, 'en')).toBe('The speed of sound in air at 30 °C is 351 ± 1 m/s.');
    expect(recordResult(of(ONE), SETUP, 'en')).toContain('roughly 348 m/s');
    expect(recordResult(of(SKIP), SETUP, 'en')).toContain('You skipped the second loud point');
    expect(recordResult(of({ first: [], second: [] }), SETUP, 'en')).toBe('These lengths do not give a speed of sound.');
  });
});

describe('reel', () => {
  it.each(['en', 'hi', 'te', 'ta', 'kn'] as Lang[])('has a pose and a line for every scene in %s', (lang) => {
    for (const run of [RUN, ONE]) {
      const film = reel(of(run), SETUP, lang)!;
      expect(film.steps).toHaveLength(5);
      expect(film.narration).toHaveLength(5);
      expect(film.poses).toEqual([1, 3, 4, 5, 7]);
      [...film.narration, film.meaning, ...film.steps.map((s) => s.line)].forEach((s) => expect(s).not.toMatch(/\{|NaN|undefined/));
    }
  });

  it('does not praise a speed that is far off, and tells no story about a skipped point', () => {
    const off = { first: marks(15.8), second: marks(54.5) };
    expect(reel(of(off), SETUP, 'en')!.narration[4]).toContain('look at the mistake first');
    expect(reel(of(SKIP), SETUP, 'en')).toBeNull();
    expect(reel(of({ first: [], second: [] }), SETUP, 'en')).toBeNull();
  });
});
