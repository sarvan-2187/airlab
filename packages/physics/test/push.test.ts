import { describe, expect, it } from 'vitest';
import type { Sample } from '@airlab/contracts';
import { pushMarginDeg, releaseCheck } from '../src/push';

const pivot = { x: 160, y: 20 };
const R = 180;
const at = (t: number, deg: number): Sample => {
  const a = (deg * Math.PI) / 180;
  return { t, x: pivot.x + R * Math.sin(a), y: pivot.y + R * Math.cos(a), found: true };
};

/**
 * Held at heldDeg for holdS seconds, then a swing of amplitude ampDeg starting
 * with speed: a push towards the middle makes the far side wider than held.
 */
function run(heldDeg: number, ampDeg: number, holdS = 0.5, jitterDeg = 0, T = 2): Sample[] {
  const out: Sample[] = [];
  let t = 0;
  for (let i = 0; i < holdS * 30; i++, t += 1 / 30) out.push(at(t, heldDeg + (i % 2 ? jitterDeg : -jitterDeg)));
  // Phase so the swing passes through heldDeg at the release, moving towards the middle.
  const phi = Math.acos(Math.max(-1, Math.min(1, heldDeg / ampDeg)));
  for (let i = 0; i < 6 * 30; i++, t += 1 / 30) {
    const tau = i / 30;
    out.push(at(t, ampDeg * Math.cos((2 * Math.PI * tau) / T + phi) * Math.exp(-0.02 * tau)));
  }
  return out;
}

describe('releaseCheck', () => {
  it('calls a clean release from rest clean', () => {
    const c = releaseCheck(run(15, 15), pivot)!;
    expect(c.heldDeg).toBeCloseTo(15, 1);
    expect(c.firstSwingDeg).toBeLessThanOrEqual(15.01);
    expect(c.pushed).toBe(false);
  });

  it('calls a push towards the middle a push: the far side goes wider than held', () => {
    const c = releaseCheck(run(15, 24), pivot)!;
    expect(c.firstSwingDeg).toBeGreaterThan(20);
    expect(c.pushed).toBe(true);
  });

  it('calls a throw outwards a push: the same side goes wider before coming back', () => {
    const s: Sample[] = [];
    let t = 0;
    for (let i = 0; i < 15; i++, t += 1 / 30) s.push(at(t, 12));
    // Thrown outwards to 22°, then swinging back.
    for (let i = 0; i < 120; i++, t += 1 / 30) s.push(at(t, 22 * Math.cos((2 * Math.PI * (i / 30 - 0.25)) / 2)));
    expect(releaseCheck(s, pivot)!.pushed).toBe(true);
  });

  it('allows the hand to shake a little while holding', () => {
    expect(releaseCheck(run(15, 15, 0.5, 0.6), pivot)!.pushed).toBe(false);
  });

  it('does not call a small overshoot a push: margin is 3° or 10%', () => {
    expect(pushMarginDeg(10)).toBe(3);
    expect(pushMarginDeg(45)).toBeCloseTo(4.5);
    expect(releaseCheck(run(15, 17.5), pivot)!.pushed).toBe(false);
  });

  it('gives nothing to judge when the bob was already swinging at Start', () => {
    // Start pressed as the bob passes the middle, at full speed.
    const s: Sample[] = Array.from({ length: 150 }, (_, i) => at(i / 30, 15 * Math.sin((2 * Math.PI * (i / 30)) / 2)));
    expect(releaseCheck(s, pivot)).toBeNull();
  });

  it('gives nothing to judge for a tiny held angle or a shaking hand', () => {
    expect(releaseCheck(run(2, 2), pivot)).toBeNull();
    expect(releaseCheck(run(15, 15, 0.5, 1.5), pivot)).toBeNull();
  });

  it('skips frames where the bob was not found', () => {
    const s = run(15, 24).map((x, i) => (i % 7 === 3 ? { ...x, found: false } : x));
    expect(releaseCheck(s, pivot)!.pushed).toBe(true);
  });
});
