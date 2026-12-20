// The optional theory inputs: hung mass in kg and wire mass per metre in g/m, as typed.
import type { Wire } from './working';

export type WireText = { massKg: string; gPerM: string };

/** A typed number from 0.1 to 10, or null. */
export function parseWire(text: string): number | null {
  const s = text.trim().replace(',', '.');
  if (!/^\d*\.?\d+$/.test(s)) return null;
  const v = Number(s);
  return v >= 0.1 && v <= 10 ? v : null;
}

export const sameWire = (a: Wire | undefined, b: Wire | undefined) => a?.massKg === b?.massKg && a?.massPerM === b?.massPerM;

/** A number as a student would type it, without the crumbs of binary arithmetic. */
export const typed = (x: number) => String(Number(x.toPrecision(6)));

/** A saved wire, back as typed. */
export const wireTextOf = (w: Wire | undefined): WireText => (w ? { massKg: typed(w.massKg), gPerM: typed(w.massPerM * 1000) } : { massKg: '', gPerM: '' });

/** Undefined when both are empty, 'bad' when only one is given or one does not read. */
export function wireFrom(w: WireText): Wire | undefined | 'bad' {
  if (w.massKg.trim() === '' && w.gPerM.trim() === '') return undefined;
  const massKg = parseWire(w.massKg);
  const gPerM = parseWire(w.gPerM);
  return massKg === null || gPerM === null ? 'bad' : { massKg, massPerM: gPerM / 1000 };
}
