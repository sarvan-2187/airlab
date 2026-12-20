import { describe, expect, it } from 'vitest';
import { OHMS_LAW_RULES } from '@airlab/content/experiments/ohms-law';
import type { Lang } from '@airlab/contracts';
import { analyseOhms } from '@airlab/physics/experiments/ohms-law';
import type { Material, OhmsMistake, OhmsMistakeId } from '@airlab/physics/experiments/ohms-law';
import { cells, column, figure, headline, mainPoint, ohmsText, points, recordResult, reel, sci, size, wireName, working } from './working';

const I = [0.1, 0.18, 0.26, 0.34, 0.42, 0.5];
const V = [0.3, 0.55, 0.85, 1.05, 1.3, 1.55];
const wire = { lengthM: 0.8, diameterM: 0.4e-3, material: 'constantan' as Material };
const lc = { v: 0.1, i: 0.02 };
const clean = analyseOhms(I.map((i, k) => ({ i, v: V[k]! })), wire, lc);
const LANGS: Lang[] = ['en', 'hi', 'te', 'ta', 'kn'];

describe('numbers', () => {
  it('writes small numbers in powers of ten', () => {
    expect(sci(4.88e-7, 1.6e-8)).toEqual({ value: '4.9', error: '0.2', power: '10⁻⁷' });
    expect(sci(1.68e-8, 5e-10)).toEqual({ value: '1.68', error: '0.05', power: '10⁻⁸' });
    expect(sci(1.0e-6)).toEqual({ value: '1.0', error: undefined, power: '10⁻⁶' });
    expect(sci(9.97e-7, 2e-8)).toEqual({ value: '1.00', error: '0.02', power: '10⁻⁶' });
    expect(sci(4.9e-7, 1.2e-7)).toEqual({ value: '4.9', error: '1.2', power: '10⁻⁷' });
  });
  it('gives a whole column the same decimals, as many as were typed', () => {
    expect(column([0.3, 0.55, 1])).toEqual(['0.30', '0.55', '1.00']);
    expect(column([0.005, 0.01])).toEqual(['0.005', '0.010']);
    expect(column([2, 3])).toEqual(['2.0', '3.0']);
    expect(column([0.1 * 3])).toEqual(['0.3']);
    // A mA meter is read in whole milliamperes.
    expect(column([100, 180], 0)).toEqual(['100', '180']);
    expect(cells(clean, 'mA')[0]![2]).toBe('100');
    expect(wireName('unknown')).toBe('Wire');
    expect(wireName('copper')).toBe('Copper');
  });
  it('writes the wire as it was measured', () => {
    expect(size(wire)).toEqual({ l: '80', d: '0.40' });
    expect(size({ lengthM: 0.805, diameterM: 0.385e-3 })).toEqual({ l: '80.5', d: '0.385' });
  });
});

describe('working', () => {
  it('shows every step of the sum', () => {
    const w = working(clean, wire, 'en').map((x) => x.line.replace(/\u00a0/g, ' '));
    expect(w).toHaveLength(5);
    expect(w[0]).toContain('3.11 Ω');
    expect(working(clean, wire, 'en')[3]!.line).toMatch(/0\.2\)\u00a0×\u00a010⁻⁷\u00a0Ω\u00a0m$/);
    expect(w[1]).toBe('A = π d² ÷ 4 = π × (0.40 × 10⁻³)² ÷ 4 = 1.26 × 10⁻⁷ m²');
    expect(w[2]).toBe('ρ = R A ÷ ℓ = 3.11 × 1.26 × 10⁻⁷ ÷ 0.800');
    expect(w[3]).toBe('ρ = (4.9 ± 0.2) × 10⁻⁷ Ω m');
    expect(w[4]).toBe('4.9 × 10⁻⁷ Ω m. Difference −0.4%');
  });
  it('compares with nothing when the material is not known', () => {
    const r = analyseOhms(clean.rows, { ...wire, material: 'unknown' }, lc);
    expect(working(r, { ...wire, material: 'unknown' }, 'en')).toHaveLength(4);
  });
  it('is empty when there is no line', () => {
    const r = analyseOhms([], wire, lc);
    expect(working(r, wire, 'en')).toEqual([]);
    expect(headline(r)).toBe('No line yet');
    expect(recordResult(r, wire, 'en')).toContain('not enough');
  });
});

