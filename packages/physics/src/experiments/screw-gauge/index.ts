// screw-gauge: pure physics, no DOM. NCERT kit manual, Class XI E2 (pages 7 to 11).
// Lengths are in millimetres, as on the instrument, and every such name ends in
// Mm; circular scale readings are in divisions and end in Div.
import type { ExpMistake } from '@airlab/contracts';

/** In rule order. The first that fires is the main mistake. */
export const SCREW_GAUGE_RULE_ORDER = [
  'zero_error_sign',
  'lc_wrong',
  'psr_misread',
  'csr_misread',
  'no_zero_correction',
  'too_few_trials',
] as const;
export type ScrewGaugeMistakeId = (typeof SCREW_GAUGE_RULE_ORDER)[number];
export type ScrewGaugeMistake = ExpMistake<ScrewGaugeMistakeId>;

export const SCREW_GAUGE_MIN_TRIALS = 3;
/** One circular division either way still counts as a right CSR. // tune: a printed scale is read to the nearest line, and the line can sit between two. */
export const CSR_SLACK_DIV = 1;

/** Pitch: the distance moved by the screw, over the number of full rotations. */
export function pitchMm(distanceMm: number, rotations: number): number {
  return rotations > 0 ? distanceMm / rotations : Number.NaN;
}

/** Least count = pitch / number of divisions on the circular scale. */
export function leastCountMm(pitch: number, circularDivisions: number): number {
  return circularDivisions > 0 ? pitch / circularDivisions : Number.NaN;
}

/**
 * Zero error from the circular scale with the screw touching the stud. The
 * manual (page 7): if the reading of the circular scale is more than zero,
 * the zero of the circular scale has gone past the zero of the linear scale,
 * and the zero error is positive; if the reading is less than zero, it is
 * negative. A division in the lower half of the scale (say 4 of 50) reads
 * more than zero, +4 × LC; one in the upper half (say 46 of 50) has not yet
 * reached zero, so it reads 4 below zero, −4 × LC.
 */
export function zeroErrorFromCircularMm(divAtLine: number, circularDivisions: number, lcMm: number): number {
  if (!(circularDivisions > 0) || divAtLine === 0) return 0;
  const d = ((divAtLine % circularDivisions) + circularDivisions) % circularDivisions;
  return d <= circularDivisions / 2 ? d * lcMm : -(circularDivisions - d) * lcMm;
}

/** Total reading = linear scale reading + circular scale reading × least count. */
export function readingMm(psrMm: number, csrDiv: number, lcMm: number): number {
  return psrMm + csrDiv * lcMm;
}

/** Corrected reading = observed reading − zero error, taking the zero error with its sign. */
export function correctedMm(observedMm: number, zeroErrorMm: number): number {
  return observedMm - zeroErrorMm;
}

/** Decimal places that match the least count: 0.01 mm gives 2, 0.005 mm gives 3. */
export function lcDecimals(lcMm: number): number {
  if (!(lcMm > 0)) return 2;
  return Math.max(0, Math.ceil(-Math.log10(lcMm) - 1e-9));
}

/** Two lengths agree to within half a least count. */
function near(a: number, b: number, lcMm: number): boolean {
  return Math.abs(a - b) <= lcMm * 0.5 + 1e-9;
}

// ---------------------------------------------------------------------------
// Mode 2: the student's readings table.

export type ScrewGaugeTrial = {
  psrMm: number;
  csrDiv: number;
  /** The student's own total reading, if they wrote one. */
  readingMm?: number;
  /** The student's own corrected reading, if they wrote one. */
  correctedMm?: number;
};

/** What the student wrote about the gauge itself, when they wrote it. */
export type ScrewGaugeSetup = {
  pitchMm?: number;
  circularDivisions?: number;
  /** The circular division at the reference line with the screw touching the stud. */
  closedDiv?: number;
};

export type ScrewGaugeRow = {
  psrMm: number;
  csrDiv: number;
  /** Recomputed by AirLab with the least count and zero error it used. */
  readingMm: number;
  correctedMm: number;
  /** Whether the student's own reading and corrected value match; null when they left them blank. */
  readingOk: boolean | null;
  correctedOk: boolean | null;
};

export type ScrewGaugeResult = {
  meanMm: number;
  /** Standard error of the corrected readings, never below the least count. */
  uncertaintyMm: number;
  /** Decimal places to show, from the least count. */
  decimals: number;
  /** The least count and zero error AirLab used: from the pitch, divisions and closed reading when given, else the student's. */
  lcMm: number;
  zeroErrorMm: number;
  rows: ScrewGaugeRow[];
  trials: number;
  mistakes: ScrewGaugeMistake[];
};

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? (s[m] ?? 0) : ((s[m - 1] ?? 0) + (s[m] ?? 0)) / 2;
}

/**
 * Recomputes every row of the student's table and finds the main mistake.
 * zeroErrorMm and lcMm are what the student wrote; setup holds the pitch,
 * divisions and closed reading when they wrote those too.
 */
