import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { listen } from './listen';
import type { Source } from './source';

let frames: FrameRequestCallback[] = [];
beforeEach(() => {
  frames = [];
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f));
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
});
afterEach(() => vi.unstubAllGlobals());

/** A microphone that gives `level` for ever. `clock` is false when the phone never starts the sound clock. */
function open(level: number, clock: boolean) {
  const context = { currentTime: 0 };
  const analyser = { fftSize: 8192, frequencyBinCount: 4096, getFloatFrequencyData: (b: Float32Array) => b.fill(-100) };
  const source = { context, analyser, sampleRate: 48000, read: (o: Float32Array) => o.forEach((_, i) => (o[i] = i % 2 ? level : -level)), close() {} } as unknown as Source;
  const got: string[] = [];
  const h = { onRoom: () => got.push('room'), onPluck: () => got.push('pluck'), onLive: () => undefined, onTimeout: () => got.push('timeout'), onSilent: () => got.push('silent') };
  listen(source, h);
  return (seconds: number) => {
    for (let i = 0; i <= seconds * 30; i++) {
      if (clock) context.currentTime = i / 30;
      frames.splice(0).forEach((f) => f((i * 1000) / 30));
    }
    return { got, running: frames.length > 0 };
  };
}

describe('listen', () => {
  it.each([true, false])('gives up when the microphone gives only silence (sound clock running: %s)', (clock) => {
    expect(open(0, clock)(8)).toEqual({ got: ['silent'], running: false });
  });
  it('measures an ordinary room, then waits 20 seconds for a pluck', () => {
    const go = open(0.001, true);
    expect(go(10)).toEqual({ got: ['room'], running: true });
    expect(go(30)).toEqual({ got: ['room', 'timeout'], running: false });
  });
});
