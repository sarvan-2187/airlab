import { describe, expect, it } from 'vitest';
import { screwPosition } from '@airlab/physics/experiments/screw-gauge';
import { edge, initialView, lineAngle, onThimble, origin, panel, projection, turn, unitsPerMm } from './gaugeView';

describe('Screw gauge graduation and camera', () => {
  it('keeps the active mark at the sleeve datum and carries once per turn', () => {
    for (let i = 0; i <= 250; i++) {
      const s = screwPosition('empty', i);
      expect(lineAngle(s, s.csrDiv)).toBe(0);
      expect(edge(s) - origin).toBeCloseTo(i * 0.01 * unitsPerMm);
      expect(lineAngle(s, s.csrDiv - 1)).toBeCloseTo(Math.PI / 25);
    }
  });
  it('keeps the ratchet visible and touchable after rotation', () => {
    for (const yaw of [-100, 0, 100]) for (const tilt of [-100, 0, 100]) {
      const v = turn(initialView, yaw, tilt);
      const cam = projection(v);
      for (const steps of [0, 82, 250]) {
        const s = screwPosition('empty', steps);
        const p = cam.at(edge(s) + 12, 0, 0);
        expect(p.x).toBeLessThan(panel.width);
        expect(p.y).toBeGreaterThan(0);
        expect(p.y).toBeLessThan(panel.height);
        expect(onThimble(v, s, p, 320)).toBe(true);
        expect(onThimble(v, s, cam.at(3, 9, 0), 320)).toBe(false);
      }
    }
  });
});
