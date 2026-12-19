// The run being typed, kept on this phone until the tab closes, so a reload or
// a locked screen does not lose it.
import { MATERIALS } from './wire';
import type { SetupText } from './wire';
import type { Row } from './table';

export type Draft = { setup: SetupText; rows: Row[] };

const KEY = 'airlab.ohms-law.draft';

const texts = (x: unknown, keys: string[]) => typeof x === 'object' && x !== null && keys.every((k) => typeof (x as Record<string, unknown>)[k] === 'string');

export function isSetup(x: unknown): x is SetupText {
  if (!texts(x, ['lengthCm', 'diameterMm', 'lcI', 'lcV', 'material', 'unit'])) return false;
  const s = x as SetupText;
  return MATERIALS.includes(s.material) && (s.unit === 'A' || s.unit === 'mA');
}
export const isRows = (x: unknown): x is Row[] => Array.isArray(x) && x.every((r) => texts(r, ['v', 'i']));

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
    return d && isSetup(d.setup) && isRows(d.rows) ? { setup: d.setup, rows: d.rows } : null;
  } catch {
    return null;
  }
}
