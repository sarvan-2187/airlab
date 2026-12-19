// What the student types about the wire and the meters, and what it means in SI.
import { parseReading } from '../../components/exp/readings';
import { BOOK_RHO } from '@airlab/physics/experiments/ohms-law';
import type { LeastCounts, Material, OhmsWire } from '@airlab/physics/experiments/ohms-law';
import type { Unit } from './table';

export type SetupText = { lengthCm: string; diameterMm: string; material: Material; unit: Unit; lcI: string; lcV: string };
export type Run = { wire: OhmsWire; lc: LeastCounts; unit: Unit };

export const MATERIALS: Material[] = [...(Object.keys(BOOK_RHO) as Material[]), 'unknown'];

/** The size is left empty so nobody measures one wire and works out another. The least counts are the usual school ones. */
export const blankSetup = (): SetupText => ({ lengthCm: '', diameterMm: '', material: 'unknown', unit: 'A', lcI: '0.02', lcV: '0.1' });

/** The same meters with the next wire. */
export const nextWire = (s: SetupText): SetupText => ({ ...s, lengthCm: '', diameterMm: '', material: 'unknown' });

const ABOVE_ZERO = 1e-6;
const maxLcI = (unit: Unit) => (unit === 'A' ? 1 : 1000);
export const maxLcText = (unit: Unit) => `${maxLcI(unit)} ${unit}`;

/** A number as a student would type it, without the crumbs of binary arithmetic. */
export const typed = (x: number) => String(Number(x.toPrecision(6)));

export function readSetup(s: SetupText): { ok: true; run: Run } | { ok: false; bad: Array<keyof SetupText> } {
  const length = parseReading(s.lengthCm, { min: 1, max: 2000 });
  const diameter = parseReading(s.diameterMm, { min: 0.05, max: 5 });
  const lcI = parseReading(s.lcI, { min: ABOVE_ZERO, max: maxLcI(s.unit) });
  const lcV = parseReading(s.lcV, { min: ABOVE_ZERO, max: 1 });
  if (length.ok && diameter.ok && lcI.ok && lcV.ok) {
    return {
      ok: true,
      run: {
        wire: { lengthM: length.value / 100, diameterM: diameter.value / 1000, material: s.material },
        lc: { v: lcV.value, i: s.unit === 'mA' ? lcI.value / 1000 : lcI.value },
        unit: s.unit,
      },
    };
  }
  const checks = { lengthCm: length, diameterMm: diameter, lcI, lcV };
  return { ok: false, bad: (Object.keys(checks) as Array<keyof typeof checks>).filter((k) => !checks[k].ok) };
}

/** Changes the ammeter's unit and takes its least count along: 0.02 A is 20 mA. */
export function withUnit(s: SetupText, unit: Unit): SetupText {
  if (unit === s.unit) return s;
  const lc = parseReading(s.lcI, { min: 0, max: Infinity });
  return { ...s, unit, lcI: lc.ok ? typed(unit === 'mA' ? lc.value * 1000 : lc.value / 1000) : s.lcI };
}

/** The next division a meter is made with: 1, 2, 5, 10, 20, 50 and so on. */
export function nudgeLc(text: string, by: 1 | -1): string {
  const now = parseReading(text, { min: ABOVE_ZERO, max: 1000 });
  if (!now.ok) return '0.1';
  const steps = [-3, -2, -1, 0, 1, 2].flatMap((p) => [1, 2, 5].map((m) => m * 10 ** p));
  const next = by > 0 ? steps.find((x) => x > now.value * 1.001) : steps.reverse().find((x) => x < now.value * 0.999);
  return typed(next ?? now.value);
}
