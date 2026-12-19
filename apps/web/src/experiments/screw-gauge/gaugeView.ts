import type { SpindlePosition } from '@airlab/physics/experiments/screw-gauge';

export type View = { yaw: number; tilt: number };
export type Point = { x: number; y: number };
export const initialView: View = { yaw: -26, tilt: 23 };
export const panel = { width: 420, height: 268 };

const clamp = (angle: number, limit: number) => Math.max(-limit, Math.min(limit, angle));
export function turn(view: View, dx: number, dy: number): View {
  return { yaw: clamp(view.yaw - dx, 50), tilt: clamp(view.tilt + dy, 35) };
}

// Orthographic projection. X is the spindle axis, positive Y points down,
// and Z comes out of the face. The sleeve stays fixed during a drag.
export function projection({ yaw, tilt }: View) {
  const a = yaw * Math.PI / 180, b = tilt * Math.PI / 180;
  const xx = Math.cos(a), xz = -Math.sin(a);
  const yx = Math.sin(a) * Math.sin(b), yy = Math.cos(b), yz = xx * Math.sin(b);
  const depthY = -Math.sin(b), depthZ = xx * yy;
  // Bound the frame, wire, thimble and ratchet at both stops.
  const bounds = [[-4, -2, 14, 15, 2], [2, -7, 6, 8, 3.5], [10, -3.4, 30, 3.4, 3.4], [27, -1.8, 33, 1.8, 1.8]] as const;
  const left = Math.min(...bounds.map(([x,,,,r]) => x * xx - Math.abs(xz) * r));
  const right = Math.max(...bounds.map(([,,x,,r]) => x * xx + Math.abs(xz) * r));
  const top = Math.min(...bounds.map(([x,y,u,,r]) => Math.min(x * yx, u * yx) + y * yy - Math.abs(yz) * r));
  const base = Math.max(...bounds.map(([x,,u,y,r]) => Math.max(x * yx, u * yx) + y * yy + Math.abs(yz) * r));
  const unit = Math.min((panel.width - 16) / (right - left), (panel.height - 18) / (base - top));
  function at(x: number, y: number, z: number): Point {
    return {
      x: panel.width / 2 + unit * (xx * x + xz * z - (left + right) / 2),
      y: panel.height / 2 + unit * (yx * x + yy * y + yz * z - (top + base) / 2),
    };
  }
  const facing = Math.atan2(depthY, depthZ);
  function rim(x: number, radius: number, angle: number) {
    return at(x, radius * Math.sin(angle), radius * Math.cos(angle));
  }
  return { unit, at, rim, facing, xx, yx, yy };
}

// One model unit is used consistently for specimen width, spindle travel
// and sleeve marks. All measurements displayed come from the physics package.
export const unitsPerMm = 2.3;
export const stud = 3;
export const origin = 14.8;
export const edge = (position: SpindlePosition) => origin + position.gapMm * unitsPerMm;
export const lineAngle = (position: SpindlePosition, mark: number) =>
  (position.csrDiv - mark) * 2 * Math.PI / position.divisions;

/** Pad the projected thimble and ratchet to at least a finger's width. */
export function onThimble(view: View, position: SpindlePosition, p: Point, width: number) {
  const { at, unit } = projection(view);
  const a = at(edge(position), 0, 0);
  const b = at(edge(position) + 12, 0, 0);
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy) <= Math.max(3.5 * unit, 24 * panel.width / width);
}
