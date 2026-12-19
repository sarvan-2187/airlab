import type { ExpMistake } from '@airlab/contracts';

export const RULE_ORDER = [
  'zero_error_sign', 'lc_wrong', 'msr_misread', 'vsc_misread', 'no_zero_correction', 'too_few_trials',
] as const;
export type VernierMistakeId = (typeof RULE_ORDER)[number];
export type VernierMistake = ExpMistake<VernierMistakeId>;
export const VERNIER_MIN_READINGS = 3; // tune: a single outlier can dominate a pair
const MM_PER_M = 1000;
const EPSILON_MM = 1e-8; // tune: ignore decimal round-off only, far below a scale division
const equal = (aMm: number, bMm: number) => Math.abs(aMm - bMm) < EPSILON_MM;

export type Scale = { msrMm: number; vsc: number };
export type Reference = Scale & { zeroErrorMm: number; lcMm: number };
export type Entry = Reference & { vernierMm: number; observedMm: number; correctedMm: number };
/** The real instrument supplies the scale marks. Only a simulation knows them independently. */
export type Trial = Scale & { student?: Partial<Entry> };
export type CheckedTrial = Entry & {
  student: Partial<Entry>;
  checks: Partial<Record<keyof Entry, boolean>>;
  mistakes: VernierMistake[];
};

export function leastCountMm(mainDivisionMm: number, vernierDivisions: number) {
  if (!Number.isFinite(mainDivisionMm) || mainDivisionMm <= 0 || !Number.isInteger(vernierDivisions) || vernierDivisions < 2) {
    throw new RangeError('Invalid vernier scale');
  }
  return mainDivisionMm / vernierDivisions;
}

/** NCERT Fig. E 1.2. Left of zero, count back from the end of the vernier. */
export function zeroFromClosedMm(side: 'left' | 'aligned' | 'right', vsc: number, divisions: number) {
  const lcMm = leastCountMm(1, divisions);
  if (side === 'aligned') return 0;
  return (side === 'left' ? vsc - divisions : vsc) * lcMm;
}

export function reading(msrMm: number, vsc: number, lcMm: number, zeroErrorMm: number): Entry {
  if (![msrMm, vsc, lcMm, zeroErrorMm].every(Number.isFinite) || lcMm <= 0) throw new RangeError('Invalid reading');
  const vernierM = vsc * lcMm / MM_PER_M;
  const observedM = msrMm / MM_PER_M + vernierM;
  const correctedM = observedM - zeroErrorMm / MM_PER_M;
  return { msrMm, vsc, lcMm, zeroErrorMm, vernierMm: vernierM * MM_PER_M,
    observedMm: observedM * MM_PER_M, correctedMm: correctedM * MM_PER_M };
}

/** A wrong answer always gets a cross. Assign a cause only when the numbers support it. */
export function checkTrial(student: Partial<Entry>, truth: Reference): CheckedTrial {
  const { msrMm, vsc, lcMm, zeroErrorMm } = truth;
  const expected = reading(msrMm, vsc, lcMm, zeroErrorMm);
  const checks: CheckedTrial['checks'] = {};
  for (const key of Object.keys(expected) as (keyof Entry)[]) {
    const entered = student[key];
    if (entered !== undefined) checks[key] = equal(entered, expected[key]);
  }
  const mistakes: VernierMistake[] = [];
  const wrongSign = student.zeroErrorMm !== undefined && student.zeroErrorMm * zeroErrorMm < 0;
  const reversed = zeroErrorMm !== 0 && student.correctedMm !== undefined &&
    equal(student.correctedMm, expected.observedMm + zeroErrorMm);
  if (wrongSign || reversed) mistakes.push({ id: 'zero_error_sign', severity: 'strong', value: wrongSign ? student.zeroErrorMm! : zeroErrorMm });
  if (checks.lcMm === false) mistakes.push({ id: 'lc_wrong', severity: 'strong', value: student.lcMm! });
  if (checks.msrMm === false) mistakes.push({ id: 'msr_misread', severity: 'warn', value: student.msrMm! });
  if (checks.vsc === false) mistakes.push({ id: 'vsc_misread', severity: 'warn', value: student.vsc! });
  if (zeroErrorMm !== 0 && student.correctedMm !== undefined && equal(student.correctedMm, expected.observedMm)) {
    mistakes.push({ id: 'no_zero_correction', severity: 'strong', value: zeroErrorMm });
  }
  return { ...expected, student, checks, mistakes };
}