export function analyseScrewGauge(
  trials: ScrewGaugeTrial[],
  zeroErrorMm: number,
  lcMm: number,
  setup: ScrewGaugeSetup = {},
): ScrewGaugeResult {
  const n = trials.length;
  const divs = setup.circularDivisions;
  const lcTrue = setup.pitchMm !== undefined && divs ? leastCountMm(setup.pitchMm, divs) : Number.NaN;
  const lc = Number.isFinite(lcTrue) ? lcTrue : lcMm;
  const zeTrue = setup.closedDiv !== undefined && divs ? zeroErrorFromCircularMm(setup.closedDiv, divs, lc) : Number.NaN;
  const ze = Number.isFinite(zeTrue) ? zeTrue : zeroErrorMm;
  const pitch = setup.pitchMm ?? (divs ? lc * divs : Number.NaN);

  const rows: ScrewGaugeRow[] = trials.map((t) => {
    const reading = readingMm(t.psrMm, t.csrDiv, lc);
    const corrected = correctedMm(reading, ze);
    return {
      psrMm: t.psrMm,
      csrDiv: t.csrDiv,
      readingMm: reading,
      correctedMm: corrected,
      readingOk: t.readingMm === undefined ? null : near(t.readingMm, reading, lc),
      correctedOk: t.correctedMm === undefined ? null : near(t.correctedMm, corrected, lc),
    };
  });

  const values = rows.map((r) => r.correctedMm);
  const meanMm = n ? values.reduce((a, b) => a + b, 0) / n : 0;
  const sd = n > 1 ? Math.sqrt(values.reduce((a, b) => a + (b - meanMm) ** 2, 0) / (n - 1)) : 0;
  const uncertaintyMm = Math.max(n > 1 ? sd / Math.sqrt(n) : 0, lc);

  const fired = new Map<ScrewGaugeMistakeId, ScrewGaugeMistake>();
  const fire = (id: ScrewGaugeMistakeId, severity: 'warn' | 'strong', value: number) => {
    if (!fired.has(id)) fired.set(id, { id, severity, value });
  };

  // zero_error_sign: the written zero error has the wrong sign for the closed
  // reading, or the student added the zero error where it is subtracted.
  if (Number.isFinite(zeTrue) && zeTrue !== 0 && near(zeroErrorMm, -zeTrue, lc)) fire('zero_error_sign', 'strong', zeroErrorMm);
  // lc_wrong: the least count is not pitch / divisions.
  if (Number.isFinite(lcTrue) && Math.abs(lcMm - lcTrue) > lcTrue * 0.01) fire('lc_wrong', 'strong', lcMm);

  const centre = median(values);
  trials.forEach((t, i) => {
    const studentReading = t.readingMm ?? readingMm(t.psrMm, t.csrDiv, lcMm);
    if (t.correctedMm !== undefined && Math.abs(zeroErrorMm) > lc * 0.5) {
      if (near(t.correctedMm, studentReading + zeroErrorMm, lc)) fire('zero_error_sign', 'strong', zeroErrorMm);
      else if (near(t.correctedMm, studentReading, lc)) fire('no_zero_correction', 'strong', zeroErrorMm);
    }
    // lc_wrong in the arithmetic: the student's reading used 10 times (or a tenth of) the least count.
    if (t.readingMm !== undefined && t.csrDiv > 0 && !near(t.readingMm, readingMm(t.psrMm, t.csrDiv, lcMm), lc)) {
      const implied = (t.readingMm - t.psrMm) / t.csrDiv;
      // tune: 5% leaves room for rounding in the student's written reading.
      if ([lcMm * 10, lcMm / 10].some((x) => Math.abs(implied - x) <= x * 0.05)) fire('lc_wrong', 'strong', implied);
    }
    // csr_misread: a reading past the end of the scale.
    if (divs && (t.csrDiv < 0 || t.csrDiv >= divs)) fire('csr_misread', 'warn', t.csrDiv);
    if (n < SCREW_GAUGE_MIN_TRIALS) return;
    const dev = (values[i] ?? 0) - centre;
    // tune: 2 least counts of scatter is normal for a wire that is not perfectly round.
    if (Math.abs(dev) <= 2 * lc) return;
    // psr_misread: off by a whole number of pitches, the classic missed half-millimetre mark.
    if (Number.isFinite(pitch) && pitch > 0) {
      const k = Math.round(Math.abs(dev) / pitch);
      if (k >= 1 && Math.abs(Math.abs(dev) - k * pitch) <= 2 * lc) {
        fire('psr_misread', 'strong', dev);
        return;
      }
    }
    // csr_misread: the circular scale read the wrong way round (n − CSR instead of CSR).
    if (divs) {
      const flipped = correctedMm(readingMm(t.psrMm, divs - t.csrDiv, lc), ze);
      if (Math.abs(flipped - centre) <= 2 * lc) fire('csr_misread', 'warn', t.csrDiv);
    }
  });

  if (n < SCREW_GAUGE_MIN_TRIALS) fire('too_few_trials', 'warn', n);

  const mistakes = SCREW_GAUGE_RULE_ORDER.flatMap((id) => {
    const m = fired.get(id);
    return m ? [m] : [];
  });
  return { meanMm, uncertaintyMm, decimals: lcDecimals(lc), lcMm: lc, zeroErrorMm: ze, rows, trials: n, mistakes };
}

