// The demo's wire: what it would sound like at each length, and the mistakes a
// student can cause on purpose. Its sound goes through the same analyser,
// detector and rules as the microphone's.
import type { SonometerReading } from '@airlab/physics/experiments/sonometer';
import { levelDb } from '../../sensors/audioInput';
import { pitch } from '../../sensors/pitch';
import { BLOCK, createPluckCatcher } from './pluck';
import { MAX_TRIES, PLAN_CM, session, startSession } from './session';
import { pluckSound } from './synth';

/** touched, misread and noisy spoil one reading; slipping builds up over all of them. */
export type DemoFaults = { touched: boolean; misread: boolean; slipping: boolean; noisy: boolean };

/** n l of the demo's wire, Hz m: 2.0 kg on a steel wire of 0.40 g/m. */
export const DEMO_K = 110.6;
export const DEMO_WIRE = { massKg: 2, massPerM: 0.0004 };
export const DEMO_LENGTHS = 6;
const MISREAD_CM = 8;
/** The bridges are never set exactly: off by 1 or 2 mm, as with a real scale. */
const SET_OFF_CM = [0.1, -0.1, 0.2, -0.2, 0.1, -0.2, 0.2, -0.1];
const SLIP = 0.01; // n l lost per reading
const QUIET = 0.001;
const FAN = 0.5; // louder than the wire
/** The reading that "Fill in 6 readings" spoils. */
const SPOILED = 1;

/** One pluck: the note the wire gives, the length the student writes down, and the noise in the room. */
export function demoPluck(trueCm: number, reading: number, f: DemoFaults, tryIndex = 0): { hz: number; typedCm: number; noise: number } {
  const k = DEMO_K * (f.slipping ? 1 - SLIP * reading : 1);
  const soundingCm = trueCm + SET_OFF_CM[reading % SET_OFF_CM.length]!;
  return {
    hz: (k / (soundingCm / 100)) * (f.touched ? 2 : 1),
    typedCm: trueCm + (f.misread ? MISREAD_CM : 0),
    // The first pluck gets through, then the noise starts: too few clear plucks, so the reading is marked.
    noise: f.noisy && tryIndex > 0 ? FAN : QUIET,
  };
}

/** The sound of a pluck in a room, starting with the note. */
export function demoSound(p: { hz: number; noise: number }, sampleRate: number, rnd: () => number = Math.random): Float32Array<ArrayBuffer> {
  const out = pluckSound(p.hz, sampleRate, 1.4, rnd);
  for (let i = 0; i < out.length; i++) out[i] = Math.max(-1, Math.min(1, out[i]! + p.noise * (rnd() * 2 - 1)));
  return out;
}

const ROOM_DB = -65;

/** Feeds one sound through the detector, as the microphone loop would. */
function hear(sound: Float32Array, sampleRate: number): number | null {
  const catcher = createPluckCatcher(ROOM_DB);
  const lead = BLOCK; // silence before the pluck
  const tape = new Float32Array(lead + sound.length);
  tape.set(sound, lead);
  for (let end = BLOCK; end <= tape.length; end += Math.round(sampleRate / 30)) {
    const block = tape.subarray(end - BLOCK, end);
    const e = catcher.push(end / sampleRate, levelDb(block.subarray(-1024)), pitch(block, sampleRate));
    if (e && e.kind !== 'start') return e.kind === 'clear' ? e.hz : null;
  }
  return null;
}

/** The whole set, one reading at a time, so a screen can show it grow. */
export function* demoSteps(f: DemoFaults, sampleRate: number, rnd: () => number = Math.random): Generator<{ reading: SonometerReading; sound: Float32Array<ArrayBuffer> }> {
  let s = startSession();
  while (s.readings.length < DEMO_LENGTHS) {
    const i = s.readings.length;
    const one = i === SPOILED ? f : { touched: false, misread: false, noisy: false, slipping: f.slipping };
    const trueCm = PLAN_CM[i]!;
    let sound = new Float32Array(0);
    for (let t = 0; t < MAX_TRIES && s.readings.length === i; t++) {
      const p = demoPluck(trueCm, i, one, t);
      const x = demoSound(p, sampleRate, rnd);
      if (t === 0) sound = x;
      s = session(s, { type: 'pluck', hz: hear(x, sampleRate), cm: p.typedCm });
    }
    const reading = s.readings[i];
    if (!reading) return; // the detector heard nothing at all: stop rather than loop
    yield { reading, sound };
  }
}

export function demoReadings(f: DemoFaults, sampleRate: number, rnd: () => number = Math.random): SonometerReading[] {
  return [...demoSteps(f, sampleRate, rnd)].map((s) => s.reading);
}
