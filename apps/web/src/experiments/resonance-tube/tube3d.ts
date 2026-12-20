// The resonance tube in its stand, with the water reservoir on a rubber pipe.
// Hand-drawn, orthographic. Model axes in cm: x right, y up from the tube's mouth,
// z towards the viewer. Heights are true; the tube is drawn three times as wide.
import type { Air } from './demo';

export type Look = { yaw: number; pitch: number };
export const START: Look = { yaw: -0.35, pitch: 0.26 };
const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));
export const turn = (v: Look, dx: number, dy: number): Look => ({ yaw: clamp(v.yaw + dx * 0.008, -1, 1), pitch: clamp(v.pitch + dy * 0.006, 0.05, 0.7) });

/** How far the air swings at a depth below the mouth, -1 to 1: nothing at the water. */
export const swingAt = (depthCm: number, air: Air): number => Math.sin(((air.cm - depthCm) / air.quarterCm) * (Math.PI / 2));

export const W = 360;
export const H = 316;
const S = 2.05;
const CX = 156;
const TUBE_R = 6.5;
const TUBE_CM = 106;
const POT_X = 34;
const POT_R = 8;
const BASE_Y = -118;
type P3 = [number, number, number];

export function project([x, y, z]: P3, { yaw, pitch }: Look) {
  const near = x * Math.sin(yaw) + z * Math.cos(yaw);
  return { x: CX + S * (x * Math.cos(yaw) - z * Math.sin(yaw)), y: H / 2 - S * ((y + 56) * Math.cos(pitch) - near * Math.sin(pitch)) };
}

export type Scene = {
  air: Air;
  /** The tone is playing. */
  on: boolean;
  /** The first loud point is already saved. */
  saved: boolean;
  /** Seconds, for the moving wave. */
  t: number;
  still: boolean;
  dark: boolean;
  look: Look;
  names: [string, string, string];
};

