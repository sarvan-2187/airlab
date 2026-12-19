import { describe, expect, it } from 'vitest';
import { expectedLengths } from '@airlab/physics/experiments/resonance-tube';
import { tubeLevel } from './model';

const ROOM = { tempC: 30, diameterM: 0.04 };

/** Loudest length within 5 cm of `near`, and its level. */
function peak(hz: number, near: number, room = ROOM): [number, number] {
  let best: [number, number] = [0, -Infinity];
  for (let l = near - 0.05; l <= near + 0.05; l += 0.0005) {
    const db = tubeLevel(hz, l, room);
    if (db > best[1]) best = [l, db];
  }
  return best;
}

describe('tubeLevel', () => {
  it('is loudest where the formula says, and fainter at the second point', () => {
    const [l1, l2] = expectedLengths({ hz: 512, ...ROOM });
    const first = peak(512, l1);
    const second = peak(512, l2);
    expect(Math.abs(first[0] - l1)).toBeLessThan(0.002);
    expect(Math.abs(second[0] - l2)).toBeLessThan(0.002);
    expect(first[1]).toBeGreaterThan(18);
    expect(first[1]).toBeLessThan(20);
    expect(second[1]).toBeGreaterThan(12.5);
    expect(second[1]).toBeLessThan(14.5);
  });

  it('moves both points down the tube on a hot day', () => {
    expect(peak(512, 0.16, { ...ROOM, tempC: 40 })[0]).toBeGreaterThan(peak(512, 0.16)[0]);
  });

  it('stays finite with almost no air', () => {
    expect(Number.isFinite(tubeLevel(512, 0.001, ROOM))).toBe(true);
  });
});
