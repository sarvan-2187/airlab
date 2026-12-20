import { describe, expect, it } from 'vitest';
import { demoDefaults } from './demo';
import { FLAT, START, fallOf, project, turn } from './jar3d';

describe('the falling ball both views show', () => {
  it('takes equal times between equal marks once the speed is steady', () => {
    const f = fallOf(demoDefaults, 0);
    const [ab, bc] = f.times;
    expect(ab).toBeCloseTo(bc, 2);
    expect(ab).toBeCloseTo(0.075 / f.steady, 2);
    expect(f.steady).toBeCloseTo(0.01765, 4);
  });
  it('is released at the surface, 5 cm above the first mark, and reaches the bottom', () => {
    const f = fallOf(demoDefaults, 0);
    expect(f.at(0).depthCm).toBe(0);
    expect(f.at(0.05 / f.steady).depthCm).toBeCloseTo(5, 2);
    expect(f.at(f.endS).depthCm).toBeCloseTo(f.floorCm, 1);
  });
  it('takes longer over the first half when timed from the surface', () => {
    const f = fallOf({ ...demoDefaults, top: true }, 0);
    expect(f.marksCm[0]).toBe(0);
    expect(f.times[0]).toBeGreaterThan(f.times[1] * 1.2);
    expect(f.at(0.1).speed).toBeLessThan(f.steady * 0.3);
    expect(f.at(8).speed).toBeCloseTo(f.steady, 3);
  });
  it('follows the sliders and the toggles', () => {
    expect(fallOf({ ...demoDefaults, eta: demoDefaults.eta * 1.5 }, 0).steady).toBeCloseTo(0.01765 / 1.5, 4);
    expect(fallOf({ ...demoDefaults, diameterM: 0.005 }, 0).steady).toBeGreaterThan(0.027);
    expect(fallOf({ ...demoDefaults, narrow: true }, 0).jarRadiusCm).toBeCloseTo(1.25, 6);
    const bubble = { ...demoDefaults, bubble: true };
    expect(fallOf(bubble, 2).steady).toBeCloseTo(fallOf(bubble, 0).steady * 0.8, 4);
    const dim = fallOf({ ...demoDefaults, dim: true }, 0);
    const seen = Array.from({ length: 400 }, (_, i) => dim.at(3 + i * 0.01).seen);
    expect(seen.filter((x) => !x).length).toBeGreaterThan(40);
  });
});

describe('the model', () => {
  it('is the plain front view when flat', () => {
    const a = project([0, 0, 5], FLAT);
    const b = project([0, 10, -5], FLAT);
    expect(a.x).toBeCloseTo(b.x, 9);
    expect(a.y - b.y).toBeCloseTo(110, 6);
  });
  it('shows the top of the jar from above, and turns only so far', () => {
    expect(project([0, 24, 2], START).y).toBeGreaterThan(project([0, 24, -2], START).y);
    expect(turn(START, 1e5, 1e5)).toEqual({ yaw: 1, pitch: 0.9 });
    expect(turn(START, -1e5, -1e5)).toEqual({ yaw: -1, pitch: 0.05 });
  });
});
