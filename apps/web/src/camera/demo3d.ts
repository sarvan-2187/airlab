// The 3D view of the demo pendulum. It draws the same simulated swing that the
// tracker measures in the flat view, seen from a virtual camera the student can
// turn, so the bob swings towards and away from the screen. Drawing only: the
// numbers always come from the flat view.

import { DEMO_LENGTH_M } from './demoPendulum';

export type Vec3 = { x: number; y: number; z: number };

/** The room, in metres; y is up, the swing is in the x-y plane. */
export const PIVOT_3D: Vec3 = { x: 0, y: 1.6, z: 0 };
const BOB_RADIUS_M = 0.05;
const BAR_HALF_M = 0.45;
const FLOOR_Y_M = 0.25;
const TARGET: Vec3 = { x: 0, y: 1.15, z: 0 };
const CAMERA_DISTANCE_M = 2.1;
const PITCH_RAD = (10 * Math.PI) / 180;
/** The default look: turned 55 degrees off square, so the swing runs into the screen. */
export const DEFAULT_YAW_DEG = 55;
export const MAX_YAW_DEG = 85;

export type Camera = { eye: Vec3; right: Vec3; up: Vec3; fwd: Vec3; focalPx: number; cx: number; cy: number };

const sub = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;

/** A camera on a circle round the pendulum, `yawDeg` off square-on, looking slightly down. */
export function makeCamera(yawDeg: number, widthPx: number, heightPx: number, centreYFrac = 0.5): Camera {
  const yaw = (yawDeg * Math.PI) / 180;
  const fwd: Vec3 = {
    x: -Math.sin(yaw) * Math.cos(PITCH_RAD),
    y: -Math.sin(PITCH_RAD),
    z: -Math.cos(yaw) * Math.cos(PITCH_RAD),
  };
  const eye: Vec3 = { x: TARGET.x - fwd.x * CAMERA_DISTANCE_M, y: TARGET.y - fwd.y * CAMERA_DISTANCE_M, z: TARGET.z - fwd.z * CAMERA_DISTANCE_M };
  const right: Vec3 = { x: Math.cos(yaw), y: 0, z: -Math.sin(yaw) };
  // up = right x fwd
  const up: Vec3 = {
    x: right.y * fwd.z - right.z * fwd.y,
    y: right.z * fwd.x - right.x * fwd.z,
    z: right.x * fwd.y - right.y * fwd.x,
  };
  return { eye, right, up, fwd, focalPx: Math.min(heightPx * 1.1, widthPx * 1.25), cx: widthPx / 2, cy: heightPx * centreYFrac };
}

/** Screen position, scale (pixels per metre at that depth) and depth of a point; null behind the camera. */
export function project(cam: Camera, p: Vec3): { x: number; y: number; scale: number; depth: number } | null {
  const d = sub(p, cam.eye);
  const depth = dot(d, cam.fwd);
  if (depth < 0.05) return null;
  const scale = cam.focalPx / depth;
  return { x: cam.cx + dot(d, cam.right) * scale, y: cam.cy - dot(d, cam.up) * scale, scale, depth };
}

/** The bob centre for swing angle theta (radians), hanging from PIVOT_3D. */
export function bobAt(theta: number, lengthM = DEMO_LENGTH_M): Vec3 {
  return { x: PIVOT_3D.x + lengthM * Math.sin(theta), y: PIVOT_3D.y - lengthM * Math.cos(theta), z: PIVOT_3D.z };
}

