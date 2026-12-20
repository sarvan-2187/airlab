import { describe, expect, it } from 'vitest';
import { DIAL_MAX, dialAngle } from './SpeedTest';

describe('speed test dial', () => {
  it('runs from −90° at 0 tok/s to +90° at the top of the dial', () => {
    expect(dialAngle(0)).toBe(-90);
    expect(dialAngle(DIAL_MAX / 2)).toBe(0);
    expect(dialAngle(DIAL_MAX)).toBe(90);
  });

  it('pins the needle at the ends instead of swinging past them', () => {
    expect(dialAngle(-3)).toBe(-90);
    expect(dialAngle(500)).toBe(90);
  });

  it('puts the 8 tok/s mark in the first quarter of the dial', () => {
    expect(dialAngle(8)).toBeCloseTo(-66, 0);
  });
});
