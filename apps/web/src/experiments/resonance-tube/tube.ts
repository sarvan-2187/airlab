// What the student types in Setup and the four lengths they read. Pure.
import type { TubeMark, TubeRun, TubeSetup } from '@airlab/physics/experiments/resonance-tube';

export type SetupText = { hz: string; tempC: string; diameterCm: string; from: 'phone' | 'fork' };
export type SetupField = 'hz' | 'tempC' | 'diameterCm';

/** The usual fork set. */
export const FORKS = [256, 288, 320, 341.3, 384, 426.7, 480, 512] as const;
export const FIRST_SETUP: SetupText = { hz: '512', tempC: '30', diameterCm: '4.0', from: 'phone' };

const RANGE: Record<SetupField, [number, number]> = { hz: [200, 1000], tempC: [0, 50], diameterCm: [1, 10] };
const LENGTH_CM: [number, number] = [1, 200];

/** A typed number inside the range, or null. */
function num(text: string, [min, max]: [number, number]): number | null {
  const s = text.trim().replace(',', '.');
  if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const v = Number(s);
  return v >= min && v <= max ? v : null;
}

export const readField = (key: SetupField, text: string) => num(text, RANGE[key]);
/** Typed centimetres to metres, or null. */
export function readLength(text: string): number | null {
  const cm = num(text, LENGTH_CM);
  return cm === null ? null : cm / 100;
}
/** A tap on − or +: one step from what is typed, or from `start` when nothing is, kept in range. */
export function nudge(text: string, range: SetupField | 'length', by: number, start: number, digits = 1): string {
  const [min, max] = range === 'length' ? LENGTH_CM : RANGE[range];
  const v = num(text, [min, max]);
  return (v === null ? start : Math.max(min, Math.min(max, v + by))).toFixed(digits);
}

export function readSetup(s: SetupText): { ok: true; setup: TubeSetup } | { ok: false; bad: SetupField[] } {
  const hz = readField('hz', s.hz);
  const tempC = readField('tempC', s.tempC);
  const d = readField('diameterCm', s.diameterCm);
  if (hz !== null && tempC !== null && d !== null) return { ok: true, setup: { hz, tempC, diameterM: d / 100 } };
  return { ok: false, bad: [...(hz === null ? (['hz'] as const) : []), ...(tempC === null ? (['tempC'] as const) : []), ...(d === null ? (['diameterCm'] as const) : [])] };
}

/** First falling, first rising, second falling, second rising. */
export type Step = 0 | 1 | 2 | 3;
export const STEPS = [0, 1, 2, 3] as const;
export type Readings = { marks: (TubeMark | null)[]; step: Step | 'done' };
export type Action = { type: 'save'; mark: TubeMark } | { type: 'redo'; step: Step } | { type: 'finish' } | { type: 'clear' };

export const EMPTY: Readings = { marks: [null, null, null, null], step: 0 };

export function readings(r: Readings, a: Action): Readings {
  const put = (step: Step, mark: TubeMark | null) => r.marks.map((m, i) => (i === step ? mark : m));
  switch (a.type) {
    case 'save': {
      if (r.step === 'done') return r;
      const marks = put(r.step, a.mark);
      return { marks, step: STEPS.find((s) => marks[s] === null) ?? 'done' };
    }
    case 'redo':
      return { marks: put(a.step, null), step: a.step };
    case 'finish':
      return { ...r, step: 'done' };
    case 'clear':
      return EMPTY;
  }
}

const kept = (marks: (TubeMark | null)[]) => marks.filter((m) => m !== null);
export const runOf = (r: Readings): TubeRun => ({ first: kept(r.marks.slice(0, 2)), second: kept(r.marks.slice(2)) });
export const countOf = (r: Readings) => kept(r.marks).length;

/** Lengths belong to one frequency: with another tone they are another run. */
export const retone = (r: Readings, from: SetupText, to: SetupText): Readings => (readField('hz', from.hz) === readField('hz', to.hz) ? r : EMPTY);

const FAR_M = 0.02; // tune: two readings of one point agree far better than this

/** A length that looks like a slip, to ask about before saving it. */
export function askAgain(r: Readings, lengthM: number): 'order' | 'far' | null {
  if (r.step === 'done') return null;
  const partner = r.marks[r.step ^ 1];
  if (partner && Math.abs(partner.lengthM - lengthM) > FAR_M) return 'far';
  const first = runOf(r).first;
  return r.step >= 2 && first.length > 0 && lengthM <= Math.max(...first.map((m) => m.lengthM)) ? 'order' : null;
}
