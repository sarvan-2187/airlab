import { describe, expect, it } from 'vitest';
import { analyseTube, expectedLengths } from '@airlab/physics/experiments/resonance-tube';
import { DEMO_SETUP, NO_FAULTS, demoFactor, demoNoise, demoRun } from './demo';
import type { DemoFaults } from './demo';
import { BLOCK, toneDb, toneGain } from './level';
import { tracker } from './peak';
import { readSetup } from './tube';

const FS = 48000;
const HOP = 960; // 20 ms
const read = readSetup(DEMO_SETUP);
if (!read.ok) throw new Error('demo setup');
const { setup } = read;
const [l1, l2] = expectedLengths(setup);
const faults = (f: Partial<DemoFaults> = {}): DemoFaults => ({ ...NO_FAULTS, ...f });
const ids = (f: Partial<DemoFaults> = {}) => analyseTube(demoRun(faults(f)), setup).mistakes.map((m) => m.id);

/** Slides the water past a loud point and returns where the detector heard it loudest. */
function slide(from: number, to: number, f: DemoFaults) {
  let seed = 3;
  const noise = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32) * 2 - 1;
  const gain = toneGain(0.12, toneDb(Float32Array.from({ length: BLOCK }, (_, i) => 0.12 * demoFactor(from, f) * Math.sin((2 * Math.PI * setup.hz * i) / FS)), setup.hz, FS));
  const k = tracker();
  const hops = 400;
  const x = new Float32Array(BLOCK);
  let n = 0;
  let best = -Infinity;
  let at = 0;
  let last = k.add(0, -60);
  k.reset();
  for (let h = 0; h < hops; h++) {
    const l = from + ((to - from) * h) / hops;
    x.copyWithin(0, HOP);
    const a = gain * demoFactor(l, f);
    for (let i = 0; i < HOP; i++, n++) x[BLOCK - HOP + i] = a * Math.sin((2 * Math.PI * setup.hz * n) / FS) + demoNoise(f) * noise();
    if (h < 5) continue;
    last = k.add(h / 50, toneDb(x, setup.hz, FS));
    if (last.best !== null && last.best > best) [best, at] = [last.best, l];
  }
  return { at, last };
}

describe('the demo tube, through the same detector', () => {
  it('marks both loud points within 3 mm', () => {
    const first = slide(l1 - 0.04, l1 + 0.04, faults());
    expect(first.last.state).toBe('past');
    expect(Math.abs(first.at - l1)).toBeLessThan(0.004);
    const second = slide(l2 - 0.04, l2 + 0.04, faults());
    expect(second.last.state).toBe('past');
    expect(Math.abs(second.at - l2)).toBeLessThan(0.004);
  });

  it('hears no loud point when the tone is quiet and the room noisy', () => {
    expect(slide(l1 - 0.04, l1 + 0.04, faults({ quiet: true })).last.riseDb ?? 0).toBeLessThan(12);
  });
});

describe('Fill in all 4', () => {
  it('gives a clean run close to the expected speed', () => {
    const r = analyseTube(demoRun(faults()), setup);
    expect(Math.abs(r.diffPercent!)).toBeLessThan(1);
    expect(r.mistakes).toEqual([]);
  });

  it('makes the mistake each switch promises', () => {
    expect(ids({ past: true })).toEqual(['wrong_harmonic']);
    expect(ids({ misread: true })).toEqual(['end_correction_odd']);
    expect(ids({ quiet: true })).toEqual(['tone_not_heard']);
    expect(ids({ single: true })).toEqual(['one_resonance']);
    expect(ids({ tone: true })).toEqual(['v_off']);
  });

  it('a hot room makes sound faster, and that is not a mistake', () => {
    const hot = analyseTube(demoRun(faults({ hot: true })), setup);
    expect(hot.mistakes).toEqual([]);
    expect(hot.v! - analyseTube(demoRun(faults()), setup).v!).toBeGreaterThan(4);
  });
});
