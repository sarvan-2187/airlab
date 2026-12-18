import { describe, expect, it } from 'vitest';
import { idealPeriodS, lagBehindIdealS, LOCAL_G, periodAtAngleS, smallAngleBiasPercent, smallAngleG } from '../src/twin';

describe('the ideal pendulum', () => {
  it('has a 2.0 s period at 1.0 m and 1.4 s at 0.5 m (CONTEXT.md section 7)', () => {
    expect(idealPeriodS(1)).toBeCloseTo(2.009, 3);
    expect(idealPeriodS(0.5)).toBeCloseTo(1.421, 3);
  });

  // The reference table in CONTEXT.md section 7, for true g = 9.81.
  for (const [deg, g, bias] of [[5, 9.8, 0.1], [10, 9.77, 0.4], [30, 9.48, 3.4], [45, 9.07, 7.5], [60, 8.52, 13.2]] as const) {
    it(`at ${deg}° the small-angle formula gives ${g} m/s², ${bias}% low`, () => {
      expect(smallAngleG(deg, 9.81)).toBeCloseTo(g, 1);
      expect(smallAngleBiasPercent(deg)).toBeCloseTo(bias, 0);
    });
  }

  it('swings slower at a wider release, and the period gives back the same g', () => {
    const T = periodAtAngleS(1, 45);
    expect(T).toBeGreaterThan(idealPeriodS(1));
    expect((4 * Math.PI ** 2 * 1) / T ** 2).toBeCloseTo(smallAngleG(45), 6);
    expect(periodAtAngleS(1, 0.001)).toBeCloseTo(idealPeriodS(1), 6);
  });

  it('falls behind the ideal by one period difference per swing', () => {
    const T = 2.085;
    const T0 = idealPeriodS(1, LOCAL_G);
    expect(lagBehindIdealS(10 * T, T, T0)).toBeCloseTo(10 * (T - T0), 9);
    expect(lagBehindIdealS(0, T, T0)).toBe(0);
    expect(lagBehindIdealS(10 * 1.9, 1.9, T0)).toBeLessThan(0);
  });
});
