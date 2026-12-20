// The jar with the ball falling, for the 2D and the 3D view. Both take the same fall, and
// the fall comes from the same model as the demo's frames, so they always agree.
// Model axes in cm: x right, y up from the floor of the jar, z towards the viewer.
import { model } from '@airlab/physics/experiments/viscosity';
import type { DemoOptions } from '@airlab/physics/experiments/viscosity';

export type Look = { yaw: number; pitch: number };
/** 2D is the same jar seen straight from the front. */
export const FLAT: Look = { yaw: 0, pitch: 0 };
export const START: Look = { yaw: 0.42, pitch: 0.32 };
const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));
export const turn = (v: Look, dx: number, dy: number): Look => ({ yaw: clamp(v.yaw + dx * 0.008, -1, 1), pitch: clamp(v.pitch + dy * 0.006, 0.05, 0.9) });

/** Depth of the liquid, and how far above the first mark the ball is let go. */
const LIQUID_CM = 22;
const LEAD_CM = 5;

export type Fall = {
  /** Depths of the three marks below the surface. */
  marksCm: [number, number, number];
  floorCm: number;
  jarRadiusCm: number;
  ballRadiusCm: number;
  eta: number;
  dim: boolean;
  /** The speed it settles at, m/s. */
  steady: number;
  /** Seconds from the first mark to the second, and from the second to the third. */
  times: [number, number];
  endS: number;
  at(t: number): { depthCm: number; speed: number; seen: boolean };
};

/** Ball number `ball` of a demo run, from its release at the surface to the floor. */
export function fallOf(o: DemoOptions, ball: number): Fall {
  const { setup, paths, depthM } = model(o);
  const path = paths[Math.min(ball, paths.length - 1)]!;
  const last = path[path.length - 1]!;
  const before = path[path.length - 2]!;
  const steady = (last.y - before.y) / (last.t - before.t);
  const lead = o.top ? 0 : LEAD_CM;
  const leadS = lead / 100 / steady;
  const floorCm = LIQUID_CM;
  // Between the marks it follows the samples the tracker gets. Above and below it is steady.
  const at = (t: number) => {
    const s = t - leadS;
    const k = path.findIndex((p) => p.t > s);
    if (s < 0 || k < 1) {
      const depth = s < 0 ? lead + s * steady * 100 : lead + (last.y + (s - last.t) * steady) * 100;
      return { depthCm: clamp(depth, 0, floorCm), speed: steady, seen: true };
    }
    const a = path[k - 1]!;
    const b = path[k]!;
    const speed = (b.y - a.y) / (b.t - a.t);
    return { depthCm: lead + (a.y + speed * (s - a.t)) * 100, speed, seen: a.found };
  };
  const reach = (y: number) => {
    const k = path.findIndex((p) => p.y >= y);
    if (k < 1) return last.t + (y - last.y) / steady;
    const a = path[k - 1]!;
    const b = path[k]!;
    return a.t + ((y - a.y) / (b.y - a.y)) * (b.t - a.t);
  };
  const half = reach(depthM / 2);
  return {
    marksCm: [lead, lead + depthM * 50, lead + depthM * 100],
    floorCm,
    jarRadiusCm: setup.jarDiameterM * 50,
    ballRadiusCm: setup.diameterM * 50,
    eta: o.eta,
    dim: o.dim,
    steady,
    times: [half, reach(depthM) - half],
    endS: leadS + last.t + (floorCm / 100 - lead / 100 - last.y) / steady,
    at,
  };
}

export const W = 360;
export const H = 312;
const S = 11;
const CX = 132;
/** The ball is drawn larger than life, or it would be a dot. The caption says so. */
const BALL_TIMES = 2;
type P3 = [number, number, number];

/** Orthographic. */
export function project([x, y, z]: P3, { yaw, pitch }: Look) {
  const near = x * Math.sin(yaw) + z * Math.cos(yaw);
  return { x: CX + S * (x * Math.cos(yaw) - z * Math.sin(yaw)), y: H / 2 + 6 - S * ((y - 12) * Math.cos(pitch) - near * Math.sin(pitch)) };
}

