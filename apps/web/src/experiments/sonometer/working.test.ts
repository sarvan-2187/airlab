import { describe, expect, it } from 'vitest';
import type { Lang } from '@airlab/contracts';
import { analyseSonometer } from '@airlab/physics/experiments/sonometer';
import { figure, headline, mainPoint, recordResult, reel, signed, working } from './working';

const K = [109.4, 109.9, 108.9, 109.6, 110.3, 109.2];
const CM = [50, 30, 60, 40, 25, 45];
const readings = CM.map((cm, i) => ({ lengthM: cm / 100, plucksHz: Array(3).fill((K[i]! / cm) * 100) as number[], tries: 3 }));
const clean = analyseSonometer(readings, { massKg: 2, massPerM: 0.0004 });
const plain = analyseSonometer(readings);
const octave = analyseSonometer(readings.map((r, i) => (i === 1 ? { ...r, plucksHz: r.plucksHz.map((x) => x * 2) } : r)));
const LANGS: Lang[] = ['en', 'hi', 'te', 'ta', 'kn'];

describe('working', () => {
  it('has the six lines of the manual when the weight and wire are given', () => {
    const lines = working(clean, { massKg: 2, massPerM: 0.0004 }, 'en').map((s) => s.line);
    expect(lines).toEqual([
      'n = (1/2ℓ) √(T/m), so n × ℓ = ½ √(T/m)',
      'T = M g = 2 × 9.78 = 19.56 N',
      '109.4, 109.9, 108.9, 109.6, 110.3, 109.2 Hz\u00a0m',
      'n × ℓ = 109.6 ± 0.5 Hz m',
      '½ √(19.56 ÷ 0.0004) = 110.6 Hz m',
      '−0.9%',
    ]);
  });
  it('writes the weight and the wire as typed, so the sum works out', () => {
    for (const [massKg, gPerM, tension, root] of [
      [0.15, 0.405, 'T = M g = 0.15 × 9.78 = 1.467 N', '½ √(1.467 ÷ 0.000405) = 30.1 Hz m'],
      [2.25, 0.6, 'T = M g = 2.25 × 9.78 = 22.005 N', '½ √(22.005 ÷ 0.0006) = 95.8 Hz m'],
    ] as const) {
      const wire = { massKg, massPerM: gPerM / 1000 };
      const lines = working(analyseSonometer(readings, wire), wire, 'en').map((s) => s.line);
      expect(lines[1]).toBe(tension);
      expect(lines[4]).toBe(root);
    }
  });
  it('leaves theory out when it is not given', () => {
    expect(working(plain, undefined, 'en')).toHaveLength(3);
  });
  it('lists only the readings used in the mean', () => {
    expect(working(octave, undefined, 'en')[1]!.line).toBe('109.4, 108.9, 109.6, 110.3, 109.2 Hz\u00a0m');
  });
  it('has no mean line without a mean', () => {
    const none = analyseSonometer(readings.slice(0, 1));
    expect(working(none, undefined, 'en')).toHaveLength(2);
  });
});

describe('reel', () => {
  it.each(LANGS)('has a line, a spoken line and a pose for every scene in %s', (lang) => {
    for (const r of [clean, octave]) {
      const x = reel(r, lang);
      expect(x.steps).toHaveLength(5);
      expect(x.narration).toHaveLength(5);
      expect(x.poses).toEqual([1, 3, 2, 5, 7]);
      for (const s of [...x.narration, x.meaning, ...x.steps.map((y) => y.line)]) expect(s).not.toMatch(/[{}]|NaN|null|undefined/);
    }
  });
  it("uses the run's own numbers", () => {
    const x = reel(clean, 'en');
    expect(x.steps[0]!.line).toBe('6 lengths, 25 to 60 cm');
    expect(x.steps[1]!.line).toBe('218.8 × 0.50 = 109.4\n441.2 × 0.25 = 110.3');
    expect(x.steps[2]!.line).toBe('109.6 ± 0.5 Hz m');
    expect(x.narration[2]).toContain('109.6');
  });
  it('does not claim the product stayed the same when it did not', () => {
    const spread = analyseSonometer(CM.map((cm, i) => ({ lengthM: cm / 100, plucksHz: Array(3).fill((110 * (i % 2 ? 1.045 : 0.955)) / (cm / 100)) as number[], tries: 3 })));
    expect(spread.nlSd! / spread.nl!).toBeGreaterThan(0.03);
    expect(reel(spread, 'en').steps[2]!.label).toBe('Is n × ℓ the same?');
  });
});

describe('short lines', () => {
  it('writes the headline and the result sentence', () => {
    expect(headline(clean)).toBe('n × ℓ = 109.6 Hz m');
    expect(headline(analyseSonometer([]))).toBe('Not enough readings yet');
    expect(recordResult(clean, 'en')).toContain('constant: 109.6 ± 0.5 Hz m');
    expect(recordResult(octave, 'en')).toContain('from 5 of 6 readings');
    expect(recordResult(octave, 'en')).toContain('Reading 2 is an overtone');
    expect(recordResult(analyseSonometer([]), 'en')).toContain('not enough');
  });
  it('does not write a steady length error up as a good result', () => {
    const long = analyseSonometer(CM.map((cm) => ({ lengthM: (cm + 2) / 100, plucksHz: Array(3).fill(110.6 / (cm / 100)) as number[], tries: 3 })));
    expect(long.missesOrigin).toBe(true);
    for (const lang of LANGS) {
      const main = mainPoint(long, lang)!;
      expect(main.title).not.toBe('');
      expect(recordResult(long, lang)).toContain(main.title);
    }
    expect(recordResult(long, 'en')).not.toContain('is constant');
    expect(mainPoint(clean, 'en')).toBeNull();
    expect(mainPoint(octave, 'en')).toMatchObject({ title: 'Reading 2 is an overtone', figure: '2.0 times the others' });
  });
  it('gives each rule its figure', () => {
    expect(figure({ id: 'octave_jump', severity: 'strong', value: 2.004, reading: 1 })).toBe('2.0 times the others');
    expect(figure({ id: 'outlier_length', severity: 'warn', value: -26.7, reading: 1 })).toBe('−27%');
    expect(figure({ id: 'outlier_length', severity: 'warn', value: 26.7, reading: 1 })).toBe('+27%');
    expect(figure({ id: 'pitch_unclear', severity: 'strong', value: 1, reading: 1 })).toBe('only 1 clear pluck');
    expect(figure({ id: 'pitch_unclear', severity: 'strong', value: 2.97, reading: 1 })).toBe('plucks differ by 3.0%');
    expect(figure({ id: 'too_few_lengths', severity: 'strong', value: 4 })).toBe('4 of 5');
    expect(figure({ id: 'narrow_range', severity: 'warn', value: 1.5 })).toBe('longest is 1.5 times the shortest');
    expect(signed(0.04, 1)).toBe('0.0');
    expect(signed(-0.04, 1)).toBe('0.0');
    expect(figure({ id: 'tension_drift', severity: 'warn', value: -5.1 })).toBe('−5.1%');
  });
});