describe('the professor reel', () => {
  it.each(LANGS)('has six scenes and six spoken lines in %s', (lang) => {
    const f = reel(clean, wire, lang);
    expect(f.poses).toEqual([1, 5, 3, 4, 5, 7]);
    expect(f.steps).toHaveLength(6);
    expect(f.narration).toHaveLength(6);
    expect(JSON.stringify(f)).not.toMatch(/NaN|undefined|\{\w+\}/);
  });
  it('does not praise a result that is far off', () => {
    const wrong = { ...wire, diameterM: 0.5e-3 };
    const far = reel(analyseOhms(clean.rows, wrong, lc), wrong, 'en').narration[5];
    expect(far).toContain('not close');
    expect(reel(clean, wire, 'en').narration[5]).toContain('is close');
    const alone = { ...wire, material: 'unknown' as Material };
    expect(reel(analyseOhms(clean.rows, alone, lc), alone, 'en').narration[5]).not.toContain('book');
  });
});

describe('mistakes in words', () => {
  it('has a figure for every rule', () => {
    const values: Record<OhmsMistakeId, [number, string]> = {
      too_few: [3, '3 of 5'],
      narrow_range: [1.67, 'largest is 1.7 times the smallest'],
      outlier: [0.48, '+0.48 V off the line'],
      not_through_origin: [-0.3, 'by −0.30 V'],
      heating: [13.6, 'up 14%'],
      rho_suspect: [55.6, '+56%'],
    };
    for (const id of OHMS_LAW_RULES) expect(figure({ id, severity: 'warn', value: values[id][0] } as OhmsMistake)).toBe(values[id][1]);
  });
  it('names the reading, and gives an alloy its own heating advice', () => {
    const bad = analyseOhms(clean.rows.map((r, k) => (k === 2 ? { ...r, v: r.v + 0.5 } : r)), wire, lc);
    expect(mainPoint(bad, wire, 'en')?.title).toBe('Reading 3 does not fit');
    const hot = { ...clean, mistakes: [{ id: 'heating' as const, severity: 'warn' as const, value: 14 }] };
    expect(mainPoint(hot, wire, 'en')?.advice).toContain('connections first');
    expect(mainPoint(hot, { ...wire, material: 'copper' }, 'en')?.advice).not.toContain('alloy');
    expect(mainPoint(clean, wire, 'en')).toBeNull();
  });
  it('never says "no mistakes" when there is no line', () => {
    const falling = analyseOhms(I.map((i) => ({ i, v: 2 - i })), wire, lc);
    expect(falling.mistakes).toEqual([]);
    expect(mainPoint(falling, wire, 'en')?.title).toBe('There is no line to draw');
  });
  const messy = analyseOhms([0.6, 0.4, 1.4, 1.0, 2.2, 1.6].map((v, k) => ({ v, i: 0.1 * (k + 1) })), wire, lc);
  it('never calls scattered readings clean', () => {
    expect(mainPoint(messy, wire, 'en')?.title).toBe('The points are scattered');
    expect(recordResult(messy, wire, 'en')).toContain('The points are scattered');
    expect(recordResult(messy, wire, 'en')).not.toContain('obeys');
  });
  it('names every mistake, on screen and in the record', () => {
    const both = analyseOhms(clean.rows.map((r, k) => ({ i: r.i, v: r.v + 0.3 + (k === 2 ? 0.6 : 0) })), wire, lc);
    expect(points(both, wire, 'en').map((p) => p.title)).toEqual(['Reading 3 does not fit', 'The line misses zero']);
    expect(points(clean, wire, 'en')).toEqual([]);
    for (const lang of LANGS) expect(recordResult(both, wire, lang)).toContain(points(both, wire, lang)[1]!.title);
    expect(reel(both, wire, 'en').steps[1]!.line).not.toContain('through zero');
  });
  it('says why there is no line, not that readings are missing', () => {
    const falling = analyseOhms(I.map((i) => ({ i, v: 2 - i })), wire, lc);
    expect(recordResult(falling, wire, 'en')).toBe('There is no line to draw.');
  });
  it('calls a result close to the book only within 10%', () => {
    const off = { ...wire, diameterM: 0.44e-3 };
    expect(reel(analyseOhms(clean.rows, off, lc), off, 'en').narration[5]).not.toContain('close');
  });
  it('keeps three figures on a small resistance', () => {
    expect([ohmsText(0.1342), ohmsText(3.107), ohmsText(12)]).toEqual(['0.134', '3.11', '12.00']);
  });
  it('writes the result as the record needs it', () => {
    expect(recordResult(clean, wire, 'en')).toContain('(4.9 ± 0.2) × 10⁻⁷ Ω m');
    const few = analyseOhms(clean.rows.slice(0, 3), wire, lc);
    expect(recordResult(few, wire, 'en')).toContain('Too few readings');
  });
});
