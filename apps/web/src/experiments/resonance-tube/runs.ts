// What a saved run keeps, the unfinished run on this phone, and the list of the
// student's other tones.
import type { ExpRun } from '@airlab/contracts';
import type { TubeMark, TubeResult } from '@airlab/physics/experiments/resonance-tube';
import { readField } from './tube';
import type { Readings, SetupText } from './tube';

type Inputs = ExpRun['inputs'];
/** The run these lengths were saved as, so correcting them updates it instead of adding another. */
export type SavedAs = { id: string; key: string; note: string };
export type Draft = { setup: SetupText; readings: Readings; saved?: SavedAs };

const texts = (x: unknown, keys: string[]) => typeof x === 'object' && x !== null && keys.every((k) => typeof (x as Record<string, unknown>)[k] === 'string');

const isSetup = (x: unknown): x is SetupText => texts(x, ['hz', 'tempC', 'diameterCm', 'from']) && ['phone', 'fork'].includes((x as SetupText).from);

function isMark(x: unknown): x is TubeMark | null {
  if (x === null) return true;
  const m = x as Partial<TubeMark>;
  return typeof m === 'object' && typeof m.lengthM === 'number' && m.lengthM > 0 && (m.riseDb === null || typeof m.riseDb === 'number');
}

function isReadings(x: unknown): x is Readings {
  const r = x as Partial<Readings> | null;
  return typeof r === 'object' && r !== null && Array.isArray(r.marks) && r.marks.length === 4 && r.marks.every(isMark) && [0, 1, 2, 3, 'done'].includes(r.step as number);
}

export const toInputs = (setup: SetupText, readings: Readings): Inputs => ({ ...setup, readings: JSON.stringify(readings) });

/** Null for a damaged run. */
export function fromInputs(inputs: Inputs): Draft | null {
  const { readings: text, ...setup } = inputs;
  try {
    const readings: unknown = JSON.parse(String(text));
    return isSetup(setup) && isReadings(readings) ? { setup, readings } : null;
  } catch {
    return null;
  }
}

const TONES_SHOWN = 3;

/** The newest clean runs with other tones, one for each. Demo runs and real ones never share a list. Expects newest first. */
export function otherTones(runs: ExpRun[], thisId: string, demo: boolean, hz: number): ExpRun<TubeResult>[] {
  const seen = new Set([hz]);
  return runs
    .filter((run): run is ExpRun<TubeResult> => {
      const r = run.result as TubeResult | undefined;
      const draft = fromInputs(run.inputs);
      const tone = draft && readField('hz', draft.setup.hz);
      if (run.id === thisId || run.demo !== demo || !tone || seen.has(tone) || typeof r?.v !== 'number' || r.mistakes.length > 0) return false;
      seen.add(tone);
      return true;
    })
    .slice(0, TONES_SHOWN);
}

const KEY = 'airlab.resonance-tube.draft';

/** Kept until the tab closes, so a reload or a locked screen does not lose the run. */
export function saveDraft(d: Draft): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    // private mode or full storage: the run goes on without a draft
  }
}

export function loadDraft(): Draft | null {
  try {
    const d = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Partial<Draft> | null;
    if (!d || !isSetup(d.setup) || !isReadings(d.readings)) return null;
    return { setup: d.setup, readings: d.readings, ...(texts(d.saved, ['id', 'key', 'note']) ? { saved: d.saved } : {}) };
  } catch {
    return null;
  }
}
