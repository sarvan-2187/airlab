import { describe, expect, it } from 'vitest';
import { pitch } from './pitch';

const N = 4096;
let seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
const make = (f: (t: number) => number, sr: number) => Float32Array.from({ length: N }, (_, i) => f(i / sr));

describe('pitch', () => {
  it.each([44100, 48000].flatMap((sr) => [100, 220, 440, 600].map((hz) => [hz, sr] as const)))('reads a steady %s Hz tone at %s samples a second', (hz, sr) => {
    const p = pitch(make((t) => 0.3 * Math.sin(2 * Math.PI * hz * t), sr), sr);
    expect(Math.abs(p.hz - hz)).toBeLessThan(0.05);
    expect(p.clarity).toBeGreaterThan(0.95);
  });

  it('stays within 0.5 Hz with noise 20 dB below the tone', () => {
    for (const hz of [110, 220, 440, 600]) {
      const p = pitch(make((t) => Math.sin(2 * Math.PI * hz * t) + 0.0707 * gauss(), 48000), 48000);
      expect(Math.abs(p.hz - hz)).toBeLessThan(0.5);
    }
  });

  it('hears the fundamental under a stronger overtone', () => {
    const p = pitch(make((t) => 0.3 * Math.sin(2 * Math.PI * 220 * t) + 0.5 * Math.sin(2 * Math.PI * 440 * t), 48000), 48000);
    expect(p.hz).toBeCloseTo(220, 0);
  });

  it('finds nothing in silence', () => {
    expect(pitch(new Float32Array(N), 48000)).toEqual({ hz: 0, clarity: 0 });
  });

  it('is not sure about noise', () => {
    for (let i = 0; i < 10; i++) expect(pitch(make(gauss, 48000), 48000).clarity).toBeLessThan(0.85);
  });
});
