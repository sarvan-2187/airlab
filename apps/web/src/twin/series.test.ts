import { describe, expect, it } from 'vitest';
import type { Sample } from '@airlab/contracts';
import { idealPeriodS } from '@airlab/physics';
import { finalLag, idealAngle, lagAt, realAngle, twinSeries } from './series';

const pivot = { x: 160, y: 20 };
/** A swing at period T with a 45° first peak, as frames from a 30 fps camera. */
function swing(T: number, seconds = 21): Sample[] {
  const out: Sample[] = [];
  for (let i = 0; i <= seconds * 30; i++) {
    const t = 3 + i / 30; // media time does not start at zero
    const a = (45 * Math.PI) / 180 * Math.cos((2 * Math.PI * (t - 3)) / T);
    out.push({ t, x: pivot.x + 180 * Math.sin(a), y: pivot.y + 180 * Math.cos(a), found: i % 50 !== 7 });
  }
  return out;
}

describe('twinSeries', () => {
  const T = 2.085;
  const s = twinSeries(swing(T), pivot, 1, T, 10)!;

  it('starts the twin at the first peak, at the same angle', () => {
    expect(s.peak.t).toBeCloseTo(0, 5);
    expect(s.peak.a).toBeCloseTo(45, 3);
    expect(idealAngle(s, s.peak.t)).toBeCloseTo(s.peak.a, 6);
    expect(s.idealS).toBeCloseTo(idealPeriodS(1), 9);
  });

  it('reads the measured angle between samples', () => {
    expect(realAngle(s, 0.5)).toBeCloseTo(45 * Math.cos((2 * Math.PI * 0.5) / T), 0);
    expect(realAngle(s, -1)).toBeCloseTo(s.pts[0]!.a, 9);
    expect(realAngle(s, 999)).toBeCloseTo(s.pts[s.pts.length - 1]!.a, 9);
  });

  it('falls behind by 10 × (T − T₀) after 10 swings, and not at all at the start', () => {
    expect(finalLag(s)).toBeCloseTo(10 * (T - idealPeriodS(1)), 9);
    expect(lagAt(s, 0)).toBe(0);
    expect(lagAt(s, 10 * T)).toBeCloseTo(finalLag(s), 6);
  });

  it('is ahead when the run is faster than the ideal pendulum', () => {
    expect(finalLag(twinSeries(swing(1.9), pivot, 1, 1.9, 10)!)).toBeLessThan(0);
  });

  it('gives nothing without a period or a full swing', () => {
    expect(twinSeries(swing(T), pivot, 1, 0, 10)).toBeNull();
    expect(twinSeries(swing(T), pivot, 1, T, 0)).toBeNull();
    expect(twinSeries([], pivot, 1, T, 10)).toBeNull();
  });
});
