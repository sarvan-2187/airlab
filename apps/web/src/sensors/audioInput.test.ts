import { describe, expect, it } from 'vitest';
import { MIC_CONSTRAINTS, levelDb } from './audioInput';

describe('MIC_CONSTRAINTS', () => {
  it('switches off every voice filter', () => {
    expect(MIC_CONSTRAINTS.audio).toMatchObject({ echoCancellation: false, noiseSuppression: false, autoGainControl: false });
    expect(MIC_CONSTRAINTS.video).toBe(false);
  });
});

describe('levelDb', () => {
  it('gives -3 dB for a full-scale sine', () => {
    const s = Array.from({ length: 4800 }, (_, i) => Math.sin((2 * Math.PI * 440 * i) / 48000));
    expect(levelDb(s)).toBeCloseTo(-3.01, 1);
  });
  it('gives 0 dB for a full-scale square and -Infinity for silence', () => {
    expect(levelDb([1, -1, 1, -1])).toBeCloseTo(0, 9);
    expect(levelDb([0, 0, 0])).toBe(-Infinity);
    expect(levelDb([])).toBe(-Infinity);
  });
});
