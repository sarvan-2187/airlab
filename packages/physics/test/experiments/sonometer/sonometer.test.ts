import { describe, expect, it } from 'vitest';
import { analyseSonometer } from '../../../src/experiments/sonometer/index';
import type { SonometerReading } from '../../../src/experiments/sonometer/index';

const K = 110.6; // Hz m
const MIX = [50, 30, 60, 40, 25, 45]; // cm, long and short mixed

/** Three equal clear plucks on a wire `cm` long. */
const at = (cm: number, k = K): SonometerReading => ({ lengthM: cm / 100, plucksHz: Array(3).fill(k / (cm / 100)), tries: 3 });
const swap = (i: number, r: SonometerReading) => MIX.map((cm, j) => (j === i ? r : at(cm)));
const ids = (rs: SonometerReading[]) => analyseSonometer(rs).mistakes.map((m) => m.id);

describe('analyseSonometer', () => {
  it('finds n l constant and no mistakes on a clean run (NCERT Class XI manual, Exp 15, pp. 109 to 113)', () => {
    const r = analyseSonometer(MIX.map((cm) => at(cm)));
    expect(r.nl).toBeCloseTo(K, 6);
    expect(r.nlSd).toBeCloseTo(0, 6);
    expect(r.slope).toBeCloseTo(K, 6);
    expect(r.interceptHz).toBeCloseTo(0, 6);
    expect(r.missesOrigin).toBe(false);
    expect(r.mistakes).toEqual([]);
    expect([r.used, r.lengths]).toEqual([6, 6]);
    expect(r.rows[0]).toMatchObject({ lengthM: 0.5, invL: 2 });
  });

  it('gives the spread of n l as a sample standard deviation', () => {
    const r = analyseSonometer([at(50, 109), at(30, 110), at(60, 111), at(40, 110), at(25, 110)]);
    expect(r.nl).toBeCloseTo(110, 6);
    expect(r.nlSd).toBeCloseTo(Math.sqrt(2 / 4), 6);
  });

  it('compares with half the root of T/m when the weight and wire are given', () => {
    const r = analyseSonometer(MIX.map((cm) => at(cm)), { massKg: 2, massPerM: 0.0004 });
    expect(r.tensionN).toBeCloseTo(19.56, 6);
    expect(r.theoryNl).toBeCloseTo(110.57, 2);
    expect(r.diffPercent).toBeCloseTo((K / 110.5667 - 1) * 100, 2);
    expect(analyseSonometer(MIX.map((cm) => at(cm))).theoryNl).toBeNull();
  });

  it('takes the middle pluck and its spread', () => {
    const r = analyseSonometer([{ lengthM: 1, plucksHz: [102, 100, 101], tries: 3 }]);
    expect(r.rows[0]!.nHz).toBe(101);
    expect(r.rows[0]!.spread).toBeCloseTo(2 / 101, 6);
  });

  it('fires pitch_unclear when plucks differ by more than 2%, not at 2%', () => {
    const plucks = (p: number[]) => swap(1, { lengthM: 0.3, plucksHz: p.map((x) => (x * K) / 30.3), tries: 3 });
    expect(ids(plucks([100, 101, 102]))).toEqual([]);
    const r = analyseSonometer(plucks([100, 101, 103]));
    expect(r.mistakes[0]).toMatchObject({ id: 'pitch_unclear', reading: 1, severity: 'strong' });
    expect(r.mistakes[0]!.value).toBeCloseTo(2.97, 2);
  });

  it('leaves out a reading with one clear pluck', () => {
    const r = analyseSonometer(swap(2, { lengthM: 0.6, plucksHz: [K / 0.6], tries: 5 }));
    expect(r.mistakes[0]).toMatchObject({ id: 'pitch_unclear', value: 1, reading: 2 });
    expect(r.used).toBe(5);
    expect(r.rows[2]!.mark).toBe('pitch_unclear');
  });

  it('counts a length measured twice as one length and keeps both rows', () => {
    const r = analyseSonometer([50, 30, 60, 40, 50].map((cm) => at(cm)));
    expect(r.rows).toHaveLength(5);
    expect(r.mistakes).toEqual([{ id: 'too_few_lengths', severity: 'strong', value: 4 }]);
  });

  it.each([2, 3])('marks a reading %s times the rest as octave_jump, and never changes it', (times) => {
    const r = analyseSonometer(swap(1, at(30, K * times)));
    expect(r.mistakes.map((m) => m.id)).toEqual(['octave_jump']);
    expect(r.mistakes[0]!.value).toBeCloseTo(times, 6);
    expect(r.rows[1]!.nHz).toBeCloseTo((K * times) / 0.3, 6);
    expect(r.nl).toBeCloseTo(K, 6);
    expect(r.used).toBe(5);
  });

  it('does not call half the frequency an overtone, which is never below the main note', () => {
    expect(ids(swap(1, at(30, K / 2)))).toEqual(['outlier_length']);
  });

  it.each([
    ['3 of 6', [1, 2, 1, 2, 1, 2], [1, 3, 5]],
    ['2 of 4', [2, 1, 1, 2], [0, 3]],
    ['4 of 6', [2, 2, 1, 2, 2, 1], [0, 1, 3, 4]],
  ])('names the overtones when %s readings are an octave high', (_, times, high) => {
    const r = analyseSonometer(times.map((x, i) => at(MIX[i]!, x * K)));
    expect(r.mistakes.filter((m) => m.id !== 'too_few_lengths').map((m) => [m.id, m.reading])).toEqual(high.map((i) => ['octave_jump', i]));
    expect(r.nl).toBeCloseTo(K, 6);
  });

  it('marks both when two of six are an octave high', () => {
    const r = analyseSonometer(MIX.map((cm, i) => at(cm, i === 1 || i === 4 ? 2 * K : K)));
    expect(r.mistakes.map((m) => [m.id, m.reading])).toEqual([['octave_jump', 1], ['octave_jump', 4]]);
    expect(r.nl).toBeCloseTo(K, 6);
  });

  it('calls a length typed 8 cm too long an outlier, not an octave', () => {
    const r = analyseSonometer(swap(1, { ...at(30), lengthM: 0.38 }));
    expect(r.mistakes).toHaveLength(1);
    expect(r.mistakes[0]).toMatchObject({ id: 'outlier_length', reading: 1, severity: 'warn' });
    expect(r.mistakes[0]!.value).toBeCloseTo((38 / 30 - 1) * 100, 4);
  });

  it('does not guess which of two readings is wrong', () => {
    expect(ids([at(50), at(30, 2 * K)])).toEqual(['too_few_lengths']);
  });

  it('does not call a 4% difference an outlier', () => {
    expect(ids(swap(1, at(30, K * 1.04)))).toEqual([]);
  });

  it('fires narrow_range under 1.6 times', () => {
    const r = analyseSonometer([45, 30, 40, 35, 42].map((cm) => at(cm)));
    expect(r.mistakes).toHaveLength(1);
    expect(r.mistakes[0]!.id).toBe('narrow_range');
    expect(r.mistakes[0]!.value).toBeCloseTo(1.5, 6);
    expect(ids([45, 25, 40, 35, 42].map((cm) => at(cm)))).toEqual([]);
  });

  it('fires tension_drift when n l falls 1% a reading', () => {
    const r = analyseSonometer(MIX.map((cm, i) => at(cm, K * (1 - 0.01 * i))));
    expect(r.mistakes.map((m) => m.id)).toEqual(['tension_drift']);
    expect(r.mistakes[0]!.value).toBeCloseTo(-5.13, 1);
  });

  it('does not call scatter a drift', () => {
    expect(ids(MIX.map((cm, i) => at(cm, K * (i % 2 ? 1.02 : 0.985))))).toEqual([]);
  });

  it('does not call a steady 2 cm error a drift, but says the line misses the origin', () => {
    const r = analyseSonometer(MIX.map((cm) => ({ ...at(cm), lengthM: (cm + 2) / 100 })));
    expect(r.mistakes).toEqual([]);
    expect(r.missesOrigin).toBe(true);
  });

  it('keeps the rule order, so the main mistake is the first that fires', () => {
    const rs = [at(50), { lengthM: 0.3, plucksHz: [K / 0.3], tries: 5 }, at(60), at(40, 2 * K), at(50), at(60)];
    expect(ids(rs)).toEqual(['pitch_unclear', 'too_few_lengths', 'octave_jump']);
  });

  it('copes with no readings, one reading, and readings with no plucks', () => {
    expect(analyseSonometer([])).toMatchObject({ rows: [], nl: null, nlSd: null, slope: null, missesOrigin: false });
    expect(ids([])).toEqual(['too_few_lengths']);
    expect(analyseSonometer([at(50)]).nl).toBeNull();
    expect(analyseSonometer([{ lengthM: 0.5, plucksHz: [], tries: 5 }]).rows).toEqual([]);
  });
});
