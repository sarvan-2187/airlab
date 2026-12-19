// Sonometer, the law of length: at constant tension n l is constant.
// NCERT Laboratory Manual Physics XI, Experiment 15. Pure, SI units.
// n = (1/2l) sqrt(T/m), so n l = half the root of T/m.
import type { ExpMistake } from '@airlab/contracts';
import { LOCAL_G } from '../../twin';

/** In rule order. The first that fires is the main mistake. */
export type SonometerMistakeId = 'pitch_unclear' | 'too_few_lengths' | 'octave_jump' | 'outlier_length' | 'narrow_range' | 'tension_drift';
/** `reading` is the 0-based row, for the three rules about one reading. */
export type SonometerMistake = ExpMistake<SonometerMistakeId> & { reading?: number };

/** One wire length. plucksHz holds the clear plucks only; tries counts every pluck. */
export type SonometerReading = { lengthM: number; plucksHz: number[]; tries: number };

export type SonometerRow = {
  lengthM: number;
  nHz: number;
  /** (highest - lowest) / median of the plucks. */
  spread: number;
  invL: number; // 1/m
  nl: number; // Hz m
  /** Set when the reading is left out of the mean, with the rule that marked it. */
  mark?: SonometerMistakeId;
};

export type SonometerResult = {
  rows: SonometerRow[];
  used: number;
  /** Different lengths measured. */
  lengths: number;
  nl: number | null; // mean over the used rows, Hz m
  nlSd: number | null;
  /** Slope of n against 1/l, line through the origin, Hz m. */
  slope: number | null;
  /** Where a free line cuts the n axis, Hz. */
  interceptHz: number | null;
  missesOrigin: boolean;
  tensionN: number | null;
  theoryNl: number | null;
  diffPercent: number | null;
  mistakes: SonometerMistake[];
};

export const SONOMETER_MIN_LENGTHS = 5;
const MIN_CLEAR_PLUCKS = 2;
const MAX_SPREAD = 0.02; // tune: plucks of one wire agree far better than this
const OVERTONES = [2, 3]; // an overtone is never below the main note
const OVERTONE_TOLERANCE = 0.05; // tune: 5% of the multiple
const OUTLIER = 0.05; // tune: 5% is 2.5 cm on a 50 cm wire
const MIN_RANGE = 1.6; // tune: closer lengths cannot show a straight line
const DRIFT = 0.03; // tune
const DRIFT_STEADY = 0.8; // tune: correlation with the order of readings
const ORIGIN = 0.03; // tune: a 2 cm error in every length gives about 4%

const mean = (a: number[]) => a.reduce((p, c) => p + c, 0) / a.length;

function median(a: number[]): number {
  const s = [...a].sort((p, q) => p - q);
  const h = s.length >> 1;
  return s.length % 2 ? s[h]! : (s[h - 1]! + s[h]!) / 2;
}

function line(x: number[], y: number[]): { slope: number; intercept: number; r: number } {
  const mx = mean(x);
  const my = mean(y);
  let xy = 0;
  let xx = 0;
  let yy = 0;
  x.forEach((v, i) => {
    xy += (v - mx) * (y[i]! - my);
    xx += (v - mx) ** 2;
    yy += (y[i]! - my) ** 2;
  });
  const slope = xx > 0 ? xy / xx : 0;
  return { slope, intercept: my - slope * mx, r: xx > 0 && yy > 0 ? xy / Math.sqrt(xx * yy) : 0 };
}

const isOvertone = (times: number) => OVERTONES.some((h) => Math.abs(times / h - 1) <= OVERTONE_TOLERANCE);

/**
 * The n l most readings agree on. A middle value taken over everything would
 * fall between the two groups when half the readings are overtones, so find the
 * group first. Two readings that agree on a lower note beat it: a wire can
 * sound too high an overtone, never a note below its own.
 */
function middleNl(nl: number[]): number {
  const middle = [...nl].sort((p, q) => p - q)[(nl.length - 1) >> 1]!;
  const lower = nl.filter((x) => isOvertone(middle / x));
  return median(lower.length >= 2 ? lower : nl.filter((x) => !isOvertone(x / middle)));
}

