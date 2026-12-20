// The demo's tube: how loud the tone reaches the microphone for a water level.
// It goes through the same detector as a real microphone.
import { expectedLengths } from '@airlab/physics/experiments/resonance-tube';
import type { TubeMark, TubeRun, TubeSetup } from '@airlab/physics/experiments/resonance-tube';
import { tubeLevel } from './model';
import { FIRST_SETUP } from './tube';
import type { SetupText, Step } from './tube';

export type DemoFaults = { past: boolean; misread: boolean; quiet: boolean; hot: boolean };
export const NO_FAULTS: DemoFaults = { past: false, misread: false, quiet: false, hot: false };
export const FAULTS = ['past', 'misread', 'quiet', 'hot'] as const;

/** What Setup says. A hot room is the one thing the student was not told. */
export const DEMO_SETUP: SetupText = FIRST_SETUP;
export const DEMO_MIN_CM = 4;
export const DEMO_MAX_CM = 100;

const HZ = 512;
const DIAMETER_M = 0.04;
const HOT_C = 40;
const MISREAD_M = 0.03;
const READS_APART_M = 0.001; // a little high falling, a little low rising
const room = (f: DemoFaults): TubeSetup => ({ hz: HZ, tempC: f.hot ? HOT_C : Number(FIRST_SETUP.tempC), diameterM: DIAMETER_M });

const PHONE = 0.21; // speaker to microphone, so the usual loudness sits at -32 dB
const QUIET_PHONE = 3e-4;
const ROOM_NOISE = 0.02;
const FAN_NOISE = 0.2;

/** Loudness of the tone at the microphone, as a share of what the speaker plays. */
export const demoFactor = (lengthM: number, f: DemoFaults): number => (f.quiet ? QUIET_PHONE : PHONE) * 10 ** (tubeLevel(HZ, lengthM, room(f)) / 20);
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
    return { lengthM: demoTyped(step, read, f), riseDb: f.quiet ? 2 : Math.round(tubeLevel(HZ, at, room(f)) * 10) / 10 };
  };
  return { first: [mark(0), mark(1)], second: [mark(2), mark(3)] };
}