// ---------------------------------------------------------------------------
// Mode 1: one reading on the drawn screw gauge.

export type TrialEntries = { zeroErrorMm: number; psrMm: number; csrDiv: number; correctedMm: number };
export type TrialTruth = { lcMm: number; zeroErrorMm: number; psrMm: number; csrDiv: number };
export type PartMark = 'ok' | 'wrong';
export type TrialCheck = {
  parts: {
    zeroError: PartMark | 'sign';
    psr: PartMark;
    csr: PartMark;
    /** follows: right arithmetic on the student's own wrong entries. */
    corrected: PartMark | 'no_correction' | 'sign' | 'follows';
  };
  /** The main mistake, in rule order; null when every part is right. */
  first: ScrewGaugeMistakeId | null;
};

/** Marks each part of one reading on the drawn gauge and says which step went wrong first. */
export function checkTrial(entries: TrialEntries, truth: TrialTruth): TrialCheck {
  const lc = truth.lcMm;
  const zeroError: TrialCheck['parts']['zeroError'] = near(entries.zeroErrorMm, truth.zeroErrorMm, lc)
    ? 'ok'
    : truth.zeroErrorMm !== 0 && near(entries.zeroErrorMm, -truth.zeroErrorMm, lc)
      ? 'sign'
      : 'wrong';
  const psr: PartMark = Math.abs(entries.psrMm - truth.psrMm) < 1e-6 ? 'ok' : 'wrong';
  const csr: PartMark = Math.abs(entries.csrDiv - truth.csrDiv) <= CSR_SLACK_DIV ? 'ok' : 'wrong';

  const expected = correctedMm(readingMm(truth.psrMm, truth.csrDiv, lc), truth.zeroErrorMm);
  const ownReading = readingMm(entries.psrMm, entries.csrDiv, lc);
  const own = correctedMm(ownReading, entries.zeroErrorMm);
  let corrected: TrialCheck['parts']['corrected'];
  if (Math.abs(entries.correctedMm - expected) <= CSR_SLACK_DIV * lc + lc * 0.5 + 1e-9 && csr === 'ok' && psr === 'ok') {
    corrected = 'ok';
  } else if (near(entries.correctedMm, own, lc)) {
    corrected = 'follows';
  } else if (entries.zeroErrorMm !== 0 && near(entries.correctedMm, ownReading, lc)) {
    corrected = 'no_correction';
  } else if (entries.zeroErrorMm !== 0 && near(entries.correctedMm, ownReading + entries.zeroErrorMm, lc)) {
    corrected = 'sign';
  } else {
    corrected = 'wrong';
  }

  const found = new Set<ScrewGaugeMistakeId>();
  if (zeroError === 'sign' || corrected === 'sign') found.add('zero_error_sign');
  // A wrong arithmetic result that is not a sign or a missing correction most often comes from the least count.
  if (corrected === 'wrong') found.add('lc_wrong');
  if (psr === 'wrong') found.add('psr_misread');
  // A zero error of the wrong size was read off the circular scale, so it counts as a CSR misread.
  if (csr === 'wrong' || zeroError === 'wrong') found.add('csr_misread');
  if (corrected === 'no_correction') found.add('no_zero_correction');
  const first = SCREW_GAUGE_RULE_ORDER.find((id) => found.has(id)) ?? null;
  return { parts: { zeroError, psr, csr, corrected }, first };
}

/** Ideal zeroed micrometer for the 3D demonstration. Integer divisions keep
 * the spindle, the rotating graduation and the half-millimetre carry together. */
const contactDiv = { empty: 0, wire: 82, sheet: 28 };
export type GaugeSample = keyof typeof contactDiv;

export function screwPosition(sample: GaugeSample, requestedDiv: number) {
  if (!Number.isFinite(requestedDiv)) throw new RangeError('Invalid thimble position');
  const pitch = pitchMm(1, 2);
  const divisions = 50;
  const lcMm = leastCountMm(pitch, divisions);
  const minDiv = contactDiv[sample];
  const maxDiv = 5 * divisions;
  const steps = Math.max(minDiv, Math.min(maxDiv, Math.round(requestedDiv)));
  const csrDiv = steps % divisions;
  const psrMm = Math.floor(steps / divisions) * pitch;
  const digits = lcDecimals(lcMm);
  const gapMm = Number(readingMm(psrMm, csrDiv, lcMm).toFixed(digits));
  return {
    sample, steps, minDiv, maxDiv, contact: steps === minDiv, sizeMm: minDiv * lcMm,
    pitchMm: pitch, divisions, lcMm, digits, psrMm, csrDiv, gapMm,
  };
}
export type SpindlePosition = ReturnType<typeof screwPosition>;
