// Demo mode: a compass at the centre of a coil. The needle swings and settles where the
// tangent law puts it. It is drawn into frames that go through the real needle reader and
// the same session and physics as the camera's.
import { deflectionDeg } from '@airlab/physics/experiments/tangent-galvanometer';
import { createNeedleReader } from '../../tracking/needle';
import type { Frame } from '../../tracking/tracker';
import { act, begin, tick } from './session';
import type { Session } from './session';

export const DEMO_COIL = { turns: 50, radiusM: 0.08 };
/** Chennai. */
export const DEMO_PLACE = 'chennai';
export const DEMO_BH_T = 40.7e-6;
export const DEMO_MAX_A = 0.5;

export const FAULTS = ['meridian', 'strong', 'iron', 'bumped', 'dim', 'few'] as const;
export type Faults = Record<(typeof FAULTS)[number], boolean>;
export const NO_FAULTS: Faults = { meridian: false, strong: false, iron: false, bumped: false, dim: false, few: false };
export const OFF_MERIDIAN_DEG = 10;
const IRON_TIMES = 1.4;
const BUMP_DEG = 5;
export const FEW = 2;
export const DEMO_READINGS = 4;

export const demoField = (f: Faults) => DEMO_BH_T * (f.iron ? IRON_TIMES : 1);

/** Where the needle comes to rest for a signed current, or at the last check of the zero. */
export const restingDeg = (i: number, f: Faults, ending = false) =>
  deflectionDeg(i, DEMO_COIL, demoField(f), f.meridian ? OFF_MERIDIAN_DEG : 0) + (f.bumped && ending ? BUMP_DEG : 0);

export type Needle = { deg: number; speed: number };
const STIFF = 42; // 1/s², about one swing a second
const DRAG = 3.4; // 1/s

/** A damped swing towards rest. */
export function swing({ deg, speed }: Needle, restDeg: number, dt: number): Needle {
  const v = speed + (STIFF * (restDeg - deg) - DRAG * speed) * dt;
  return { deg: deg + v * dt, speed: v };
}

const SIZE = 240;
export const DEMO_PIVOT = { x: 120, y: 120 };
const LENGTH = 70;
const HALF_WIDTH = 5;
/** On the red half with the needle at rest. */
export const DEMO_TIP = { x: 120, y: 120 - LENGTH * 0.7 };
const pixels = new Uint8ClampedArray(SIZE * SIZE * 4);

/** The compass from above: a pale dial and a needle, red on its north half. Reuses one buffer. */
export function demoFrame(deg: number): Frame {
  const a = (deg * Math.PI) / 180;
  const ux = Math.sin(a);
  const uy = -Math.cos(a);
  for (let y = 0, i = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++, i += 4) {
      const dx = x - DEMO_PIVOT.x;
      const dy = y - DEMO_PIVOT.y;
      const along = dx * ux + dy * uy;
      const edge = HALF_WIDTH * (1 - Math.abs(along) / LENGTH) + 0.5 - Math.abs(dx * uy - dy * ux);
      const ink = Math.max(0, Math.min(1, edge));
      const red = Math.max(0, Math.min(1, along + 0.5));
      pixels[i] = 236 + ink * (40 + red * 174 - 236);
      pixels[i + 1] = 233 + ink * (48 - 233);
      pixels[i + 2] = 224 + ink * (58 - red * 20 - 224);
      pixels[i + 3] = 255;
    }
  }
  return { data: pixels, width: SIZE, height: SIZE };
}

/** A moving needle in poor light is a blur: more than half of those frames lose it. */
export const blurred = (f: Faults, speed: number, frame: number) => f.dim && Math.abs(speed) > 12 && frame % 5 < 3;

const CURRENTS = [0.07, 0.09, 0.11, 0.14];

/** A whole run at once, for "Fill in 4 readings" and the tests. Same reader, same session. */
export function demoRun(faults: Faults): Session {
  const reader = createNeedleReader(SIZE, SIZE);
  reader.pick(demoFrame(0), DEMO_PIVOT, DEMO_TIP);
  let t = 0;
  let s = begin(DEMO_PIVOT);
  let needle: Needle = { deg: 0, speed: 0 };
  // The swing is stepped without drawing it; the needle at rest is drawn and read.
  const rest = (i: number) => {
    const to = restingDeg(i, faults, s.phase === 'end');
    for (let k = 0; k < 120; k++) {
      needle = swing(needle, to, 1 / 30);
      s = { ...s, frames: s.frames + 1, lost: s.lost + (blurred(faults, needle.speed, k) ? 1 : 0) };
    }
    const tip = reader.read(demoFrame(needle.deg));
    const before = s.phase;
    for (let k = 0; k < 40 && s.phase === before; k++) s = tick(s, (t += 1 / 30), tip);
  };
  rest(0);
  s = act(s, { type: 'zero' });
  for (const i of CURRENTS.slice(0, faults.few ? FEW : DEMO_READINGS)) {
    const amps = Number((faults.strong ? i * 3 : i).toFixed(2));
    s = act(s, { type: 'current', i: amps });
    if (faults.strong) s = act(s, { type: 'take' });
    rest(amps);
    rest(-amps);
  }
  s = act(s, { type: 'end' });
  rest(0);
  return s;
}