export function draw(g: CanvasRenderingContext2D, { air, on, saved, t, still, dark, look, names }: Scene) {
  const ink = dark ? '#f2f2f2' : '#14212e';
  const soft = dark ? '#a8adb3' : '#566373';
  const wave = '#ff7a1a';
  const good = dark ? '#8be0ad' : '#146c3a';
  const metal = dark ? '#8f9aa5' : '#7b8794';
  const water = dark ? 'rgba(90, 160, 255, 0.55)' : 'rgba(39, 110, 200, 0.42)';
  const at = (p: P3) => project(p, look);
  const flat = Math.max(0.01, Math.sin(look.pitch));
  g.clearRect(0, 0, W, H);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.textBaseline = 'middle';

  const line = (points: P3[], color: string, width: number) => {
    g.beginPath();
    for (const p of points) g.lineTo(at(p).x, at(p).y);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  };
  const face = (points: P3[], color: string) => {
    g.beginPath();
    for (const p of points) g.lineTo(at(p).x, at(p).y);
    g.closePath();
    g.fillStyle = color;
    g.fill();
  };
  const ring = (x: number, y: number, r: number, color: string, width: number, from = 0, to = Math.PI * 2) => {
    const c = at([x, y, 0]);
    g.beginPath();
    g.ellipse(c.x, c.y, r * S, r * S * flat, 0, from, to);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  };
  const column = (x: number, r: number, y0: number, y1: number, color: string) => {
    const a = at([x, y0, 0]);
    const b = at([x, y1, 0]);
    g.beginPath();
    g.ellipse(a.x, a.y, r * S, r * S * flat, 0, 0, Math.PI);
    g.lineTo(b.x - r * S, b.y);
    g.ellipse(b.x, b.y, r * S, r * S * flat, 0, Math.PI, Math.PI * 2);
    g.closePath();
    g.fillStyle = color;
    g.fill();
  };
  const glass = (x: number, r: number, y0: number, y1: number) => {
    const a = at([x, y0, 0]);
    const b = at([x, y1, 0]);
    g.beginPath();
    g.moveTo(b.x - r * S, b.y);
    g.lineTo(a.x - r * S, a.y);
    g.ellipse(a.x, a.y, r * S, r * S * flat, 0, Math.PI, 0, true);
    g.lineTo(b.x + r * S, b.y);
    g.strokeStyle = dark ? '#cfd8e0' : '#5c6b79';
    g.lineWidth = 1.6;
    g.stroke();
    ring(x, y1, r, g.strokeStyle as string, 1.6);
  };
  const box = (x0: number, x1: number, y0: number, y1: number, z: number, top: string, front: string, side: string) => {
    const end = look.yaw < 0 ? x0 : x1;
    face([[end, y0, -z], [end, y0, z], [end, y1, z], [end, y1, -z]], side);
    face([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], front);
    face([[x0, y1, -z], [x1, y1, -z], [x1, y1, z], [x0, y1, z]], top);
  };

  // Stand: a base and two rods behind, with a clamp on the tube and one on the reservoir.
  box(-20, 50, BASE_Y - 4, BASE_Y, 13, dark ? '#4a5560' : '#b9c4cf', dark ? '#37414b' : '#8b98a6', dark ? '#2a323a' : '#6f7c8a');
  line([[-16, BASE_Y, -5], [-16, -8, -5]], metal, 4);
  line([[POT_X + 13, BASE_Y, -5], [POT_X + 13, 6, -5]], metal, 4);
  for (const y of [-26, -84]) line([[-16, y, -5], [-TUBE_R, y, 0]], metal, 3);
  const level = -air.cm;
  line([[POT_X + 13, level, -5], [POT_X + POT_R, level, 0]], metal, 3);

  // The rubber pipe, from under the reservoir to the foot of the tube.
  const potFoot = level - 8;
  const bend = (a: number): P3 => {
    const b = 1 - a;
    const y = [potFoot, Math.min(potFoot - 18, -100), -TUBE_CM - 8, -TUBE_CM - 1] as const;
    const x = [POT_X, POT_X, 2, 0] as const;
    const mix = (p: readonly [number, number, number, number]) => b ** 3 * p[0] + 3 * b * b * a * p[1] + 3 * b * a * a * p[2] + a ** 3 * p[3];
    return [mix(x), Math.max(BASE_Y + 2, mix(y)), 0];
  };
  const pipe = Array.from({ length: 41 }, (_, i) => bend(i / 40));
  line(pipe, dark ? '#c98a6a' : '#a85a38', 7);
  line(pipe, dark ? '#e0ab90' : '#c97a56', 3);

  // The same water stands at the same height in both.
  column(0, TUBE_R - 0.5, -TUBE_CM, level, water);
  ring(0, level, TUBE_R - 0.5, dark ? '#a9cbff' : '#2a66b8', 1.6);
  column(POT_X, POT_R - 0.5, level - 8, level, water);
  ring(POT_X, level, POT_R - 0.5, dark ? '#a9cbff' : '#2a66b8', 1.6);

  // The wave in the air: its two edges, and the air between them moving.
  if (on) {
    const reach = (TUBE_R - 1.4) * S * air.swing;
    const curve = (share: number, width: number, alpha: number) => {
      g.beginPath();
      for (let i = 0; i <= 80; i++) {
        const depth = -air.endCm + ((air.cm + air.endCm) * i) / 80;
        const p = at([0, -depth, 0]);
        g.lineTo(p.x + reach * share * swingAt(depth, air), p.y);
      }
      g.globalAlpha = alpha;
      g.strokeStyle = wave;
      g.lineWidth = width;
      g.stroke();
      g.globalAlpha = 1;
    };
    curve(1, 2, still ? 1 : 0.55);
    curve(-1, 2, still ? 1 : 0.55);
    if (!still) curve(Math.cos(t * 5), 2.6, 1);
  }

  glass(0, TUBE_R, -TUBE_CM, 0);
  glass(POT_X, POT_R, level - 8, level + 8);

  // Metre scale up the tube's right side.
  g.font = '700 10px system-ui, sans-serif';
  g.textAlign = 'left';
  g.fillStyle = soft;
  for (let d = 0; d <= 100; d += 10) {
    line([[TUBE_R + 1.5, -d, 0], [TUBE_R + (d % 20 === 0 ? 4.5 : 3), -d, 0]], soft, 1.2);
    const p = at([TUBE_R + 5.5, -d, 0]);
    if (d % 20 === 0 && d < 100) g.fillText(String(d), p.x, p.y);
  }

  // Loud points light up when the water stands there. A saved one stays on.
  g.textAlign = 'right';
  g.font = '700 13px system-ui, sans-serif';
  air.pointsCm.forEach((cm, i) => {
    const lit = on && air.lit === i + 1;
    if (!lit && !(i === 0 && saved)) return;
    ring(0, -cm, TUBE_R + 1.4, good, lit ? 4 : 2);
    const p = at([0, -cm, 0]);
    g.fillStyle = good;
    g.fillText(names[i]!, p.x - (TUBE_R + 13) * S, p.y);
  });
  if (on && air.lit !== null) {
    const top = at([0, air.endCm, 0]);
    const foot = at([0, level, 0]);
    g.textAlign = 'left';
    g.fillStyle = ink;
    g.fillText('A', top.x - (TUBE_R + 8) * S, top.y + 8);
    g.fillText('N', foot.x - (TUBE_R + 8) * S, foot.y);
  }

  // The phone on the mouth, speaker end over the tube.
  box(-32, 3, 4, 6.5, 6, dark ? '#4b5563' : '#334155', dark ? '#1f2937' : '#0f172a', dark ? '#111827' : '#020617');
  const speaker = at([0, 4, 0]);
  g.fillStyle = wave;
  g.beginPath();
  g.arc(speaker.x, speaker.y, 3, 0, Math.PI * 2);
  g.fill();
  if (on) {
    for (const k of [0, 1, 2]) {
      const grow = still ? (k + 1) / 3 : (t * 1.2 + k / 3) % 1;
      g.globalAlpha = (1 - grow) * 0.9 + (still ? 0.1 : 0);
      ring(0, 3.5 - grow * 3, 1.5 + grow * 5, wave, 1.6);
    }
    g.globalAlpha = 1;
  }
}