function poly(ctx: CanvasRenderingContext2D, cam: Camera, pts: Vec3[], fill: string | CanvasGradient): void {
  const s = pts.map((p) => project(cam, p));
  if (s.some((q) => q === null)) return;
  ctx.beginPath();
  s.forEach((q, i) => (i === 0 ? ctx.moveTo(q!.x, q!.y) : ctx.lineTo(q!.x, q!.y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Scene colours for the dark and light themes. */
export type ScenePalette = {
  room: string;
  floor: string;
  grid: string; // r, g, b of the grid lines
  bar: [string, string, string, string]; // underside, top, front and back, ends
  string: string;
  shadow: number; // strongest shadow opacity
};

export const SCENE_DARK: ScenePalette = {
  room: '#000000',
  floor: '#0c0c0c',
  grid: '255, 255, 255',
  bar: ['#3c3c3c', '#5c5c5c', '#4a4a4a', '#404040'],
  string: '#e7e2d6',
  shadow: 0.6,
};

export const SCENE_LIGHT: ScenePalette = {
  room: '#eceff4',
  floor: '#dde1e8',
  grid: '20, 27, 45',
  bar: ['#8a919c', '#b9bfc9', '#a2a9b4', '#959ca7'],
  string: '#4a5160',
  shadow: 0.35,
};

/**
 * A glowing streak behind the bob, oldest point first: faint and thin at the tail,
 * bright at the bob. Points are in the room, so the streak turns with the view.
 */
function lightTrail(ctx: CanvasRenderingContext2D, cam: Camera, trail: Vec3[], pal: ScenePalette): void {
  const pts = trail.map((p) => project(cam, p));
  if (pts.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  if (pal === SCENE_DARK) ctx.globalCompositeOperation = 'lighter';
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    if (!a || !b) continue;
    const k = i / (pts.length - 1);
    const w = BOB_RADIUS_M * b.scale * (0.25 + 0.9 * k);
    // A wide soft pass for the glow, then a thin bright core.
    ctx.strokeStyle = `rgba(255, 122, 26, ${(0.18 * k).toFixed(3)})`;
    ctx.lineWidth = w * 2.2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 196, 140, ${(0.75 * k).toFixed(3)})`;
    ctx.lineWidth = Math.max(1, w * 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

/** The bar the string hangs from: its underside, front and ends, whichever face the camera. */
function bar(ctx: CanvasRenderingContext2D, cam: Camera, pal: ScenePalette): void {
  const [under, top, front, end] = pal.bar;
  const a: Vec3 = { x: -BAR_HALF_M, y: PIVOT_3D.y, z: -0.03 };
  const b: Vec3 = { x: BAR_HALF_M, y: PIVOT_3D.y + 0.04, z: 0.03 };
  const c = (x: number, y: number, z: number): Vec3 => ({ x, y, z });
  const mid = c(0, (a.y + b.y) / 2, 0);
  const faces: Array<{ n: Vec3; pts: Vec3[]; fill: string }> = [
    { n: c(0, -1, 0), pts: [c(a.x, a.y, a.z), c(b.x, a.y, a.z), c(b.x, a.y, b.z), c(a.x, a.y, b.z)], fill: under },
    { n: c(0, 1, 0), pts: [c(a.x, b.y, a.z), c(b.x, b.y, a.z), c(b.x, b.y, b.z), c(a.x, b.y, b.z)], fill: top },
    { n: c(0, 0, 1), pts: [c(a.x, a.y, b.z), c(b.x, a.y, b.z), c(b.x, b.y, b.z), c(a.x, b.y, b.z)], fill: front },
    { n: c(0, 0, -1), pts: [c(a.x, a.y, a.z), c(b.x, a.y, a.z), c(b.x, b.y, a.z), c(a.x, b.y, a.z)], fill: front },
    { n: c(1, 0, 0), pts: [c(b.x, a.y, a.z), c(b.x, a.y, b.z), c(b.x, b.y, b.z), c(b.x, b.y, a.z)], fill: end },
    { n: c(-1, 0, 0), pts: [c(a.x, a.y, a.z), c(a.x, a.y, b.z), c(a.x, b.y, b.z), c(a.x, b.y, a.z)], fill: end },
  ];
  for (const f of faces) if (dot(f.n, sub(cam.eye, mid)) > 0) poly(ctx, cam, f.pts, f.fill);
}

/** Floor grid lines, fading with distance, drawn in short pieces so lines near the camera clip cleanly. */
function floorGrid(ctx: CanvasRenderingContext2D, cam: Camera, rgb: string): void {
  const half = 3;
  const step = 0.5;
  const piece = 0.25;
  ctx.lineWidth = 1;
  for (let axis = 0; axis < 2; axis++) {
    for (let v = -half; v <= half + 1e-9; v += step) {
      for (let u = -half; u < half - 1e-9; u += piece) {
        const p0 = axis === 0 ? { x: v, y: FLOOR_Y_M, z: u } : { x: u, y: FLOOR_Y_M, z: v };
        const p1 = axis === 0 ? { x: v, y: FLOOR_Y_M, z: u + piece } : { x: u + piece, y: FLOOR_Y_M, z: v };
        const a = project(cam, p0);
        const b = project(cam, p1);
        if (!a || !b) continue;
        const fade = Math.max(0, Math.min(1, 1.6 / ((a.depth + b.depth) / 2) - 0.25));
        ctx.strokeStyle = `rgba(${rgb}, ${(0.1 * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }
}

/**
 * Draws one frame of the 3D view. `centreYFrac` places the pendulum's middle
 * on screen, so it sits in the clear space between the panels.
 */
/** The demo spring in the room: its length to the mass centre at rest, metres. */
export const SPRING_REST_M = 0.8;
const COIL_RADIUS_M = 0.035;
const COIL_TURNS = 14;
const HOOK_M = 0.08; // straight wire from the coil to the mass

/** The mass centre for a spring stretched `offsetM` below rest. */
export function massAt(offsetM: number): Vec3 {
  return { x: PIVOT_3D.x, y: PIVOT_3D.y - SPRING_REST_M - offsetM, z: PIVOT_3D.z };
}

/** A helix from the pivot down to the hook: front turns drawn after back turns would need sorting, so it is one line with depth-shaded width. */
function coil(ctx: CanvasRenderingContext2D, cam: Camera, mass: Vec3, pal: ScenePalette): void {
  const top = PIVOT_3D.y - 0.03;
  const bottom = mass.y + BOB_RADIUS_M + HOOK_M;
  const steps = COIL_TURNS * 24;
  const pts: Vec3[] = [{ x: PIVOT_3D.x, y: PIVOT_3D.y, z: PIVOT_3D.z }, { x: PIVOT_3D.x + COIL_RADIUS_M, y: top, z: PIVOT_3D.z }];
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const a = f * COIL_TURNS * Math.PI * 2;
    pts.push({ x: PIVOT_3D.x + COIL_RADIUS_M * Math.cos(a), y: top + (bottom - top) * f, z: PIVOT_3D.z + COIL_RADIUS_M * Math.sin(a) });
  }
  pts.push({ x: mass.x, y: bottom, z: mass.z }, { x: mass.x, y: mass.y + BOB_RADIUS_M * 0.8, z: mass.z });
  const s = pts.map((p) => project(cam, p));
  ctx.strokeStyle = pal.string;
  ctx.lineCap = 'round';
  for (let i = 1; i < s.length; i++) {
    const a = s[i - 1];
    const b = s[i];
    if (!a || !b) continue;
    ctx.lineWidth = Math.max(1.2, b.scale * 0.006);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
}

/**
 * Draws one frame of the 3D view. `centreYFrac` places the pendulum's middle
 * on screen, so it sits in the clear space between the panels. With
 * `springOffsetM` it draws the demo spring stretched that far below rest instead.
 */
export function drawScene(ctx: CanvasRenderingContext2D, widthPx: number, heightPx: number, yawDeg: number, theta: number, centreYFrac = 0.5, pal: ScenePalette = SCENE_DARK, springOffsetM?: number, trail: Vec3[] = []): void {
  const spring = springOffsetM !== undefined;
  const cam = makeCamera(yawDeg, widthPx, heightPx, centreYFrac);
  ctx.fillStyle = pal.room;
  ctx.fillRect(0, 0, widthPx, heightPx);

  // Floor: a plane a shade lighter than the room, with its grid.
  const far = 6;
  poly(ctx, cam, [{ x: -far, y: FLOOR_Y_M, z: -far }, { x: far, y: FLOOR_Y_M, z: -far }, { x: far, y: FLOOR_Y_M, z: 1.2 }, { x: -far, y: FLOOR_Y_M, z: 1.2 }], pal.floor);
  floorGrid(ctx, cam, pal.grid);

  const bob = spring ? massAt(springOffsetM) : bobAt(theta);

  // Soft shadow straight under the bob: wider and fainter the higher the bob.
  const lift = bob.y - FLOOR_Y_M;
  const rad = BOB_RADIUS_M * (1.6 + lift * 0.9);
  const centre = project(cam, { x: bob.x, y: FLOOR_Y_M, z: bob.z });
  if (centre) {
    const ring: Vec3[] = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ring.push({ x: bob.x + rad * Math.cos(a), y: FLOOR_Y_M, z: bob.z + rad * Math.sin(a) });
    }
    const reach = rad * centre.scale;
    const g = ctx.createRadialGradient(centre.x, centre.y, 0, centre.x, centre.y, Math.max(reach, 1));
    g.addColorStop(0, `rgba(0, 0, 0, ${Math.max(pal.shadow * 0.4, pal.shadow - lift * 0.25).toFixed(2)})`);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    poly(ctx, cam, ring, g);
  }

  bar(ctx, cam, pal);

  const pp = project(cam, PIVOT_3D);
  const pb = project(cam, bob);
  if (!pp || !pb) return;
  if (spring) coil(ctx, cam, bob, pal);
  else {
    ctx.strokeStyle = pal.string;
    ctx.lineWidth = Math.max(1.5, pb.scale * 0.004);
    ctx.beginPath();
    ctx.moveTo(pp.x, pp.y);
    ctx.lineTo(pb.x, pb.y);
    ctx.stroke();
  }
  ctx.fillStyle = pal.string;
  ctx.beginPath();
  ctx.arc(pp.x, pp.y, Math.max(2.5, pp.scale * 0.008), 0, Math.PI * 2);
  ctx.fill();

  lightTrail(ctx, cam, trail, pal);

  // A lit sphere: light from the upper left, a bright spot and a dark rim.
  const r = BOB_RADIUS_M * pb.scale;
  const g = ctx.createRadialGradient(pb.x - r * 0.35, pb.y - r * 0.4, r * 0.08, pb.x, pb.y, r);
  g.addColorStop(0, '#ffd2a8');
  g.addColorStop(0.45, '#ff7a1a');
  g.addColorStop(1, '#8a3300');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(pb.x, pb.y, r, 0, Math.PI * 2);
  ctx.fill();
}
