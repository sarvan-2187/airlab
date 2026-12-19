import { describe, expect, it } from 'vitest';
import { analyseSonometer } from '@airlab/physics/experiments/sonometer';
import { DEMO_K, demoPluck, demoReadings } from './demo';
import type { DemoFaults } from './demo';

const none: DemoFaults = { touched: false, misread: false, slipping: false, noisy: false };
let seed = 3;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const run = (f: Partial<DemoFaults>) => analyseSonometer(demoReadings({ ...none, ...f }, 48000, rnd));

describe('demo, through the real detector and analysis', () => {
  it('gives back the value it was set to', () => {
    const r = run({});
    expect(Math.abs(r.nl! / DEMO_K - 1)).toBeLessThan(0.005);
    expect(r.mistakes).toEqual([]);
    expect(r.rows).toHaveLength(6);
  });
  it.each([
    ['touched', 'octave_jump'],
    ['misread', 'outlier_length'],
    ['slipping', 'tension_drift'],
    ['noisy', 'pitch_unclear'],
  ] as const)('%s causes %s', (fault, rule) => {
    expect(run({ [fault]: true }).mistakes[0]?.id).toBe(rule);
  });
  it('spoils only the second reading of a filled-in set with a one-off mistake', () => {
    const r = run({ touched: true, misread: true });
    expect(r.rows.map((x) => Math.round(x.lengthM * 100))).toEqual([50, 38, 60, 40, 25, 45]);
    expect(r.used).toBe(5);
  });
  it('writes down the wrong length but sounds the right one', () => {
    const p = demoPluck(50, 0, { ...none, misread: true });
    expect(p.typedCm).toBe(58);
    expect(Math.abs(p.hz / (DEMO_K / 0.5) - 1)).toBeLessThan(0.006);
  });
  it('scatters as a careful student would, not perfectly', () => {
    const r = run({});
    expect(r.nlSd! / r.nl!).toBeGreaterThan(0.002);
    expect(r.nlSd! / r.nl!).toBeLessThan(0.008);
  });
});
