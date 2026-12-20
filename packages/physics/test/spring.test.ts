import { describe, expect, it } from 'vitest';
import type { Sample } from '@airlab/contracts';
import { analyseSpring, crossings, springRules } from '../src/spring';

const PIVOT = { x: 160, y: 20 };

/** A mass bobbing on a spring, filmed at 30 fps: rest 150 px below the top, light damping. */
function springSamples(o: { periodS: number; seconds?: number; ampPx?: number; swayPx?: number; lostEvery?: number; jitterPx?: number }): Sample[] {
  const { periodS, seconds = 12, ampPx = 30, swayPx = 0, lostEvery = 0, jitterPx = 0 } = o;
  const out: Sample[] = [];
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
  for (let i = 0; i * (1 / 30) <= seconds; i++) {
    const t = i / 30;
    const w = (2 * Math.PI) / periodS;
    const decay = Math.exp(-0.03 * t);
    const y = PIVOT.y + 150 + ampPx * decay * Math.cos(w * t) + jitterPx * rand();
    const x = PIVOT.x + swayPx * Math.sin(0.7 * w * t) + jitterPx * rand();
    out.push({ t, x, y, found: !(lostEvery && i % lostEvery === 0) });
  }
  return out;
}

describe('crossings', () => {
  it('interpolates between frames', () => {
    expect(crossings([0, 1, 2, 3], [5, -5, -5, 5])).toEqual([0.5, 2.5]);
  });
  it('ignores jitter below the gate', () => {
    expect(crossings([0, 1, 2, 3, 4], [10, 0.5, -0.5, 0.5, 10])).toEqual([]);
  });
});

describe('analyseSpring', () => {
  it('finds T and k for a clean run, with the spring mass share', () => {
    // m = 0.2 kg, mₛ = 0.03 kg, k = 20 N/m: T = 2π√(0.21/20) = 0.6438 s
    const T = 2 * Math.PI * Math.sqrt((0.2 + 0.03 / 3) / 20);
    const r = analyseSpring(springSamples({ periodS: T }), { pivot: PIVOT, massKg: 0.2, springMassKg: 0.03 });
    expect(r.periodS).toBeCloseTo(T, 3);
    expect(r.k).toBeCloseTo(20, 1);
    expect(r.kNoSpringMass).toBeLessThan(r.k);
    expect(r.kError).toBeGreaterThan(0);
    expect(r.kError).toBeLessThan(0.5);
    expect(r.cycles).toBeGreaterThanOrEqual(10);
    expect(r.amplitudePx).toBeGreaterThan(20);
    expect(r.mistakes).toEqual([]);
  });

  it('copes with tracking jitter', () => {
    const r = analyseSpring(springSamples({ periodS: 0.8, jitterPx: 1.5 }), { pivot: PIVOT, massKg: 0.25, springMassKg: 0 });
    expect(r.periodS).toBeCloseTo(0.8, 2);
    expect(r.k).toBeCloseTo((4 * Math.PI ** 2 * 0.25) / 0.64, 0);
  });

  it('flags a mass that swings sideways', () => {
    const r = analyseSpring(springSamples({ periodS: 0.8, swayPx: 25 }), { pivot: PIVOT, massKg: 0.25, springMassKg: 0 });
    expect(r.mistakes[0]?.id).toBe('sideways');
    expect(r.mistakes[0]?.severity).toBe('strong');
  });

  it('flags too few cycles and a bob that is lost', () => {
    const few = analyseSpring(springSamples({ periodS: 0.8, seconds: 2.5 }), { pivot: PIVOT, massKg: 0.2, springMassKg: 0 });
    expect(few.mistakes[0]?.id).toBe('too_few');
    const lost = analyseSpring(springSamples({ periodS: 0.8, lostEvery: 4 }), { pivot: PIVOT, massKg: 0.2, springMassKg: 0 });
    expect(lost.mistakes[0]?.id).toBe('bob_lost');
  });

  it('flags a period too short for 30 fps', () => {
    const r = analyseSpring(springSamples({ periodS: 0.3 }), { pivot: PIVOT, massKg: 0.05, springMassKg: 0 });
    expect(r.mistakes.map((m) => m.id)).toContain('too_fast');
  });

  it('returns zeros, not NaN, when nothing was tracked', () => {
    const r = analyseSpring([], { pivot: PIVOT, massKg: 0.2, springMassKg: 0 });
    expect(r.k).toBe(0);
    expect(r.cycles).toBe(0);
    expect(Number.isNaN(r.amplitudePx)).toBe(false);
    expect(r.mistakes.map((m) => m.id)).toEqual(['bob_lost', 'too_few']);
  });

  it('keeps rule order', () => {
    const ids = springRules({ periodS: 0.2, cycles: 2, massKg: 0.1, springMassKg: 0, k: 1, kError: 0, kNoSpringMass: 1, amplitudePx: 1, swayRatio: 0.9, lostFraction: 0.5 }).map((m) => m.id);
    expect(ids).toEqual(['bob_lost', 'too_few', 'too_fast', 'sideways']);
  });
});

it('coaches a swaying spring, then logs three clean k readings', async () => {
  const { judgeTrial, springCoachTrial, coachStats } = await import('../src');
  let session: import('../src').CoachSession = { mode: 'spring', trials: [], readings: [] };
  const actions = [35,0,0,0].map(swayPx => {
    const r = analyseSpring(springSamples({ periodS: 0.8, swayPx }), { pivot: PIVOT, massKg: 0.2, springMassKg: 0 });
    const next = judgeTrial(session, springCoachTrial(r));
    session = next.session;
    return next.steps[next.steps.length - 1]!.default;
  });
  expect(actions).toEqual(['ask_redo','ask_reading','ask_reading','start_viva']);
  expect(coachStats(session).mean).toBeCloseTo(12.34, 1);
});
