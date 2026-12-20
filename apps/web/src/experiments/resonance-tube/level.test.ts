import { describe, expect, it } from 'vitest';
import { BLOCK, toneDb, toneGain } from './level';

const sine = (hz: number, amp: number, fs: number) => Float32Array.from({ length: BLOCK }, (_, i) => amp * Math.sin((2 * Math.PI * hz * i) / fs + 0.4));

describe('toneDb', () => {
  it.each([44100, 48000])('reads a half-scale sine as -6 dB at %i Hz', (fs) => {
    expect(toneDb(sine(512, 0.5, fs), 512, fs)).toBeCloseTo(-6.02, 1);
  });

  it('ignores a sound at another frequency', () => {
    expect(toneDb(sine(700, 0.5, 48000), 512, 48000)).toBeLessThan(-66);
  });

  it('calls silence silent', () => {
    expect(toneDb(new Float32Array(BLOCK), 512, 48000)).toBe(-Infinity);
  });
});

describe('toneGain', () => {
  it('aims for -32 dB, so a loud point cannot overload the microphone', () => {
    expect(toneGain(0.9, -14)).toBeCloseTo(0.113, 3);
    expect(toneGain(0.05, -50)).toBeCloseTo(0.397, 3);
  });

  it('stays between 0.005 and 1', () => {
    expect(toneGain(0.05, -90)).toBe(1);
    expect(toneGain(0.05, -Infinity)).toBe(1);
    expect(toneGain(0.05, 0)).toBe(0.005);
  });
});
