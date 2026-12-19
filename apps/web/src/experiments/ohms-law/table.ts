// The typed readings. Pure: every key press goes through table(), so the rows
// are tested without a browser. Text stays exactly as typed.
import { parseReading } from '../../components/exp/readings';
import type { ReadingColumn } from '../../components/exp/readings';
import type { OhmsReading } from '@airlab/physics/experiments/ohms-law';

export type Unit = 'A' | 'mA';
export type Row = { v: string; i: string };
export type Table = { rows: Row[]; removed: { at: number; row: Row } | null };
export type Action =
  | { type: 'edit'; at: number; col: keyof Row; text: string }
  | { type: 'remove'; at: number }
  | { type: 'undo' }
  | { type: 'tidy' }
  | { type: 'clear' };

export const V_RANGE = { min: 0, max: 30 };
export const I_RANGE: Record<Unit, Pick<ReadingColumn, 'min' | 'max'>> = { A: { min: 0, max: 10 }, mA: { min: 0, max: 5000 } };

const EMPTY: Row = { v: '', i: '' };
const isEmpty = (r: Row | undefined) => r !== undefined && r.v.trim() === '' && r.i.trim() === '';

/** There is always an empty row at the end, so the keyboard's Next has somewhere to go. */
function open(rows: Row[]): Row[] {
  const last = rows[rows.length - 1];
  return !last || (last.v.trim() !== '' && last.i.trim() !== '') ? [...rows, EMPTY] : rows;
}

export const startTable = (rows: Row[] = []): Table => ({ rows: open(rows), removed: null });

export function table(t: Table, a: Action): Table {
  switch (a.type) {
    case 'edit':
      return startTable(t.rows.map((r, k) => (k === a.at ? { ...r, [a.col]: a.text } : r)));
    case 'remove': {
      const row = t.rows[a.at];
      if (!row) return t;
      return { rows: open(t.rows.filter((_, k) => k !== a.at)), removed: isEmpty(row) ? null : { at: a.at, row } };
    }
    case 'undo': {
      if (!t.removed) return t;
      const rows = [...t.rows];
      rows.splice(t.removed.at, 0, t.removed.row);
      // Removing the only row left an empty one; with the row back there are not two.
      return startTable(isEmpty(rows[rows.length - 1]) && isEmpty(rows[rows.length - 2]) ? rows.slice(0, -1) : rows);
    }
    // Closes empty rows between readings, so the table and the result number them alike.
    case 'tidy':
      return startTable(t.rows.filter((r) => !isEmpty(r)));
    case 'clear':
      return startTable();
  }
}

/** One cell as a number. In mA a comma before three digits groups thousands: 1,200 is twelve hundred. */
export function readCell(r: Row, col: keyof Row, unit: Unit) {
  if (col === 'v') return parseReading(r.v, V_RANGE);
  return parseReading(unit === 'mA' ? r.i.replace(/^(\s*[1-9]),(\d{3}\s*)$/, '$1$2') : r.i, I_RANGE[unit]);
}

/** The first cell still to fill or correct in a row the student began, or null. */
export function firstGap(rows: Row[], unit: Unit): { at: number; col: keyof Row } | null {
  for (const [at, r] of rows.entries()) {
    if (isEmpty(r)) continue;
    if (!readCell(r, 'v', unit).ok) return { at, col: 'v' };
    if (!readCell(r, 'i', unit).ok) return { at, col: 'i' };
  }
  return null;
}

/** Complete rows in volts and amperes. `from[k]` is the row reading k was typed in. */
export function readingsOf(rows: Row[], unit: Unit): { readings: OhmsReading[]; from: number[] } {
  const readings: OhmsReading[] = [];
  const from: number[] = [];
  rows.forEach((r, at) => {
    const v = readCell(r, 'v', unit);
    const i = readCell(r, 'i', unit);
    if (!v.ok || !i.ok) return;
    readings.push({ v: v.value, i: unit === 'mA' ? i.value / 1000 : i.value });
    from.push(at);
  });
  return { readings, from };
}

/** A current below this is an ordinary one in amperes. */
const USUAL_A = 2;

/**
 * The first current no school circuit gives in amperes, as typed, or null.
 * Next to readings that are plainly in amperes it is a slip, not another unit.
 */
export function looksLikeMilliamps(rows: Row[], unit: Unit): string | null {
  if (unit === 'mA' || readingsOf(rows, 'A').readings.some((r) => r.i > 0 && r.i < USUAL_A)) return null;
  return rows.find((r) => parseReading(r.i, { min: I_RANGE.A.max + 1e-9, max: Infinity }).ok)?.i ?? null;
}

/** No wire on a lab bench has this much resistance. */
const TOO_MANY_OHMS = 300;

/** Amperes typed into a table set to mA make every V / I a thousand times too large. */
export function looksLikeAmperes(rows: Row[], unit: Unit): { x: string; ohms: number } | null {
  if (unit === 'A') return null;
  const { readings, from } = readingsOf(rows, unit);
  const flowing = readings.map((r, k) => ({ ohms: r.i > 0 ? r.v / r.i : 0, at: from[k]! })).filter((r) => r.ohms > 0);
  if (flowing.length === 0 || flowing.some((r) => r.ohms < TOO_MANY_OHMS)) return null;
  return { x: rows[flowing[0]!.at]!.i.trim(), ohms: Math.round(flowing[0]!.ohms) };
}
