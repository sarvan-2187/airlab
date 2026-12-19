// What a saved run keeps, so it can be reopened and corrected, and the list of
// the student's other wires.
import type { ExpRun } from '@airlab/contracts';
import type { OhmsResult } from '@airlab/physics/experiments/ohms-law';
import { isRows, isSetup } from './draft';
import type { Draft } from './draft';
import type { SetupText } from './wire';
import type { Row } from './table';

type Inputs = ExpRun['inputs'];

export const toInputs = (setup: SetupText, rows: Row[]): Inputs => ({ ...setup, rows: JSON.stringify(rows) });

/** Null for a damaged run. */
export function fromInputs(inputs: Inputs): Draft | null {
  const { rows: text, ...setup } = inputs;
  try {
    const rows: unknown = JSON.parse(String(text));
    return isSetup(setup) && isRows(rows) ? { setup, rows } : null;
  } catch {
    return null;
  }
}

const WIRES_SHOWN = 3;

/** The newest other runs with a result. Demo runs and real ones never share a list. Expects newest first. */
export function otherWires(runs: ExpRun[], thisId: string, demo: boolean): ExpRun<OhmsResult>[] {
  return runs.filter((r): r is ExpRun<OhmsResult> => r.id !== thisId && r.demo === demo && typeof (r.result as OhmsResult | undefined)?.ohms === 'number' && fromInputs(r.inputs) !== null).slice(0, WIRES_SHOWN);
}
