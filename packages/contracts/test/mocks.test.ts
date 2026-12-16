import { describe, expect, it } from 'vitest';
import { MOCK_CALIBRATION, mockRunResult, mockSamples } from '../src/index';

describe('mockSamples', () => {
  const samples = mockSamples();

  it('covers 10 swings at 30 fps', () => {
    expect(samples.length).toBeGreaterThanOrEqual(620);
    expect(samples.length).toBeLessThanOrEqual(640);
    expect(samples[1]!.t - samples[0]!.t).toBeCloseTo(1 / 30, 6);
  });

  it('stays inside the 320x240 analysis frame', () => {
    for (const s of samples) {
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.x).toBeLessThan(320);
      expect(s.y).toBeGreaterThanOrEqual(0);
      expect(s.y).toBeLessThan(240);
    }
  });

  it('starts near 45 degrees from vertical', () => {
    const s = samples[0]!;
    const { pivot } = MOCK_CALIBRATION;
    const deg = (Math.atan2(s.x - pivot.x, s.y - pivot.y) * 180) / Math.PI;
    expect(deg).toBeGreaterThan(44);
    expect(deg).toBeLessThan(46);
  });
});

describe('mockRunResult', () => {
  it('is a wide release with g corrected to about 9.78', () => {
    const r = mockRunResult();
    expect(r.mistakes[0]?.id).toBe('wide_release');
    expect(r.gCorrected).toBeCloseTo(r.gMeasured / r.agmSquared, 1);
  });
});
