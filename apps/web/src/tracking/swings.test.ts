import { describe, expect, it } from 'vitest';
import { analyseRun } from '@airlab/physics';
import { createSwingCounter } from './swings';

const T = 2.0;
const deg = Math.PI / 180;

function feed(amplitudeRad: number, seconds: number, fps = 30) {
  const counter = createSwingCounter();
  let state = counter.push(0, amplitudeRad);
  for (let i = 1; i <= seconds * fps; i++) {
    const t = i / fps;
    state = counter.push(t, amplitudeRad * Math.cos((2 * Math.PI * t) / T));
  }
  return state;
}

describe('createSwingCounter', () => {
  it('counts full swings from a release at rest', () => {
    // released at t = 0; crossings at T/4 + k T/2. After 10.3 T there are 21 crossings, so 10 full swings.
    expect(feed(10 * deg, 10.3 * T).swings).toBe(10);
  });

  it.each([5, 20, 45])('counts the same 10 swings as the result for a %i° release', (releaseDeg) => {
    const counter = createSwingCounter();
    const samples = [];
    for (let i = 0; i < 30 * 30; i++) {
      const t = i / 30;
      const theta = releaseDeg * deg * Math.cos((2 * Math.PI * t) / T);
      samples.push({ t, x: 100 * Math.sin(theta), y: 100 * Math.cos(theta), found: true });
      if (counter.push(t, theta).swings >= 10) break;
    }
    expect(analyseRun(samples, { pivot: { x: 0, y: 0 }, lengthM: 1 }).cycles).toBe(10);
  });

  it('reports the live period from interpolated crossings', () => {
    expect(feed(10 * deg, 6 * T).periodS).toBeCloseTo(T, 2);
  });

  it('does not count jitter around the vertical as swings', () => {
    const counter = createSwingCounter();
    let state = counter.push(0, 0);
    for (let i = 1; i < 300; i++) state = counter.push(i / 30, (i % 2 === 0 ? 1 : -1) * 0.3 * deg);
    expect(state.swings).toBe(0);
  });

  it('has no period before one full swing', () => {
    expect(feed(10 * deg, 0.6 * T).periodS).toBeNull();
  });
});
