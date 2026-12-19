import { describe, expect, it } from 'vitest';
import { analyseVernier, checkTrial, leastCountMm, reading, zeroFromClosedMm } from '../../../src/experiments/vernier';
import type { Entry, Trial } from '../../../src/experiments/vernier';

const truth = { msrMm: 12, vsc: 4, lcMm: 0.1, zeroErrorMm: 0.2 };
const correct = { ...truth, correctedMm: 12.2 };
const row = (student: Partial<Entry> = {}): Trial => ({ msrMm: 12, vsc: 4, student });
const three = [row(), row(), row()];

describe('direct vernier', () => {
  it('NCERT XI Physics Lab Manual, experiment 1, pp. 26–27, Fig. E 1.2: fifth mark, ±0.05 cm', () => {
    expect(leastCountMm(1, 10)).toBe(0.1);
    expect(zeroFromClosedMm('right', 5, 10)).toBe(0.5);
    expect(zeroFromClosedMm('left', 5, 10)).toBe(-0.5);
    expect(zeroFromClosedMm('left', 8, 10)).toBeCloseTo(-0.2);
    expect(zeroFromClosedMm('aligned', 0, 10)).toBe(0);
  });
  it('rejects invalid divisions and nonphysical least counts', () => {
    for (const n of [0, -1, 1.5, Infinity]) expect(() => leastCountMm(1, n)).toThrow();
    expect(() => leastCountMm(NaN, 10)).toThrow();
    expect(() => analyseVernier(three, 0, 0)).toThrow();
  });
  it.each([[0.2, 12.2], [-0.2, 12.6], [0, 12.4]])('subtracts signed error %s mm', (zeroErrorMm, expected) => {
    const r = reading(12, 4, 0.1, zeroErrorMm);
    expect(r.vernierMm).toBeCloseTo(0.4);
    expect(r.observedMm).toBeCloseTo(12.4);
    expect(r.correctedMm).toBeCloseTo(expected);
  });
  it('reports mean and standard error in metres with a floor of one LC', () => {
    const clean = analyseVernier(three, 0.2, 0.1);
    expect(clean.value).toBeCloseTo(0.0122, 10);
    expect(clean.error).toBeCloseTo(0.0001, 10);
    const noisy = analyseVernier([3, 4, 5].map(vsc => ({ msrMm: 12, vsc })), 0.2, 0.1);
    expect(noisy.meanMm).toBeCloseTo(12.2);
    expect(noisy.errorMm).toBeCloseTo(0.1);
    const wide = analyseVernier([11, 12, 13].map(msrMm => ({ msrMm, vsc: 0 })), 0, 0.1);
    expect(wide.errorMm).toBeCloseTo(1 / Math.sqrt(3));
  });
  it('keeps the resolution of 20 and 50 division scales', () => {
    expect(analyseVernier(three, 0, leastCountMm(1, 20)).digits).toBe(2);
    expect(analyseVernier(three, 0, leastCountMm(1, 50)).meanMm).toBeCloseTo(12.08);
  });
  it('does not claim to check a missing entry', () => {
    expect(checkTrial({}, truth).checks).toEqual({});
    expect(checkTrial({ ...correct, correctedMm: 15 }, truth).checks).toMatchObject({ msrMm: true, correctedMm: false });
    expect(checkTrial({ zeroErrorMm: 0.3 }, truth).checks.zeroErrorMm).toBe(false);
  });
  it.each([
    ['zero_error_sign', { zeroErrorMm: -0.2 }], ['zero_error_sign', { correctedMm: 12.6 }],
    ['lc_wrong', { lcMm: 0.01 }], ['msr_misread', { msrMm: 13 }],
    ['vsc_misread', { vsc: 5 }], ['no_zero_correction', { correctedMm: 12.4 }],
  ] as const)('detects %s in isolation and clears it on retry', (id, slip) => {
    const result = analyseVernier([row(slip), ...three], 0.2, 0.1);
    expect(result.mistakes.map(m => m.id)).toEqual([id]);
    expect(result.meanMm).toBeCloseTo(12.2);
    expect(analyseVernier([row(correct), ...three], 0.2, 0.1).mistakes).toEqual([]);
  });
  it('recognises the reverse operation for a negative error and avoids a false flag at zero', () => {
    expect(checkTrial({ correctedMm: 12.2 }, { ...truth, zeroErrorMm: -0.2 }).mistakes[0]?.id).toBe('zero_error_sign');
    expect(checkTrial({ correctedMm: 12.4 }, { ...truth, zeroErrorMm: 0 }).mistakes).toEqual([]);
  });
  it('requires three readings in the lab only', () => {
    for (const n of [0, 1, 2]) expect(analyseVernier(three.slice(0, n), 0, 0.1).mistakes[0]?.value).toBe(n);
    expect(analyseVernier(three, 0, 0.1).mistakes).toEqual([]);
    expect(analyseVernier([row()], 0, 0.1, 'practice').mistakes).toEqual([]);
  });
  it('orders and deduplicates rules across rows, even if the main mistake occurs last', () => {
    const r = analyseVernier([row({ vsc: 7, correctedMm: 12.4 }), row({ ...correct, msrMm: 11, vsc: 2, lcMm: 0.01, zeroErrorMm: -0.2 })], 0.2, 0.1);
    expect(r.mistakes.map(m => m.id)).toEqual(['zero_error_sign', 'lc_wrong', 'msr_misread', 'vsc_misread', 'no_zero_correction', 'too_few_trials']);
    expect(r.mistakes[0]).toEqual({ id: 'zero_error_sign', severity: 'strong', value: -0.2 });
  });
});

describe('manual entry', () => {
  it('checks calibration and complete scale divisions before accepting a row', async () => {
    const { validZero, validMarks } = await import('../../../src/experiments/vernier');
    expect(validZero(-0.3, 0.1)).toBe(true);
    expect(validZero(0.23, 0.1)).toBe(false);
    expect(validMarks(8, 9, 10, 0)).toBe(true);
    expect(validMarks(8, 10, 10, 0)).toBe(false);
    expect(validMarks(8, 2.5, 10, 0)).toBe(false);
    expect(validMarks(8.3, 2, 10, 0)).toBe(false);
    expect(validMarks(0, 1, 10, 0.2)).toBe(false);
    expect(validMarks(150, 1, 10, 0)).toBe(false);
  });
  it('checks optional sums separately from the real scale marks', () => {
    const r = analyseVernier([row({ vernierMm: 0.4, observedMm: 13.4, correctedMm: 13.2 }), ...three], 0.2, 0.1);
    expect(r.rows[0]?.checks).toEqual({ vernierMm: true, observedMm: false, correctedMm: false });
    expect(r.hasMismatch).toBe(true);
    expect(r.mistakes).toEqual([]);
  });
});
