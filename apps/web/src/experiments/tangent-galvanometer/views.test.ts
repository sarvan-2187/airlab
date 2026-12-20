import { describe, expect, it } from 'vitest';
import { START, fields, onDial, project, turn } from './views';

describe('the model', () => {
  it('seen from straight above, puts north up and east to the right', () => {
    const top = { yaw: 0, pitch: Math.PI / 2 };
    const c = project([0, 0, 0], top);
    const north = project(onDial(0, 50), top);
    const east = project(onDial(90, 50), top);
    expect(north.x).toBeCloseTo(c.x, 6);
    expect(north.y).toBeLessThan(c.y - 40);
    expect(east.x).toBeGreaterThan(c.x + 40);
    expect(east.y).toBeCloseTo(c.y, 6);
  });
  it('seen from the side, puts up up', () => {
    const side = { yaw: 0, pitch: 0 };
    expect(project([0, 50, 0], side).y).toBeLessThan(project([0, 0, 0], side).y);
  });
  it('turns only so far', () => {
    expect(turn(START, 1e5, 1e5)).toEqual({ yaw: 1.35, pitch: 1.3 });
    expect(turn(START, -1e5, -1e5)).toEqual({ yaw: -1.35, pitch: 0.15 });
  });
  it('draws the fields so that the sum lies along the needle', () => {
    const f = fields({ ratio: 1, offDeg: 0 });
    expect(Math.atan2(f.sum.east, f.sum.north)).toBeCloseTo(Math.PI / 4, 9);
    expect(fields({ ratio: -1, offDeg: 0 }).sum.east).toBeCloseTo(-1, 9);
    // Off the meridian, the same as the physics: 40 degrees one way and 50 the other.
    const off = (ratio: number) => {
      const { sum } = fields({ ratio, offDeg: 10 });
      return (Math.atan2(sum.east, sum.north) * 180) / Math.PI;
    };
    expect(off(1)).toBeCloseTo(40, 6);
    expect(off(-1)).toBeCloseTo(-50, 6);
  });
});