export function analyseVernier(trials: readonly Trial[], zeroErrorMm: number, lcMm: number, mode: 'lab' | 'practice' = 'lab') {
  if (!Number.isFinite(lcMm) || lcMm <= 0 || !Number.isFinite(zeroErrorMm)) throw new RangeError('Invalid calibration');
  const rows = trials.map(({ msrMm, vsc, student }) => checkTrial(student ?? {}, { msrMm, vsc, zeroErrorMm, lcMm }));
  const readings = rows.length;
  const sumM = rows.reduce((sum, r) => sum + r.correctedMm / MM_PER_M, 0);
  const value = readings ? sumM / readings : 0;
  const squares = rows.reduce((sum, r) => sum + (r.correctedMm / MM_PER_M - value) ** 2, 0);
  const standardErrorM = readings > 1 ? Math.sqrt(squares / (readings * (readings - 1))) : 0;
  const error = Math.max(lcMm / MM_PER_M, standardErrorM);
  const issues = rows.flatMap(r => r.mistakes);
  if (mode === 'lab' && readings < VERNIER_MIN_READINGS) {
    issues.push({ id: 'too_few_trials', severity: 'warn', value: readings });
  }
  const mistakes = RULE_ORDER.flatMap(id => issues.find(m => m.id === id) ?? []);
  const digits = lcMm.toString().split('.')[1]?.length ?? 0;
  return { value, error, readings, rows, zeroErrorMm, lcMm, digits, mistakes,
    meanMm: value * MM_PER_M, errorMm: error * MM_PER_M, sumMm: sumM * MM_PER_M,
    divisions: Math.round(1 / lcMm), hasMismatch: rows.some(r => Object.values(r.checks).includes(false)) };
}

export type VernierResult = ReturnType<typeof analyseVernier>;

// tune: common school calipers have a 150 mm range. A larger offset needs inspection.
export const maxDiameterMm = 150;
export const maxZeroMm = 1;
export function validZero(zeroErrorMm: number, lcMm: number) {
  return Math.abs(zeroErrorMm) <= maxZeroMm && equal(zeroErrorMm, Math.round(zeroErrorMm / lcMm) * lcMm);
}

export function validMarks(msrMm: number, vsc: number, divisions: number, zeroErrorMm: number) {
  if (!Number.isInteger(msrMm) || msrMm < 0 || !Number.isInteger(vsc) || vsc < 0 || vsc >= divisions) return false;
  const { correctedMm } = reading(msrMm, vsc, leastCountMm(1, divisions), zeroErrorMm);
  return correctedMm > EPSILON_MM && correctedMm <= maxDiameterMm + EPSILON_MM;
}

// Direct vernier with ten divisions. Integer tenths preserve the coinciding mark
// even when adding a negative zero error crosses a whole millimetre.
export const practiceDivisions = 10;
export const practiceLcMm = leastCountMm(1, practiceDivisions);
export const maxGapMm = 20;
export type Round = { diameterMm: number; zeroErrorMm: number };
export type PracticeSlip = Exclude<VernierMistakeId, 'too_few_trials'>;

export function makeRound(sizeSample: number, errorSample: number): Round {
  return { diameterMm: (70 + Math.floor(sizeSample * 91)) / 10, zeroErrorMm: (Math.floor(errorSample * 11) - 5) / 10 };
}
export function moveJawMm(targetMm: number, diameterMm: number) {
  return Math.min(maxGapMm, Math.max(diameterMm, Math.round(targetMm * practiceDivisions) / practiceDivisions));
}
export function drawScale(gapMm: number, zeroErrorMm: number) {
  const ticks = Math.round((gapMm + zeroErrorMm) * practiceDivisions);
  const msrMm = Math.floor(ticks / practiceDivisions);
  const vsc = ticks - msrMm * practiceDivisions;
  const linesMm = Array.from({ length: practiceDivisions + 1 }, (_, i) =>
    (ticks + i * (practiceDivisions - 1)) / practiceDivisions);
  return { zeroMm: ticks / practiceDivisions, msrMm, vsc, matchMm: msrMm + vsc, lcMm: practiceLcMm, linesMm };
}

export function practiceAttempt(round: Round, attempt?: Partial<Entry> | PracticeSlip) {
  const { diameterMm, zeroErrorMm } = round;
  const { msrMm, vsc, lcMm } = drawScale(diameterMm, zeroErrorMm);
  const student = typeof attempt === 'object' ? attempt : reading(msrMm, vsc, lcMm, zeroErrorMm);
  switch (attempt) {
    case 'zero_error_sign': student.zeroErrorMm = -zeroErrorMm; break;
    case 'lc_wrong': student.lcMm = 0.01; break;
    case 'msr_misread': student.msrMm = msrMm + 1; break;
    case 'vsc_misread': student.vsc = (vsc + 1) % practiceDivisions; break;
    case 'no_zero_correction': student.correctedMm = student.observedMm; break;
  }
  return analyseVernier([{ msrMm, vsc, student }], zeroErrorMm, lcMm, 'practice');
}
