// The demo's tube: how loud the tone reaches the microphone for a water level.
// It goes through the same detector as a real microphone.
import { expectedLengths } from '@airlab/physics/experiments/resonance-tube';
import type { TubeMark, TubeRun, TubeSetup } from '@airlab/physics/experiments/resonance-tube';
import { tubeLevel } from './model';
import { FIRST_SETUP } from './tube';
import type { SetupText, Step } from './tube';

/** One switch for each mistake, and a hot room, which is not one. */
export type DemoFaults = { quiet: boolean; single: boolean; past: boolean; misread: boolean; tone: boolean; hot: boolean };
export const NO_FAULTS: DemoFaults = { quiet: false, single: false, past: false, misread: false, tone: false, hot: false };
export const FAULTS = ['quiet', 'single', 'past', 'misread', 'tone', 'hot'] as const;

/** What Setup says. A hot room is the one thing the student was not told. */
export const DEMO_SETUP: SetupText = FIRST_SETUP;
export const DEMO_MIN_CM = 4;
export const DEMO_MAX_CM = 100;

const HZ = 512;
const OTHER_HZ = 480; // what is really heard when Setup has the wrong frequency
const DIAMETER_M = 0.04;
const HOT_C = 40;
const MISREAD_M = 0.03;
const READS_APART_M = 0.001; // a little high falling, a little low rising
const room = (f: DemoFaults): TubeSetup => ({ hz: f.tone ? OTHER_HZ : HZ, tempC: f.hot ? HOT_C : Number(FIRST_SETUP.tempC), diameterM: DIAMETER_M });

const PHONE = 0.21; // speaker to microphone, so the usual loudness sits at -32 dB
const QUIET_PHONE = 3e-4;
const ROOM_NOISE = 0.02;
const FAN_NOISE = 0.2;

/** Loudness of the tone at the microphone, as a share of what the speaker plays. */
export const demoFactor = (lengthM: number, f: DemoFaults): number => (f.quiet ? QUIET_PHONE : PHONE) * 10 ** (tubeLevel(room(f).hz, lengthM, room(f)) / 20);
/** Largest swing of the room's noise. */
export const demoNoise = (f: DemoFaults): number => (f.quiet ? FAN_NOISE : ROOM_NOISE);

/** The loud point this step is after, metres of air. */
export function demoTarget(step: Step, f: DemoFaults): number {
  const [first, second, third] = expectedLengths(room(f));
  return step < 2 ? first : f.past ? third : second;
}

/** What gets typed for a length of air: the first point is misread when that switch is on. */
export const demoTyped = (step: Step, lengthM: number, f: DemoFaults): number => Math.round((lengthM + (f.misread && step < 2 ? MISREAD_M : 0)) * 1000) / 1000;

/** All four lengths at once, for "Fill in all 4". */
export function demoRun(f: DemoFaults): TubeRun {
  const mark = (step: Step): TubeMark => {
    const at = demoTarget(step, f);
    const read = at + (step % 2 ? READS_APART_M : -READS_APART_M);
    return { lengthM: demoTyped(step, read, f), riseDb: f.quiet ? 2 : Math.round(tubeLevel(room(f).hz, at, room(f)) * 10) / 10 };
  };
  return { first: [mark(0), mark(1)], second: f.single ? [] : [mark(2), mark(3)] };
}

const LIT_M = 0.012;
const PEAK_DB = 14;

/** The air column for a water level, as both views draw it. */
export type Air = {
  cm: number;
  /** The wave is widest this far above the mouth. */
  endCm: number;
  quarterCm: number;
  /** How wide the air swings, as a share of its widest. */
  swing: number;
  /** The loud point the water stands at. */
  lit: 1 | 2 | 3 | null;
  /** Air columns of the loud points. */
  pointsCm: [number, number, number];
};

export function airOf(cm: number, f: DemoFaults): Air {
  const s = room(f);
  const points = expectedLengths(s);
  const i = points.findIndex((l) => Math.abs(l - cm / 100) < LIT_M);
  const near = Math.max(0, Math.min(1, tubeLevel(s.hz, cm / 100, s) / PEAK_DB));
  const quarterCm = ((points[1] - points[0]) / 2) * 100;
  return {
    cm,
    endCm: quarterCm - points[0] * 100,
    quarterCm,
    swing: (0.12 + 0.88 * near) * (f.quiet ? 0.3 : 1),
    lit: i < 0 ? null : ((i + 1) as 1 | 2 | 3),
    pointsCm: points.map((l) => l * 100) as [number, number, number],
  };
}
