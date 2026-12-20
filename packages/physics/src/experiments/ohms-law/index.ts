// Ohm's law and the resistivity of a wire. CBSE Class 12, Section A, experiment 1;
// NCERT kit manual, Class XII, E1. Pure, SI units.
// V = R I, so the slope of V against I is R. R = rho l / A, so rho = R A / l.
import type { ExpMistake } from '@airlab/contracts';

/** In rule order. The first that fires is the main mistake. */
export type OhmsMistakeId = 'too_few' | 'narrow_range' | 'outlier' | 'not_through_origin' | 'heating' | 'rho_suspect';
/** `reading` is the 0-based reading an outlier points at. */
export type OhmsMistake = ExpMistake<OhmsMistakeId> & { reading?: number };

export type Material = 'nichrome' | 'constantan' | 'manganin' | 'copper' | 'unknown';
/** Resistivity at 20 C, ohm m (HyperPhysics). Constantan and manganin are too close to tell apart. */
export const BOOK_RHO: Record<Exclude<Material, 'unknown'>, number> = { nichrome: 1.0e-6, constantan: 4.9e-7, manganin: 4.82e-7, copper: 1.68e-8 };

export type OhmsReading = { v: number; i: number }; // volts, amperes
/** Smallest divisions of the two meters, in volts and amperes. */
export type LeastCounts = { v: number; i: number };
export type OhmsWire = { lengthM: number; diameterM: number; material: Material };

export type OhmsRow = OhmsReading & {
  /** V / I, ohm; 0 when no current flowed. */
  ratio: number;
  /** Far off the line: kept in the table, left out of the line. */
  odd: boolean;
};

export type OhmsResult = {
  rows: OhmsRow[];
  used: number;
  /** Slope of the line, with its uncertainty from the scatter. */
  ohms: number | null;
  ohmsErr: number | null;
  /** The points spread too far to call them a line, though no one reading stands out. */
  scattered: boolean;
  /** Where the line cuts the V axis. */
  offsetV: number | null;
  ohmsPerM: number | null;
  areaM2: number;
  rho: number | null;
  rhoErr: number | null;
  bookRho: number | null;
  diffPercent: number | null;
  mistakes: OhmsMistake[];
};

export const OHMS_MIN_READINGS = 5;
const MIN_RANGE = 2; // tune: largest current over smallest
const ODD_TIMES = 3; // tune: times the middle distance from the line
const ODD_SHARE = 0.05; // tune: of the voltage on the line
const ODD_MIN_READINGS = 4; // with three points there is no telling which is wrong
const ZERO_DIVISIONS = 2; // tune: voltmeter least counts
const ZERO_SHARE = 0.05; // tune: of the largest voltage
const HEATING = 0.05; // tune: rise of V / I from the lower to the upper half
const RHO_OFF = 0.25; // tune
const SCATTERED = 0.1; // tune: uncertainty of the slope over the slope; careful runs stay near 0.02
/** Half a screw gauge's least count. */
const DIAMETER_ERR_M = 0.005e-3;

const mean = (a: number[]) => a.reduce((p, c) => p + c, 0) / a.length;
const sum = (a: OhmsReading[], f: (r: OhmsReading) => number) => a.reduce((p, r) => p + f(r), 0);

function median(a: number[]): number {
  const s = [...a].sort((p, q) => p - q);
  const h = s.length >> 1;
  return s.length % 2 ? s[h]! : (s[h - 1]! + s[h]!) / 2;
}

/** The middle of the slopes between every pair: one wrong reading hardly moves it. */
function steadyLine(p: OhmsReading[]): { slope: number; offset: number } | null {
  const slopes: number[] = [];
  p.forEach((a, j) => {
    for (const b of p.slice(j + 1)) if (a.i !== b.i) slopes.push((b.v - a.v) / (b.i - a.i));
  });
  if (slopes.length === 0) return null;
  const slope = median(slopes);
  return { slope, offset: median(p.map((r) => r.v - slope * r.i)) };
}

type Odd = { reading: number; offV: number };

function findOdd(readings: OhmsReading[], lc: LeastCounts): Odd[] {
  const out: Odd[] = [];
  const left = readings.map((r, reading) => ({ ...r, reading }));
  // Worst first, and never more than a third: past that there is no line to be off.
  while (left.length >= ODD_MIN_READINGS && out.length < Math.floor(readings.length / 3)) {
    const line = steadyLine(left);
    if (!line) break;
    const off = left.map((r) => r.v - line.slope * r.i - line.offset);
    const far = off.map(Math.abs);
    const worst = far.indexOf(Math.max(...far));
    const r = left[worst]!;
    const limit = Math.max(ODD_TIMES * median(far), ODD_SHARE * Math.abs(line.slope * r.i + line.offset), lc.v + Math.abs(line.slope) * lc.i);
    if (far[worst]! <= limit) break;
    out.push({ reading: r.reading, offV: off[worst]! });
    left.splice(worst, 1);
  }
  return out;
}

/** The readings far off the line, 0-based. The live table marks these as they are typed. */
export function oddReadings(readings: OhmsReading[], lc: LeastCounts): number[] {
  return findOdd(readings, lc)
    .map((o) => o.reading)
    .sort((a, b) => a - b);
}

type Line = { slope: number; offset: number; slopeErr: number; offsetErr: number; left: number };

