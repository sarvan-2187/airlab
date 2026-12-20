import { describe, expect, it } from 'vitest';
import { analyseTube, expectedLengths, speedAt } from '../../../src/experiments/resonance-tube';
import type { TubeMark, TubeRun, TubeSetup } from '../../../src/experiments/resonance-tube';

const SETUP: TubeSetup = { hz: 512, tempC: 30, diameterM: 0.04 };
const marks = (lengths: number[], riseDb: number | null = 12): TubeMark[] => lengths.map((lengthM) => ({ lengthM, riseDb }));
const RUN: TubeRun = { first: marks([0.157, 0.159], 15), second: marks([0.5, 0.502], 9) };
const run = (first: number[], second: number[], setup = SETUP) => analyseTube({ first: marks(first), second: marks(second) }, setup);
const ids = (r: ReturnType<typeof analyseTube>) => r.mistakes.map((m) => m.id);

/** The same random numbers every time. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

describe('analyseTube', () => {
  it('works the example: v = 2 f (second length - first length), NCERT Class XI Experiment 16', () => {
    const r = analyseTube(RUN, SETUP);
    expect(r.l1).toBeCloseTo(0.158, 9);
    expect(r.l2).toBeCloseTo(0.501, 9);
    expect(r.v).toBeCloseTo(351.23, 2);
    expect(r.expectedV).toBeCloseTo(349, 9);
    expect(r.diffPercent).toBeCloseTo(0.64, 2);
    expect(r.endM).toBeCloseTo(0.0135, 9);
    expect(r.expectedEndM).toBeCloseTo(0.012, 9);
    expect(r.rough).toBe(false);
    expect(r.mistakes).toEqual([]);
  });

  it('carries the gap between the two readings into v, and never claims better than 1 mm', () => {
    expect(analyseTube(RUN, SETUP).vErr).toBeCloseTo(1.448, 3);
    expect(run([0.158, 0.158], [0.501, 0.501]).vErr).toBeCloseTo(1.448, 3);
    expect(run([0.158], [0.501]).vErr).toBeCloseTo(1.448, 3);
    // u = 3 mm and 1 mm
    expect(run([0.155, 0.161], [0.5, 0.502]).vErr).toBeCloseTo(1024 * Math.hypot(0.003, 0.001), 6);
  });

  it('knows the speed for a temperature and where the loud points should be', () => {
    expect(speedAt(0)).toBe(331);
    expect(speedAt(30)).toBeCloseTo(349, 9);
    const [a, b, c] = expectedLengths(SETUP);
    expect(a).toBeCloseTo(0.1584, 4);
    expect(b).toBeCloseTo(0.4992, 4);
    expect(c).toBeCloseTo(0.8401, 4);
  });

  it('one_resonance: estimates v from the first length with the expected end correction', () => {
    const r = run([0.158, 0.158], []);
    expect(r.v).toBeCloseTo(348.16, 2);
    expect(r).toMatchObject({ rough: true, l2: null, endM: null, mistakes: [{ id: 'one_resonance', value: 1 }] });
  });

  it('wrong_harmonic: says which loud point was skipped', () => {
    const second = run([0.158, 0.158], [0.842, 0.842]).mistakes[0]!;
    expect(second).toMatchObject({ id: 'wrong_harmonic', skipped: 'second' });
    expect(second.value).toBeCloseTo(5.33, 2);
    const first = run([0.501, 0.501], [0.842, 0.842]).mistakes[0]!;
    expect(first).toMatchObject({ id: 'wrong_harmonic', skipped: 'first' });
    expect(first.value).toBeCloseTo(1.68, 2);
  });

  it('end_correction_odd: the first length read 3 cm too long or too short', () => {
    const long = run([0.188, 0.188], [0.501, 0.501]).mistakes[0]!;
    expect(long.id).toBe('end_correction_odd');
    expect(long.value).toBeCloseTo(-3.15, 2);
    expect(run([0.128, 0.128], [0.501, 0.501]).mistakes[0]!.value).toBeCloseTo(5.85, 2);
  });

  it('v_off: 480 Hz typed while the tone was 512 Hz', () => {
    const r = run([0.158, 0.158], [0.501, 0.501], { ...SETUP, hz: 480 });
    expect(ids(r)).toEqual(['v_off']);
    expect(r.mistakes[0]!.value).toBeCloseTo(-5.65, 2);
  });

  it('tone_not_heard: the weakest marked peak under 6 dB, ahead of every other rule', () => {
    const weak = { first: marks([0.158, 0.158], 15), second: marks([0.842, 0.842], 4) };
    expect(ids(analyseTube(weak, SETUP))).toEqual(['tone_not_heard', 'wrong_harmonic']);
    expect(analyseTube(weak, SETUP).mistakes[0]!.value).toBe(4);
    const byEar = { first: marks([0.157, 0.159], null), second: marks([0.5, 0.502], null) };
    expect(ids(analyseTube(byEar, SETUP))).toEqual([]);
  });

  it('never blames a careful student: 2 mm of scatter, all eight tones', () => {
    const rnd = seeded(7);
    const pick = (lo: number, hi: number) => lo + (hi - lo) * rnd();
    const tones = [256, 288, 320, 341.3, 384, 426.6, 480, 512];
    for (let k = 0; k < 500; k++) {
      const setup = { hz: tones[k % 8]!, tempC: pick(20, 38), diameterM: pick(0.025, 0.05) };
      const [a, b] = expectedLengths(setup);
      const twice = (l: number) => [l + pick(-0.002, 0.002), l + pick(-0.002, 0.002)];
      expect(ids(run(twice(a), twice(b), setup)), JSON.stringify(setup)).toEqual([]);
    }
  });

  it('gives no speed, and no NaN, when the lengths cannot give one', () => {
    for (const r of [run([], []), run([], [0.5]), run([0.5], [0.5]), run([0.5], [0.158])]) {
      expect(r.v).toBeNull();
      expect(r.vErr).toBeNull();
      expect(JSON.stringify(r, (_, x) => (typeof x === 'number' && !Number.isFinite(x) ? 'BAD' : x))).not.toContain('BAD');
    }
    expect(run([0.5], [0.158]).mistakes[0]).toMatchObject({ id: 'wrong_harmonic', skipped: 'first' });
    expect(run([], []).mistakes).toEqual([]);
  });
});
