import { describe, expect, it } from 'vitest';
import { levelDb } from '../../sensors/audioInput';
import { pitch } from '../../sensors/pitch';
import { BLOCK, createPluckCatcher } from './pluck';
import type { PluckEvent } from './pluck';
import { pluckSound } from './synth';

const SR = 48000;
let seed = 5;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());

/** A recording with room noise, and sounds added at given seconds. */
function tape(seconds: number, noise: number, sounds: Array<[number, Float32Array]>): Float32Array {
  const out = Float32Array.from({ length: seconds * SR }, () => noise * gauss());
  for (const [at, s] of sounds) {
    const from = Math.round(at * SR);
    // A finger stops the wire for 60 ms before it is plucked again.
    for (let i = from - 2880; i < from; i++) out[i] = noise * gauss();
    for (let i = 0; i < s.length && from + i < out.length; i++) out[from + i] = noise * gauss() + s[i]!;
  }
  return out;
}

/** Plays a tape through the same steps the microphone takes, about 30 blocks a second. */
function listen(x: Float32Array, roomDb: number): PluckEvent[] {
  const catcher = createPluckCatcher(roomDb);
  const out: PluckEvent[] = [];
  for (let end = BLOCK; end <= x.length; end += 1600) {
    const block = x.subarray(end - BLOCK, end);
    const e = catcher.push(end / SR, levelDb(block.subarray(-1024)), pitch(block, SR));
    if (e) out.push(e);
  }
  return out;
}
const kinds = (e: PluckEvent[]) => e.map((x) => x.kind);

describe('pluckSound', () => {
  it.each([110, 221.2, 442.4])('sounds at %s Hz', (hz) => {
    const s = pluckSound(hz, SR, 1.5, rnd);
    expect(Math.abs(pitch(s.subarray(12000, 12000 + BLOCK), SR).hz - hz)).toBeLessThan(0.5);
    expect(Math.max(...s.map(Math.abs))).toBeLessThanOrEqual(1);
  });
});

describe('createPluckCatcher', () => {
  it('hears one pluck and its note', () => {
    const e = listen(tape(3, 0.001, [[0.8, pluckSound(221.2, SR, 1.5, rnd)]]), -60);
    expect(kinds(e)).toEqual(['start', 'clear']);
    expect(Math.abs((e[1] as { hz: number }).hz - 221.2)).toBeLessThan(0.5);
  });

  it('hears a second pluck while the first still rings', () => {
    const p = () => pluckSound(184.3, SR, 1.5, rnd);
    const e = listen(tape(3.5, 0.001, [[0.5, p()], [1.2, p()]]), -60);
    expect(kinds(e).filter((k) => k === 'start')).toHaveLength(2);
    expect(kinds(e).at(-1)).toBe('clear');
  });

  it('does not count a knock', () => {
    const knock = Float32Array.from({ length: 1440 }, () => 0.5 * gauss());
    expect(kinds(listen(tape(2.5, 0.001, [[0.8, knock]]), -60))).toEqual(['start', 'unclear']);
  });

  it('does not count a voice, whose note wanders', () => {
    let phase = 0;
    const vowel = Float32Array.from({ length: 0.8 * SR }, (_, i) => {
      phase += (2 * Math.PI * (140 + 25 * Math.sin((2 * Math.PI * 3 * i) / SR))) / SR;
      return 0.3 * (Math.sin(phase) + 0.5 * Math.sin(2 * phase) + 0.3 * Math.sin(3 * phase));
    });
    expect(kinds(listen(tape(2.5, 0.001, [[0.8, vowel]]), -60))).not.toContain('clear');
  });

  it('reads a short, tight wire above 1300 Hz', () => {
    const wire = Float32Array.from({ length: 1.5 * SR }, (_, i) => 0.4 * Math.exp((-2 * i) / SR) * (Math.sin((2 * Math.PI * 1500 * i) / SR) + 0.3 * Math.sin((2 * Math.PI * 4500 * i) / SR)));
    const e = listen(tape(3, 0.001, [[0.8, wire]]), -60);
    expect(Math.abs((e[1] as { hz: number }).hz / 1500 - 1)).toBeLessThan(0.005);
  });

  it('hears nothing in an ordinary room', () => {
    expect(listen(tape(3, 0.003, []), levelDb(Float32Array.from({ length: 4096 }, () => 0.003 * gauss())))).toEqual([]);
  });

  it('never turns a noisy pluck into an overtone', () => {
    for (let i = 0; i < 5; i++) {
      for (const e of listen(tape(2.5, 0.06, [[0.8, pluckSound(221.2, SR, 1.5, rnd)]]), -24)) {
        if (e.kind === 'clear') expect(Math.abs(e.hz / 221.2 - 1)).toBeLessThan(0.02);
      }
    }
  });
});
