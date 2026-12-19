// The demo's made-up circuit. Its readings go through the same table and the
// same analysis as typed ones; only the meters are simulated.
import { BOOK_RHO } from '@airlab/physics/experiments/ohms-law';
import type { SetupText } from './wire';
import type { Row } from './table';

export type DemoFaults = { zero: boolean; misread: boolean; diameter: boolean; heating: boolean; few: boolean };
export type Fault = keyof DemoFaults;
export const FAULTS: Fault[] = ['zero', 'misread', 'diameter', 'heating', 'few'];
export const NO_FAULTS: DemoFaults = { zero: false, misread: false, diameter: false, heating: false, few: false };

export const AMMETER_MAX = 0.6;
export const VOLTMETER_MAX = 3;
/** "Stop after 3 readings". */
export const FEW = 3;
export const DEMO_READINGS = 6;

const LC_I = 0.02;
const LC_V = 0.1;
const LEAST_A = 0.1;
const MOST_A = 0.5;
const ZERO_V = 0.3;
const MISREAD_V = 0.5;
const MISREAD_AT = 2;
// Copper gains 0.39% of its resistance for each degree. At the largest current this coil is 60 degrees hotter.
const COPPER_RISE = 0.0039 * 60;
const CONSTANTAN = { lengthCm: 80, diameterMm: 0.4 };
const COPPER = { lengthCm: 800, diameterMm: 0.2 };
/** How far each reading lands from the needle, in divisions: the same scatter every time, so the demo is repeatable. */
const SCATTER_V = [0.12, -0.2, 0.22, -0.14, 0.06, -0.08, 0.18];
const SCATTER_I = [-0.1, 0.16, 0.04, -0.2, 0.2];

/** One wire at a time: the wrong diameter belongs to the constantan wire, the heating to the copper one. A wrong zero would also hide the bend that heating makes. */
export function withFault(f: DemoFaults, fault: Fault, on: boolean): DemoFaults {
  const other: Partial<DemoFaults> = on && fault === 'heating' ? { diameter: false, zero: false } : on && (fault === 'diameter' || fault === 'zero') ? { heating: false } : {};
  return { ...f, ...other, [fault]: on };
}

export function demoSetup(f: DemoFaults): SetupText {
  const w = f.heating ? COPPER : CONSTANTAN;
  return {
    lengthCm: String(w.lengthCm),
    diameterMm: (f.diameter ? 0.5 : w.diameterMm).toFixed(2),
    material: f.heating ? 'copper' : 'constantan',
    unit: 'A',
    lcI: String(LC_I),
    lcV: String(LC_V),
  };
}

/** Where the needles stand, in volts and amperes, with the slider from 0 to 1. */
export function demoMeters(slider: number, f: DemoFaults): { v: number; i: number } {
  const w = f.heating ? COPPER : CONSTANTAN;
  const area = (Math.PI * (w.diameterMm / 1000) ** 2) / 4;
  const cold = (BOOK_RHO[f.heating ? 'copper' : 'constantan'] * w.lengthCm) / 100 / area;
  const i = LEAST_A + (MOST_A - LEAST_A) * slider;
  const ohms = f.heating ? cold * (1 + COPPER_RISE * (i / MOST_A) ** 2) : cold;
  return { i, v: i * ohms + (f.zero ? ZERO_V : 0) };
}

/** Read as a student reads: to half a division, and not quite straight on. */
function toHalf(x: number, lc: number, scatter: number): string {
  return (Math.round((x + scatter * lc) / (lc / 2)) * (lc / 2)).toFixed(2);
}

export function demoReading(slider: number, index: number, f: DemoFaults): Row {
  const m = demoMeters(slider, f);
  const wrong = f.misread && index === MISREAD_AT ? MISREAD_V : 0;
  return { v: toHalf(m.v + wrong, LC_V, SCATTER_V[index % SCATTER_V.length]!), i: toHalf(m.i, LC_I, SCATTER_I[index % SCATTER_I.length]!) };
}

/** "Fill in 6 readings", spread across the whole slider. */
export function demoRun(f: DemoFaults): Row[] {
  const n = f.few ? FEW : DEMO_READINGS;
  return Array.from({ length: n }, (_, k) => demoReading(k / (n - 1), k, f));
}