/** Works out n l for every reading, its mean, the graph's line and the mistakes. Nothing is ever corrected; wrong readings are marked and left out of the mean. */
export function analyseSonometer(readings: SonometerReading[], wire?: { massKg: number; massPerM: number }): SonometerResult {
  const heard = readings.filter((r) => r.plucksHz.length > 0 && r.lengthM > 0);
  const rows: SonometerRow[] = heard.map(({ lengthM, plucksHz }) => {
    const nHz = median(plucksHz);
    return { lengthM, nHz, spread: (Math.max(...plucksHz) - Math.min(...plucksHz)) / nHz, invL: 1 / lengthM, nl: nHz * lengthM };
  });
  const mistakes: SonometerMistake[] = [];

  rows.forEach((row, reading) => {
    const clear = heard[reading]!.plucksHz.length;
    if (clear >= MIN_CLEAR_PLUCKS && row.spread <= MAX_SPREAD) return;
    row.mark = 'pitch_unclear';
    mistakes.push({ id: 'pitch_unclear', severity: 'strong', value: clear < MIN_CLEAR_PLUCKS ? clear : row.spread * 100, reading });
  });

  // To the millimetre, so 0.5 typed twice is one length.
  const lengths = new Set(rows.map((r) => Math.round(r.lengthM * 1000))).size;
  if (lengths < SONOMETER_MIN_LENGTHS) mistakes.push({ id: 'too_few_lengths', severity: 'strong', value: lengths });

  // With two readings there is no telling which one is wrong.
  const clearNl = rows.filter((r) => !r.mark).map((r) => r.nl);
  const mid = clearNl.length >= 3 ? middleNl(clearNl) : null;
  if (mid !== null) {
    const outliers: SonometerMistake[] = [];
    rows.forEach((row, reading) => {
      if (row.mark) return;
      const times = row.nl / mid;
      if (isOvertone(times)) {
        row.mark = 'octave_jump';
        mistakes.push({ id: 'octave_jump', severity: 'strong', value: times, reading });
      } else if (Math.abs(times - 1) > OUTLIER) {
        row.mark = 'outlier_length';
        outliers.push({ id: 'outlier_length', severity: 'warn', value: (times - 1) * 100, reading });
      }
    });
    mistakes.push(...outliers);
  }

  const used = rows.filter((r) => !r.mark);
  const usedL = used.map((r) => r.lengthM);
  const usedNl = used.map((r) => r.nl);
  // Every length measured counts: a student who spread them out should not be told to, because one was marked.
  const allL = rows.map((r) => r.lengthM);
  const range = rows.length > 1 ? Math.max(...allL) / Math.min(...allL) : null;
  if (range !== null && range < MIN_RANGE) mistakes.push({ id: 'narrow_range', severity: 'warn', value: range });

  const nl = used.length > 1 ? mean(usedNl) : null;
  if (nl !== null && used.length >= 3) {
    const order = line(used.map((r) => rows.indexOf(r)), usedNl);
    const change = (order.slope * (rows.indexOf(used[used.length - 1]!) - rows.indexOf(used[0]!))) / nl;
    // A length error moves n l with the length, not with the order of readings.
    const withLength = Math.abs(line(usedL, usedNl).r);
    if (Math.abs(change) > DRIFT && Math.abs(order.r) >= DRIFT_STEADY && Math.abs(order.r) >= withLength) {
      mistakes.push({ id: 'tension_drift', severity: 'warn', value: change * 100 });
    }
  }

  const x = used.map((r) => r.invL);
  const n = used.map((r) => r.nHz);
  const slope = nl === null ? null : x.reduce((s, v, i) => s + v * n[i]!, 0) / x.reduce((s, v) => s + v * v, 0);
  const interceptHz = used.length >= 3 && new Set(usedL).size > 1 ? line(x, n).intercept : null;

  const tensionN = wire ? wire.massKg * LOCAL_G : null;
  const theoryNl = wire && tensionN !== null ? 0.5 * Math.sqrt(tensionN / wire.massPerM) : null;
  return {
    rows,
    used: used.length,
    lengths,
    nl,
    nlSd: nl === null ? null : Math.sqrt(usedNl.reduce((s, v) => s + (v - nl) ** 2, 0) / (used.length - 1)),
    slope,
    interceptHz,
    missesOrigin: interceptHz !== null && Math.abs(interceptHz) > ORIGIN * Math.max(...n),
    tensionN,
    theoryNl,
    diffPercent: nl !== null && theoryNl !== null ? (nl / theoryNl - 1) * 100 : null,
    mistakes,
  };
}
