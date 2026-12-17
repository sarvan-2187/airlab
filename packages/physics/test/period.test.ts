import { describe, expect, it } from 'vitest';
import { angles, periodFromCrossings, trimRun, zeroCrossings } from '../src/period';
import { PIVOT, periodFor, swing } from './helpers';

describe('zero crossings', () => {
  it('interpolates between frames', () => {
    // theta goes +0.3 -> -0.1 between t=0 and t=1: crosses at 0.75.
    const cross = zeroCrossings({ t: [0, 1, 2, 3], theta: [0.3, -0.1, -0.3, 0.3] });
    expect(cross[0]!).toBeCloseTo(0.75, 10);
    expect(cross[1]!).toBeCloseTo(2.5, 10);
  });

  it('ignores jitter around the rest position', () => {
    const theta = [0.5, 0.01, -0.01, 0.01, -0.01, -0.5];
    expect(zeroCrossings({ t: theta.map((_, i) => i), theta })).toHaveLength(1);
  });

  it('is empty for no samples', () => {
    expect(zeroCrossings({ t: [], theta: [] })).toEqual([]);
  });
});

describe('period', () => {
  it('recovers the period of a sampled cosine within 0.05%', () => {
    const s = swing({ releaseDeg: 5, seconds: 21 });
    const { periodS, cycles } = periodFromCrossings(zeroCrossings(angles(s, PIVOT)));
    expect(cycles).toBe(10);
    expect(periodS!).toBeCloseTo(periodFor(1, 5), 3);
    expect(Math.abs(periodS! / periodFor(1, 5) - 1)).toBeLessThan(0.0005);
  });

  it('counts whole cycles only', () => {
    expect(periodFromCrossings([0, 1, 2, 3])).toEqual({ periodS: 2, cycles: 1 });
    expect(periodFromCrossings([0, 1])).toEqual({ periodS: null, cycles: 0 });
  });

  it('measures angle from vertical with x to the right as positive', () => {
    const { theta } = angles([{ t: 0, x: PIVOT.x + 10, y: PIVOT.y + 10, found: true }], PIVOT);
    expect(theta[0]!).toBeCloseTo(Math.PI / 4, 10);
  });

  it('skips frames where the bob was not found', () => {
    const { t } = angles([{ t: 0, x: 0, y: 0, found: false }, { t: 1, x: 160, y: 200, found: true }], PIVOT);
    expect(t).toEqual([1]);
  });
});

describe('trimRun', () => {
  it('stops at 10 full swings', () => {
    const s = trimRun(swing({ releaseDeg: 5, seconds: 30 }), PIVOT);
    const { cycles } = periodFromCrossings(zeroCrossings(angles(s, PIVOT)));
    expect(cycles).toBe(10);
    expect(s[s.length - 1]!.t).toBeLessThan(10.6 * periodFor(1, 5));
  });

  it('stops at 30 s for a slow pendulum', () => {
    const s = trimRun(swing({ lengthM: 3, releaseDeg: 5, seconds: 40 }), PIVOT);
    expect(s[s.length - 1]!.t).toBeLessThanOrEqual(30);
  });

  it('is idempotent', () => {
    const once = trimRun(swing({ releaseDeg: 5 }), PIVOT);
    expect(trimRun(once, PIVOT)).toHaveLength(once.length);
  });
});
