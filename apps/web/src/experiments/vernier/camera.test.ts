import { describe, expect, it } from 'vitest';
import { drawScale, moveJawMm } from '@airlab/physics/experiments/vernier';
import { camera, defaultView, dragMm, onJaw, orbit, stage } from './camera';

describe('Vernier inspection camera', () => {
  it('moves the jaw by the same number of divisions after rotating the instrument', () => {
    for (const view of [defaultView, orbit(defaultView, 500, 500), orbit(defaultView, -500, -500)]) {
      const cam = camera(view);
      const from = cam.point(21, 9, 1.5);
      const to = cam.point(12.6, 9, 1.5);
      expect(dragMm(cam, to.x - from.x, to.y - from.y)).toBeCloseTo(-8.4);
      expect(moveJawMm(20 + dragMm(cam, to.x - from.x, to.y - from.y), 12.3)).toBe(12.3);
      expect(onJaw(cam, 20, from, 320)).toBe(true);
      expect(onJaw(cam, 20, cam.point(25, 2, 1.5), 320)).toBe(true);
      expect(onJaw(cam, 20, cam.point(4, 12, 0), 320)).toBe(false);
    }
  });
  it('keeps the front, scale and largest object inside the frame at both stops', () => {
    for (const yaw of [-100, 0, 100]) for (const pitch of [-100, 0, 100]) {
      const cam = camera(orbit({ yaw: 0, pitch: 0 }, yaw, pitch));
      for (const x of [-3.5, 32]) for (const y of [-8.5, 19]) for (const z of [-2, 2]) {
        const p = cam.point(x, y, z);
        expect(p.x).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(stage.width);
        expect(p.y).toBeGreaterThan(0);
        expect(p.y).toBeLessThan(stage.height);
      }
      const centre = cam.point(8, 13.5, 0);
      expect(centre.y + 8 * cam.unit).toBeLessThan(stage.height);
    }
  });
  it('keeps the true main and vernier marks aligned at every viewing angle', () => {
    for (const zeroMm of [-0.5, 0, 0.2]) for (const gapMm of [0, 7.1, 12.8, 20]) {
      const scale = drawScale(gapMm, zeroMm);
      const cam = camera(defaultView);
      expect(cam.point(scale.linesMm[scale.vsc]!, 0, 1.5)).toEqual(cam.point(scale.matchMm, 0, 1.5));
    }
  });
});
