// Orthographic inspection camera. X follows the beam, Y points down the jaws,
// and positive Z is towards the viewer at the square-on setting.
export const stage = { width: 420, height: 324 };
export const defaultView = { yaw: -30, pitch: 24 };
export type View = typeof defaultView;
export type Point = { x: number; y: number };
export type Camera = ReturnType<typeof camera>;
export type Shape = 'sphere' | 'cylinder';

export function orbit(start: View, yaw: number, pitch: number): View {
  return {
    yaw: Math.max(-58, Math.min(58, start.yaw + yaw)),
    pitch: Math.max(-32, Math.min(38, start.pitch + pitch)),
  };
}

export function camera(view: View) {
  const yaw = view.yaw * Math.PI / 180;
  const pitch = view.pitch * Math.PI / 180;
  const a = Math.cos(yaw), b = Math.sin(yaw) * Math.sin(pitch);
  const d = Math.cos(pitch), e = -Math.sin(yaw), f = Math.cos(yaw) * Math.sin(pitch);
  // Fit the complete travel, including both ends of a 16 mm cylinder. The
  // camera is fixed as the jaw moves so dragging cannot change the scale.
  const left = -3.5 * a - 2.2 * Math.abs(e);
  const right = 32.5 * a + 2.2 * Math.abs(e);
  const top = -8.5 * d + Math.min(-3.5 * b, 32 * b) - 2.2 * Math.abs(f);
  const bottom = Math.max(19 * d + Math.max(-3.5 * b, 32 * b) + 2.2 * Math.abs(f),
    8 * b + 13.5 * d + 8 + 6.4 * Math.abs(f));
  const unit = Math.min((stage.width - 22) / (right - left), (stage.height - 20) / (bottom - top));
  function point(xMm: number, yMm: number, zMm: number) {
    return {
      x: stage.width / 2 + (a * xMm + e * zMm - (left + right) / 2) * unit,
      y: stage.height / 2 + (b * xMm + d * yMm + f * zMm - (top + bottom) / 2) * unit,
    };
  }
  return { a, b, d, e, f, unit, point };
}

/** Project a drag onto the beam instead of counting horizontal screen pixels. */
export function dragMm({ a, b, unit }: Camera, dx: number, dy: number) {
  return (dx * a + dy * b) / (unit * (a * a + b * b));
}

/** Pick either the blue carriage or the jaw, padded to a finger-sized target. */
export function onJaw(cam: Camera, gapMm: number, p: Point, width: number) {
  const start = cam.point(gapMm, 0, 1.5);
  const dxMm = (p.x - start.x) / (cam.a * cam.unit);
  const dyMm = ((p.y - start.y) / cam.unit - dxMm * cam.b) / cam.d;
  const padMm = 24 * stage.width / width / cam.unit;
  return (Math.abs(dxMm - 1.5) <= padMm / cam.a && dyMm >= -4 && dyMm <= 19)
    || (dxMm >= -1 && dxMm <= 11.5 && Math.abs(dyMm - 2) <= padMm / cam.d);
}