function fit(p: OhmsReading[]): Line | null {
  if (p.length < 2) return null;
  const mi = mean(p.map((r) => r.i));
  const mv = mean(p.map((r) => r.v));
  const ii = sum(p, (r) => (r.i - mi) ** 2);
  // Equal currents, apart from rounding: no slope.
  if (ii <= 1e-12 * p.length * mi * mi || ii === 0) return null;
  const slope = sum(p, (r) => (r.i - mi) * (r.v - mv)) / ii;
  const offset = mv - slope * mi;
  const left = sum(p, (r) => (r.v - slope * r.i - offset) ** 2);
  const sd = p.length > 2 ? Math.sqrt(left / (p.length - 2)) : 0;
  return { slope, offset, slopeErr: sd / Math.sqrt(ii), offsetErr: sd * Math.sqrt(1 / p.length + (mi * mi) / ii), left };
}

/** What a bending line V = a I + b I^3 leaves unexplained. A wire that warms up bends; a wrong zero only shifts. */
function leftByBend(p: OhmsReading[]): number {
  const i2 = sum(p, (r) => r.i ** 2);
  const i4 = sum(p, (r) => r.i ** 4);
  const i6 = sum(p, (r) => r.i ** 6);
  const v1 = sum(p, (r) => r.v * r.i);
  const v3 = sum(p, (r) => r.v * r.i ** 3);
  const det = i2 * i6 - i4 * i4;
  if (det <= 0) return Infinity;
  const a = (v1 * i6 - v3 * i4) / det;
  const b = (v3 * i2 - v1 * i4) / det;
  return sum(p, (r) => (r.v - a * r.i - b * r.i ** 3) ** 2);
}

/** Rise of V / I from the lower to the upper half of the currents, when it is more than the meters could cause. */
function rise(p: OhmsReading[], lc: LeastCounts): number | null {
  const half = p.length >> 1;
  if (half < 2) return null;
  const byCurrent = [...p].sort((a, b) => a.i - b.i);
  const part = (h: OhmsReading[]) => {
    const v = mean(h.map((r) => r.v));
    const i = mean(h.map((r) => r.i));
    // Read to half a division, so out by a quarter of one.
    return { ohms: sum(h, (r) => r.v * r.i) / sum(h, (r) => r.i ** 2), err: Math.hypot(lc.v / 4 / v, lc.i / 4 / i) / Math.sqrt(h.length) };
  };
  const low = part(byCurrent.slice(0, half));
  const high = part(byCurrent.slice(-half));
  const up = high.ohms / low.ohms - 1;
  return up > HEATING + 2 * Math.hypot(low.err, high.err) ? up : null;
}

const areaOf = (w: OhmsWire) => (Math.PI * w.diameterM ** 2) / 4;
const bookOf = (m: Material) => (m === 'unknown' ? null : BOOK_RHO[m]);

/** What the wire should measure, from its size and material. Null when the material is unknown. */
export function expectedOhms(wire: OhmsWire): number | null {
  const rho = bookOf(wire.material);
  return rho === null ? null : (rho * wire.lengthM) / areaOf(wire);
}

/** The line, the resistance and resistivity it gives, and the mistakes. Nothing typed is ever changed: odd readings are marked and left out of the line. */
export function analyseOhms(readings: OhmsReading[], wire: OhmsWire, lc: LeastCounts): OhmsResult {
  const odd = findOdd(readings, lc);
  const rows = readings.map((r, k) => ({ ...r, ratio: r.i === 0 ? 0 : r.v / r.i, odd: odd.some((o) => o.reading === k) }));
  const used = rows.filter((r) => !r.odd);
  const mistakes: OhmsMistake[] = [];

  if (readings.length < OHMS_MIN_READINGS) mistakes.push({ id: 'too_few', severity: 'strong', value: readings.length });

  // Every reading taken counts towards the range, marked or not.
  const currents = readings.map((r) => r.i);
  const least = Math.min(...currents);
  const range = readings.length > 1 && least > 0 ? Math.max(...currents) / least : null;
  if (range !== null && range < MIN_RANGE) mistakes.push({ id: 'narrow_range', severity: 'warn', value: range });

  for (const o of odd) mistakes.push({ id: 'outlier', severity: 'strong', value: o.offV, reading: o.reading });

  const line = fit(used);
  const ohms = line && line.slope > 0 ? line.slope : null;
  if (line && ohms !== null) {
    const top = Math.max(...used.map((r) => r.v));
    const up = rise(used, lc);
    const bends = up !== null && leftByBend(used) < line.left;
    const off = Math.abs(line.offset);
    if (!bends && off > Math.max(ZERO_DIVISIONS * lc.v, ZERO_SHARE * top) && off > 2 * line.offsetErr) {
      mistakes.push({ id: 'not_through_origin', severity: 'warn', value: line.offset });
    }
    if (bends) mistakes.push({ id: 'heating', severity: 'warn', value: up * 100 });
  }

  const areaM2 = areaOf(wire);
  const bookRho = bookOf(wire.material);
  const rho = ohms === null ? null : (ohms * areaM2) / wire.lengthM;
  const diffPercent = rho === null || bookRho === null ? null : (rho / bookRho - 1) * 100;
  if (diffPercent !== null && Math.abs(diffPercent) > RHO_OFF * 100) mistakes.push({ id: 'rho_suspect', severity: 'warn', value: diffPercent });

  return {
    rows,
    used: used.length,
    ohms,
    // Two points always fit a line perfectly, so they say nothing about its uncertainty.
    ohmsErr: ohms === null || used.length < 3 ? null : line!.slopeErr,
    scattered: ohms !== null && used.length > 2 && line!.slopeErr / ohms > SCATTERED,
    offsetV: ohms === null ? null : line!.offset,
    ohmsPerM: ohms === null ? null : ohms / wire.lengthM,
    areaM2,
    rho,
    // The diameter is squared, so its share counts twice.
    rhoErr: rho === null || used.length < 3 ? null : rho * Math.hypot(line!.slopeErr / ohms!, (2 * DIAMETER_ERR_M) / wire.diameterM),
    bookRho,
    diffPercent,
    mistakes,
  };
}
