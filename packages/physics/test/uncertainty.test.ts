import { describe, expect, it } from 'vitest';
import { gUncertainty, LENGTH_LEAST_COUNT_M, periodErrorS } from '../src/uncertainty';

describe('periodErrorS', () => {
  it('is 0 when every swing takes the same time', () => {
    const cross = [0, 1, 2, 3, 4, 5, 6];
    expect(periodErrorS(cross, 3)).toBe(0);
  });

  it('is the standard error of the swing periods', () => {
    // Full swings of 2.0, 2.2 and 1.8 s: sample sd 0.2 s, standard error 0.2 / √3.
    const cross = [0, 1, 2, 3, 4.2, 5, 6];
    expect(periodErrorS(cross, 3)).toBeCloseTo(0.2 / Math.sqrt(3), 9);
  });

  it('is 0 with fewer than two swings', () => {
    expect(periodErrorS([0, 1, 2], 1)).toBe(0);
  });
});

describe('gUncertainty', () => {
  it('adds the length and twice the period relative errors', () => {
    // 1 mm on 1.00 m is 0.1%; 0.002 s on 2.000 s is 0.1%, doubled to 0.2%. Total 0.3% of 9.80.
    expect(gUncertainty(9.8, 1, 2, 0.002)).toBeCloseTo(9.8 * 0.003, 9);
  });

  it('is only the length error when the period is exact', () => {
    expect(gUncertainty(9.8, 0.5, 1.4, 0)).toBeCloseTo((9.8 * LENGTH_LEAST_COUNT_M) / 0.5, 9);
  });

  it('is 0 when there is no g', () => {
    expect(gUncertainty(0, 1, 2, 0.01)).toBe(0);
  });
});
