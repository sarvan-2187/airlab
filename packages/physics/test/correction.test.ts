import { describe, expect, it } from 'vitest';
import { agm, agmSquared, gFromPeriod } from '../src/correction';

const rad = (deg: number) => (deg * Math.PI) / 180;

describe('AGM correction', () => {
  // CONTEXT.md section 7 table.
  it.each([
    [5, 0.999],
    [10, 0.996],
    [15, 0.991],
    [30, 0.966],
    [45, 0.925],
    [60, 0.868],
  ])('AGM² at %i° is %f', (deg, expected) => {
    expect(agmSquared(rad(deg))).toBeCloseTo(expected, 3);
  });

  it('is exactly 1 at 0°', () => {
    expect(agm(0)).toBe(1);
  });

  it('matches the exact period ratio at 90° (K(1/√2) series value)', () => {
    // T/T0 at 90° = 1.18034060...
    expect(1 / agm(rad(90))).toBeCloseTo(1.1803406, 6);
  });

  it('turns the small-angle g of the table back into 9.81', () => {
    for (const [deg, gSmall] of [[45, 9.07], [60, 8.52]] as const) {
      expect(gSmall / agmSquared(rad(deg))).toBeCloseTo(9.81, 1);
    }
  });

  it('g from period: 1 m at 2.006 s is about 9.81', () => {
    expect(gFromPeriod(1, 2.00607)).toBeCloseTo(9.81, 2);
  });
});
