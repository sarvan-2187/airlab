import { describe, expect, it } from 'vitest';
import { advance, DEMO_G, DEMO_LENGTH_M } from './demoPendulum';

/** Exact large-angle period: 2π√(L/g) / AGM(1, cos(θ₀/2)). */
function exactPeriod(theta0: number): number {
  let a = 1;
  let b = Math.cos(theta0 / 2);
  for (let i = 0; i < 10; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return (2 * Math.PI * Math.sqrt(DEMO_LENGTH_M / DEMO_G)) / a;
}

/** Times of the first n crossings of the vertical, interpolated. */
function crossings(theta0: number, damping: number, n: number): number[] {
  const dt = 0.001;
  let s = { theta: theta0, omega: 0 };
  let t = 0;
  const out: number[] = [];
  while (out.length < n) {
    const next = advance(s, dt, DEMO_LENGTH_M, DEMO_G, damping);
    if (s.theta > 0 !== next.theta > 0) out.push(t + (dt * s.theta) / (s.theta - next.theta));
    s = next;
    t += dt;
  }
  return out;
}

describe('demo pendulum physics', () => {
  it.each([8, 45])('without damping, %i° swings with the exact large-angle period', (deg) => {
    const c = crossings((deg * Math.PI) / 180, 0, 21);
    const period = (c[20]! - c[0]!) / 10;
    expect(Math.abs(period / exactPeriod((deg * Math.PI) / 180) - 1)).toBeLessThan(1e-5);
  });

  it('a wide release really is slower: 45° takes about 4% longer than 8°', () => {
    const p = (deg: number) => {
      const c = crossings((deg * Math.PI) / 180, 0, 3);
      return c[2]! - c[0]!;
    };
    expect(p(45) / p(8)).toBeCloseTo(1.039, 2);
  });

  it('damping slowly shrinks the swing', () => {
    const s = advance({ theta: Math.PI / 4, omega: 0 }, 60);
    const amplitude = Math.hypot(s.theta, s.omega / Math.sqrt(DEMO_G / DEMO_LENGTH_M));
    expect(amplitude).toBeLessThan(Math.PI / 4);
    expect(amplitude).toBeGreaterThan(0.75 * (Math.PI / 4));
  });
});
