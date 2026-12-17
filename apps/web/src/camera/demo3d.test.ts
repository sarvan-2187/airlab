import { describe, expect, it } from 'vitest';
import { PIVOT_3D, bobAt, makeCamera, project } from './demo3d';

describe('3D demo view', () => {
  it('hangs the bob one string length below the pivot at rest', () => {
    const b = bobAt(0, 1);
    expect(b.x).toBeCloseTo(0);
    expect(PIVOT_3D.y - b.y).toBeCloseTo(1);
  });

  it('keeps the string length at any swing angle', () => {
    for (const deg of [8, 45, -30]) {
      const b = bobAt((deg * Math.PI) / 180, 1);
      expect(Math.hypot(b.x - PIVOT_3D.x, b.y - PIVOT_3D.y, b.z - PIVOT_3D.z)).toBeCloseTo(1, 9);
    }
  });

  it('seen square on, the bob swings across the screen at a fixed depth', () => {
    const cam = makeCamera(0, 640, 480);
    const left = project(cam, bobAt(-0.5))!;
    const right = project(cam, bobAt(0.5))!;
    expect(right.x).toBeGreaterThan(left.x);
    expect(right.depth).toBeCloseTo(left.depth, 9);
  });

  it('turned 55 degrees, one end of the swing comes towards the viewer: nearer means bigger', () => {
    const cam = makeCamera(55, 640, 480);
    const a = project(cam, bobAt(0.5))!;
    const b = project(cam, bobAt(-0.5))!;
    expect(a.depth).toBeLessThan(b.depth);
    expect(a.scale).toBeGreaterThan(b.scale);
  });

  it('does not draw points behind the camera', () => {
    const cam = makeCamera(0, 640, 480);
    expect(project(cam, { x: cam.eye.x - cam.fwd.x, y: cam.eye.y - cam.fwd.y, z: cam.eye.z - cam.fwd.z })).toBeNull();
  });
});
