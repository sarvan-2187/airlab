// The tangent galvanometer, drawn by hand on a 2D canvas: from above, and as a model that
// turns. Both take the same state, so they always agree.
// The model: x is east, y up, z south. The needle at rest points north, to -z.
export type Look = { yaw: number; pitch: number };
export const START: Look = { yaw: 0.72, pitch: 0.5 };
export const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));
export const turn = (v: Look, dx: number, dy: number): Look => ({ yaw: clamp(v.yaw + dx * 0.008, -1.35, 1.35), pitch: clamp(v.pitch + dy * 0.006, 0.15, 1.3) });

export type Bench = {
  /** The needle, degrees clockwise from north. */
  deg: number;
  /** Coil field over Earth's field, signed with the current. */
  ratio: number;
  /** The coil's plane from the meridian, degrees clockwise. */
  offDeg: number;
  dark: boolean;
  /** Names of the arrows: the Earth's field, the coil's, and both together. */
  names: [earth: string, coil: string, sum: string];
};

export const W = 360;
export const H = 290;
type P3 = [number, number, number];
const CENTRE = { x: 180, y: 128 };
const SCALE = 1.22;

/** Orthographic. `near` grows towards the viewer. */
export function project([x, y, z]: P3, { yaw, pitch }: Look) {
  const deep = x * Math.sin(yaw) + z * Math.cos(yaw);
  return {
    x: CENTRE.x + SCALE * (x * Math.cos(yaw) - z * Math.sin(yaw)),
    y: CENTRE.y + SCALE * (deep * Math.sin(pitch) - y * Math.cos(pitch)),
    near: deep,
  };
}
const RAD = Math.PI / 180;
/** A point `r` from the centre on a compass bearing. */
export const onDial = (bearingDeg: number, r: number, y = 0): P3 => [r * Math.sin(bearingDeg * RAD), y, -r * Math.cos(bearingDeg * RAD)];
/** The two fields as vectors east and north, for arrows: Earth's is 1 long. */
export function fields({ ratio, offDeg }: Pick<Bench, 'ratio' | 'offDeg'>) {
  const coil = { east: ratio * Math.cos(offDeg * RAD), north: ratio * Math.sin(offDeg * RAD) };
  return { coil, sum: { east: coil.east, north: 1 + coil.north } };
}

const COIL_R = 78;
const ARROW = 50;
const RED = '#d8402c';
const COPPER = ['#8a4a22', '#c9793f', '#f0b27a'] as const;
const inks = (dark: boolean) => ({ ink: dark ? '#f2f2f2' : '#14212e', soft: dark ? '#9a9a9a' : '#5a6877', earth: dark ? '#7fb2ff' : '#1d55b8', coil: dark ? '#ffab5c' : '#b3500b', sum: dark ? '#8be0ad' : '#146c3a', dial: dark ? '#dfe3e6' : '#fbfaf5' });

type At = (p: P3) => { x: number; y: number };
/** Arrows lie just above the needle, all from the centre. */
function arrows(g: CanvasRenderingContext2D, at: At, s: Bench, unit: number, limit: number) {
  const c = inks(s.dark);
  const f = fields(s);
  // A huge coil field would leave the picture: shrink all three together, so the angle stays right.
  const k = Math.min(1, limit / Math.max(1, Math.hypot(f.sum.east, f.sum.north), Math.abs(s.ratio)));
  const one = (east: number, north: number, colour: string, name: string, dashed = false) => {
    const size = Math.hypot(east, north) * k;
    if (size < 0.12) return;
    const from = at([0, 12, 0]);
    const to = at([east * k * unit, 12, -north * k * unit]);
    const a = Math.atan2(to.y - from.y, to.x - from.x);
    g.strokeStyle = g.fillStyle = colour;
    g.lineWidth = 3.5;
    g.setLineDash(dashed ? [5, 5] : []);
    g.beginPath();
    g.moveTo(from.x, from.y);
    g.lineTo(to.x - 7 * Math.cos(a), to.y - 7 * Math.sin(a));
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.moveTo(to.x, to.y);
    for (const turn of [2.6, -2.6]) g.lineTo(to.x + 12 * Math.cos(a + turn), to.y + 12 * Math.sin(a + turn));
    g.closePath();
    g.fill();
    g.font = '700 13px system-ui, sans-serif';
    g.textBaseline = 'middle';
    const right = to.x >= from.x - 2;
    const width = g.measureText(name).width;
    const x = clamp(right ? to.x + 8 : to.x - 8 - width, 4, W - 4 - width);
    const y = clamp(to.y + (Math.sin(a) < -0.4 ? -12 : Math.sin(a) > 0.4 ? 12 : 0), 10, H - 10);
    g.textAlign = 'left';
    g.lineJoin = 'round';
    g.strokeStyle = s.dark ? '#000000cc' : '#ffffffdd';
    g.lineWidth = 4;
    g.strokeText(name, x, y);
    g.fillText(name, x, y);
  };
  one(0, 1, c.earth, s.names[0]);
  one(f.coil.east, f.coil.north, c.coil, s.names[1]);
  // With no current it would lie on the Earth's own arrow.
  if (Math.abs(s.ratio) > 0.12) one(f.sum.east, f.sum.north, c.sum, s.names[2], true);
}

