import { describe, expect, it } from 'vitest';
import { MOCK_CALIBRATION, mockSamples } from '@airlab/contracts';
import { analyseRun } from '../src/index';

describe('analyseRun (stub)', () => {
  it('returns a complete RunResult', () => {
    const r = analyseRun(mockSamples(), MOCK_CALIBRATION);
    expect(r.periodS).toBeGreaterThan(0);
    expect(r.gMeasured).toBeGreaterThan(0);
    expect(Array.isArray(r.mistakes)).toBe(true);
  });
});
