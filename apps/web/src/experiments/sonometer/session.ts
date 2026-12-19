// The readings as the student goes: one length, up to five plucks, three clear
// ones to close it. Pure, so redoing and bad plucks can be tested without sound.
import type { SonometerReading } from '@airlab/physics/experiments/sonometer';

export const MIN_CM = 10;
export const MAX_CM = 100;
export const CLEAR_PLUCKS = 3;
export const MAX_TRIES = 5;
// Long and short mixed: in order, a slipping weight and a steady misreading look the same.
export const PLAN_CM = [50, 30, 60, 40, 25, 45, 35, 55];

export type Session = {
  lengthCm: string; // as typed
  plucks: number[]; // clear plucks of the reading being taken, Hz
  tries: number;
  readings: SonometerReading[];
  redo: number | null;
  /** What the last pluck led to, for the line on screen. */
  last: { kind: 'none' } | { kind: 'clear' } | { kind: 'unclear' } | { kind: 'saved'; index: number } | { kind: 'nothing' };
};

export type Action =
  | { type: 'length'; cm: string }
  /** hz: null for a pluck with no clear note. cm: the length written down, when it is not the one on screen (the demo's misread length). */
  | { type: 'pluck'; hz: number | null; cm?: number }
  /** Listening starts or stops: an unfinished reading is dropped, and so is the line about the last one. */
  | { type: 'listen' }
  | { type: 'stop' }
  | { type: 'redo'; index: number }
  | { type: 'remove'; index: number }
  | { type: 'load'; readings: SonometerReading[] };

/** A typed length in cm, or null if it is not a number from 10 to 100. */
export function parseLength(text: string): number | null {
  const s = text.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const cm = Number(s);
  return cm >= MIN_CM && cm <= MAX_CM ? cm : null;
}

export function nextLengthCm(readings: SonometerReading[]): number {
  return PLAN_CM.find((cm) => !readings.some((r) => Math.abs(r.lengthM * 100 - cm) < 0.5)) ?? PLAN_CM[0]!;
}

export const startSession = (readings: SonometerReading[] = []): Session => ({
  lengthCm: String(nextLengthCm(readings)),
  plucks: [],
  tries: 0,
  readings,
  redo: null,
  last: { kind: 'none' },
});

const toText = (lengthM: number) => String(Number((lengthM * 100).toFixed(1)));

export function session(s: Session, a: Action): Session {
  switch (a.type) {
    case 'length':
      return { ...s, lengthCm: a.cm, plucks: [], tries: 0, last: { kind: 'none' } };
    case 'listen':
    case 'stop':
      return { ...s, plucks: [], tries: 0, last: { kind: 'none' } };
    case 'load':
      return startSession(a.readings);
    case 'redo': {
      const r = s.readings[a.index];
      return r ? { ...s, lengthCm: toText(r.lengthM), plucks: [], tries: 0, redo: a.index, last: { kind: 'none' } } : s;
    }
    case 'remove':
      return { ...startSession(s.readings.filter((_, i) => i !== a.index)) };
    case 'pluck': {
      const cm = a.cm ?? parseLength(s.lengthCm);
      if (cm === null) return s;
      const plucks = a.hz === null ? s.plucks : [...s.plucks, a.hz];
      const tries = s.tries + 1;
      if (plucks.length < CLEAR_PLUCKS && tries < MAX_TRIES) return { ...s, plucks, tries, last: { kind: a.hz === null ? 'unclear' : 'clear' } };
      if (plucks.length === 0) return { ...s, plucks: [], tries: 0, last: { kind: 'nothing' } };
      const reading = { lengthM: cm / 100, plucksHz: plucks, tries };
      const index = s.redo ?? s.readings.length;
      const readings = [...s.readings];
      readings[index] = reading;
      return { ...startSession(readings), last: { kind: 'saved', index } };
    }
  }
}