function shape(g: CanvasRenderingContext2D, at: At, points: P3[], colour: string, width = 0) {
  g.beginPath();
  for (const p of points) {
    const q = at(p);
    g.lineTo(q.x, q.y);
  }
  if (width) {
    g.lineWidth = width;
    g.strokeStyle = colour;
    g.stroke();
  } else {
    g.closePath();
    g.fillStyle = colour;
    g.fill();
  }
}
const ring = (r: number, y: number, n = 48): P3[] => Array.from({ length: n }, (_, k) => onDial((k * 360) / n, r, y));

function compass(g: CanvasRenderingContext2D, at: At, s: Bench, r: number) {
  const c = inks(s.dark);
  shape(g, at, ring(r, 0), '#7b5a2a');
  shape(g, at, ring(r - 3, 1), c.dial);
  for (let b = 0; b < 360; b += 10) shape(g, at, [onDial(b + s.offDeg, r - 4, 1), onDial(b + s.offDeg, r - (b % 30 === 0 ? 11 : 7), 1)], '#3a4650', b % 30 === 0 ? 1.6 : 0.8);
  const half = (bearing: number, colour: string) => shape(g, at, [onDial(s.deg + 90, 4, 5), onDial(s.deg + bearing, r - 9, 5), onDial(s.deg - 90, 4, 5)], colour);
  half(180, '#26333d');
  half(0, RED);
  shape(g, at, ring(2.6, 6, 14), '#d9a441');
}

/** Seen from above: the coil edge on, the compass inside it. Zero on the scale lies along the coil. */
export function drawFlat(g: CanvasRenderingContext2D, s: Bench) {
  g.clearRect(0, 0, W, H);
  const at: At = ([x, , z]) => ({ x: W / 2 + 1.35 * x, y: H / 2 + 8 + 1.35 * z });
  const bar = (side: number, colour: string, width: number) => shape(g, at, [onDial(s.offDeg + side, 92), onDial(s.offDeg + side, 60)], colour, width);
  g.lineCap = 'round';
  for (const side of [0, 180]) {
    bar(side, COPPER[0], 19);
    bar(side, COPPER[1], 14);
    bar(side, COPPER[2], 4);
  }
  compass(g, at, s, 58);
  arrows(g, at, s, 66, 1.45);
}

/** The model on its stand. */
export function drawModel(g: CanvasRenderingContext2D, s: Bench, look: Look) {
  g.clearRect(0, 0, W, H);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const at: At = (p) => project(p, look);
  // The base and its levelling screws.
  const wood = ring(66, -96);
  shape(g, at, ring(70, -106), s.dark ? '#ffffff12' : '#14212e22');
  for (const b of [30, 150, 270]) shape(g, at, [onDial(b, 58, -106), onDial(b, 58, -98)], '#b98a3a', 8);
  for (let y = -104; y <= -96; y += 2) shape(g, at, ring(66, y), '#6e3f22');
  shape(g, at, wood, '#a9683a');
  shape(g, at, ring(56, -95.5), '#ba7a48');
  shape(g, at, [[0, -95, 0], [0, -80, 0]], '#8c6a2c', 14);

  // The coil: a ring in the vertical plane along the needle's rest line. Its far half goes behind the compass.
  const coil = (far: boolean) => {
    for (const [width, colour] of [[15, COPPER[0]], [10, COPPER[1]], [3, COPPER[2]]] as const) {
      let run: P3[] = [];
      const flush = () => {
        if (run.length > 1) shape(g, at, run, colour, width);
        run = [];
      };
      for (let a = 0; a <= 360; a += 5) {
        const p = onDial(s.offDeg, COIL_R * Math.cos(a * RAD), COIL_R * Math.sin(a * RAD));
        if (project(p, look).near <= 0.5 === far) run.push(p);
        else flush();
      }
      flush();
    }
  };
  coil(true);
  // The shelf the compass stands on.
  shape(g, at, [onDial(s.offDeg, COIL_R, -5), onDial(s.offDeg + 180, COIL_R, -5)], '#8c6a2c', 5);
  for (const y of [-6, -4, -2]) shape(g, at, ring(44, y), '#5d4320');
  compass(g, at, s, 44);
  arrows(g, at, s, ARROW * 1.15, 1.7);
  coil(false);
}
