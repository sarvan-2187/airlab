import { describe, expect, it } from 'vitest';
import { NO_FAULTS, airOf, demoTarget } from './demo';
import { START, project, swingAt, turn } from './tube3d';

const at = (step: 0 | 2, f = NO_FAULTS) => airOf(demoTarget(step, f) * 100, f);

describe('the air column both views show', () => {
  it('is still at the water and widest just above the mouth at a loud point', () => {
    for (const step of [0, 2] as const) {
      const air = at(step);
      expect(swingAt(air.cm, air)).toBeCloseTo(0, 9);
      expect(Math.abs(swingAt(-air.endCm, air))).toBeCloseTo(1, 6);
    }
  });
  it('has one still place at the first loud point and two at the second', () => {
    const still = (air: ReturnType<typeof at>) => {
      const s = Array.from({ length: 200 }, (_, i) => swingAt(-air.endCm + ((air.cm - 0.2 + air.endCm) * i) / 199, air));
      return 1 + s.filter((v, i) => i > 0 && v * s[i - 1]! < 0).length;
    };
    expect(still(at(0))).toBe(1);
    expect(still(at(2))).toBe(2);
  });
  it('lights the place and swings wide only there', () => {
    expect([at(0).lit, at(2).lit]).toEqual([1, 2]);
    const between = airOf(32, NO_FAULTS);
    expect(between.lit).toBeNull();
    expect(between.swing).toBeLessThan(at(0).swing / 2);
    expect(at(0, { ...NO_FAULTS, quiet: true }).swing).toBeLessThan(at(0).swing / 2);
  });
  it('lights the third place when the second was passed', () => {
    const past = { ...NO_FAULTS, past: true };
    expect(airOf(demoTarget(2, past) * 100, past).lit).toBe(3);
  });
});

describe('the model', () => {
  it('lowers the water when the air column grows, and turns only so far', () => {
    expect(project([0, -60, 0], START).y).toBeGreaterThan(project([0, -20, 0], START).y);
    expect(project([0, 0, 5], START).y).toBeGreaterThan(project([0, 0, -5], START).y);
    expect(turn(START, 1e5, 1e5)).toEqual({ yaw: 1, pitch: 0.7 });
    expect(turn(START, -1e5, -1e5)).toEqual({ yaw: -1, pitch: 0.05 });
  });
});
