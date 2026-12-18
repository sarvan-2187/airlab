import { describe, expect, it } from 'vitest';
import { fitSpringGraph, springMassCount } from '../src/springGraph';

const period = (m: number, k: number, ms: number) => 2 * Math.PI * Math.sqrt((m + ms / 3) / k);

describe('fitSpringGraph', () => {
  it('gets k from the slope and the spring mass from the intercept', () => {
    const r = [0.1, 0.15, 0.2, 0.25].map((m) => ({ massKg: m, periodS: period(m, 20, 0.03) }));
    const f = fitSpringGraph(r)!;
    expect(f.k).toBeCloseTo(20, 6);
    expect(f.springMassKg).toBeCloseTo(0.03, 6);
    expect(f.points).toHaveLength(4);
    expect(f.kError).toBeGreaterThan(0);
  });

  it('averages repeats at one mass and needs 3 masses', () => {
    const two = [0.1, 0.1, 0.2].map((m) => ({ massKg: m, periodS: period(m, 20, 0) }));
    expect(springMassCount(two)).toBe(2);
    expect(fitSpringGraph(two)).toBeNull();
  });

  it('refuses masses too close together', () => {
    expect(fitSpringGraph([0.1, 0.11, 0.12].map((m) => ({ massKg: m, periodS: period(m, 20, 0) })))).toBeNull();
  });

  it('widens the error when the points scatter', () => {
    const clean = fitSpringGraph([0.1, 0.2, 0.3].map((m) => ({ massKg: m, periodS: period(m, 20, 0) })))!;
    const noisy = fitSpringGraph([0.1, 0.2, 0.3].map((m, i) => ({ massKg: m, periodS: period(m, 20, 0) * (1 + [0.02, -0.02, 0.02][i]!) })))!;
    expect(noisy.kError).toBeGreaterThan(clean.kError * 3);
  });
});