export type Scene = { fall: Fall; t: number; dark: boolean; look: Look; still: boolean };

export function draw(g: CanvasRenderingContext2D, { fall: f, t, dark, look, still }: Scene) {
  const ink = dark ? '#f2f2f2' : '#14212e';
  const soft = dark ? '#a8adb3' : '#566373';
  const mark = dark ? '#ffab5c' : '#b3500b';
  const good = dark ? '#8be0ad' : '#146c3a';
  const at = (p: P3) => project(p, look);
  const R = f.jarRadiusCm;
  const top = f.floorCm + 2;
  const flatness = Math.sin(look.pitch);
  g.clearRect(0, 0, W, H);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.textBaseline = 'middle';

  /** A level circle, whole or its far or near half. */
  const ring = (r: number, y: number, part: 'all' | 'far' | 'near' = 'all') => {
    const c = at([0, y, 0]);
    g.beginPath();
    g.ellipse(c.x, c.y, r * S, Math.max(0.01, r * S * flatness), 0, part === 'far' ? Math.PI : 0, part === 'near' ? Math.PI : Math.PI * 2);
  };
  const cylinder = (r: number, y0: number, y1: number, fill: string | CanvasGradient) => {
    const a = at([0, y0, 0]);
    const b = at([0, y1, 0]);
    g.fillStyle = fill;
    g.beginPath();
    g.ellipse(a.x, a.y, r * S, r * S * flatness, 0, 0, Math.PI);
    g.lineTo(b.x - r * S, b.y);
    g.ellipse(b.x, b.y, r * S, r * S * flatness, 0, Math.PI, 0);
    g.closePath();
    g.fill();
  };

  // Foot and shadow.
  ring(R + 2.2, -1.1);
  g.fillStyle = dark ? '#ffffff14' : '#14212e1f';
  g.fill();
  cylinder(R + 1.1, -1, -0.2, dark ? '#4a5560' : '#b9c4cf');
  ring(R + 1.1, -0.2);
  g.fillStyle = dark ? '#5d6a76' : '#d3dbe3';
  g.fill();

  // The ruler behind the jar's right side, reading down from the surface.
  const rx = R + 1.4;
  const board: P3[] = [[rx, f.floorCm, 0], [rx + 1.9, f.floorCm, 0], [rx + 1.9, 0, 0], [rx, 0, 0]];
  g.beginPath();
  for (const p of board) g.lineTo(at(p).x, at(p).y);
  g.closePath();
  g.fillStyle = dark ? '#d9c489' : '#f3dfa6';
  g.fill();
  g.strokeStyle = g.fillStyle = '#4a3a12';
  g.lineWidth = 0.9;
  g.textAlign = 'left';
  g.font = '700 9px system-ui, sans-serif';
  for (let d = 0; d <= f.floorCm; d++) {
    const a = at([rx, f.floorCm - d, 0]);
    const b = at([rx + (d % 5 === 0 ? 0.7 : 0.4), f.floorCm - d, 0]);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
    if (d % 5 === 0 && Math.abs(look.yaw) < 0.8) g.fillText(String(d), b.x + 1.5, clamp(b.y, at([0, f.floorCm, 0]).y + 5, H));
  }

  // Liquid: the thicker it is, the deeper its colour.
  const thick = clamp((f.eta - 0.45) / 0.55, 0, 1);
  const body = g.createLinearGradient(CX - R * S, 0, CX + R * S, 0);
  const tint = (a: number) => `hsla(194, 62%, ${Math.round(62 - thick * 34)}%, ${a})`;
  body.addColorStop(0, tint(0.5 + thick * 0.2));
  body.addColorStop(0.35, tint(0.2 + thick * 0.2));
  body.addColorStop(1, tint(0.45 + thick * 0.2));
  cylinder(R - 0.12, 0, f.floorCm, body);
  ring(R - 0.12, f.floorCm);
  g.fillStyle = tint(0.55);
  g.fill();

  const names = ['A', 'B', 'C'];
  const marks = f.marksCm.map((d) => f.floorCm - d);
  g.strokeStyle = mark;
  g.lineWidth = 2;
  for (const y of marks) {
    ring(R + 0.1, y, 'far');
    g.globalAlpha = 0.5;
    g.stroke();
    g.globalAlpha = 1;
  }

  // The ball, with an arrow as long as its speed.
  const now = f.at(t);
  const b = at([0, f.floorCm - now.depthCm, 0]);
  const r = Math.max(2.5, f.ballRadiusCm * BALL_TIMES * S);
  const resting = now.depthCm >= f.floorCm - 0.01;
  const y = resting ? b.y - r : b.y;
  g.globalAlpha = now.seen || still ? 1 : 0.2;
  const shine = g.createRadialGradient(b.x - r * 0.35, y - r * 0.4, r * 0.1, b.x, y, r);
  shine.addColorStop(0, '#ffe7b0');
  shine.addColorStop(0.45, '#ff6a3c');
  shine.addColorStop(1, '#a92a1c');
  g.fillStyle = shine;
  g.beginPath();
  g.arc(b.x, y, r, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;
  const share = now.speed / f.steady;
  const long = Math.min(24 * share, at([0, 0, 0]).y - y - r - 4);
  if (!resting && long > 5) {
    g.strokeStyle = g.fillStyle = share > 0.97 ? good : mark;
    g.lineWidth = 2.4;
    const y0 = y + r + 2;
    g.beginPath();
    g.moveTo(b.x, y0);
    g.lineTo(b.x, y0 + long - 4);
    g.stroke();
    g.beginPath();
    g.moveTo(b.x, y0 + long + 2);
    g.lineTo(b.x - 4.5, y0 + long - 5);
    g.lineTo(b.x + 4.5, y0 + long - 5);
    g.fill();
  }

  // Near side of the glass.
  g.strokeStyle = mark;
  g.lineWidth = 2;
  for (const level of marks) {
    ring(R + 0.1, level, 'near');
    g.stroke();
  }
  const rim = at([0, top, 0]);
  const foot = at([0, 0, 0]);
  g.strokeStyle = dark ? '#cfd8e0' : '#5c6b79';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(rim.x - R * S, rim.y);
  g.lineTo(foot.x - R * S, foot.y);
  g.ellipse(foot.x, foot.y, R * S, Math.max(0.01, R * S * flatness), 0, Math.PI, 0, true);
  g.lineTo(rim.x + R * S, rim.y);
  g.stroke();
  ring(R, top);
  g.stroke();
  g.strokeStyle = '#ffffff88';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(rim.x - R * S * 0.68, rim.y + 12);
  g.lineTo(foot.x - R * S * 0.68, foot.y - 10);
  g.stroke();

  // Names of the marks, and the time between them once the ball has passed.
  const lead = f.marksCm[0] / 100 / f.steady;
  const passed = still ? Infinity : t - lead;
  const tx = Math.max(CX + (R + 4.6) * S, 226);
  g.font = '700 14px system-ui, sans-serif';
  marks.forEach((level, k) => {
    const left = at([0, level, 0]);
    g.textAlign = 'right';
    g.fillStyle = mark;
    g.fillText(names[k]!, left.x - R * S - 9, left.y);
    if (k === 2) return;
    const y0 = left.y;
    const y1 = at([0, marks[k + 1]!, 0]).y;
    const gap = y1 - y0 > 30 ? 5 : 2;
    g.strokeStyle = soft;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(tx - 4, y0 + gap);
    g.lineTo(tx, y0 + gap);
    g.lineTo(tx, y1 - gap);
    g.lineTo(tx - 4, y1 - gap);
    g.stroke();
    const done = k === 0 ? f.times[0] : f.times[0] + f.times[1];
    const from = k === 0 ? 0 : f.times[0];
    const seconds = passed >= done ? f.times[k as 0 | 1] : clamp(passed - from, 0, Infinity);
    g.textAlign = 'left';
    g.fillStyle = passed >= done ? ink : soft;
    g.fillText(`${names[k]}–${names[k + 1]}  ${seconds.toFixed(2)} s`, tx + 8, (y0 + y1) / 2);
  });
}
