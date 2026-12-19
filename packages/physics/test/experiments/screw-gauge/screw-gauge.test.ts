import { describe, expect, it } from 'vitest';
import {
  SCREW_GAUGE_RULE_ORDER,
  analyseScrewGauge,
  checkTrial,
  correctedMm,
  leastCountMm,
  lcDecimals,
  pitchMm,
  readingMm,
  zeroErrorFromCircularMm,
} from '../../../src/experiments/screw-gauge';
import type { ScrewGaugeSetup, ScrewGaugeTrial } from '../../../src/experiments/screw-gauge';

const LC = 0.01; // pitch 0.5 mm, 50 circular divisions

describe('least count and zero error (manual E2, pages 7 and 8)', () => {
  it('pitch is distance over rotations, least count is pitch over divisions', () => {
    expect(pitchMm(2.5, 5)).toBeCloseTo(0.5, 12);
    expect(leastCountMm(0.5, 50)).toBeCloseTo(0.01, 12);
    expect(leastCountMm(1, 100)).toBeCloseTo(0.01, 12);
    expect(Number.isNaN(pitchMm(1, 0))).toBe(true);
    expect(Number.isNaN(leastCountMm(0.5, 0))).toBe(true);
  });

  it('circular scale reading more than zero gives a positive zero error', () => {
    // Manual: "If the reading of the circular scale is more than zero ... positive zero error."
    expect(zeroErrorFromCircularMm(4, 50, LC)).toBeCloseTo(0.04, 12);
    expect(zeroErrorFromCircularMm(0, 50, LC)).toBe(0);
  });

  it('circular scale reading less than zero gives a negative zero error', () => {
    // The zero of the circular scale has not reached the line: division 46 of 50 is 4 below zero.
    expect(zeroErrorFromCircularMm(46, 50, LC)).toBeCloseTo(-0.04, 12);
    expect(zeroErrorFromCircularMm(49, 50, LC)).toBeCloseTo(-0.01, 12);
  });

  it('reading = PSR + CSR × LC; corrected = reading − zero error, with its sign', () => {
    expect(readingMm(2.5, 37, LC)).toBeCloseTo(2.87, 12);
    expect(correctedMm(2.87, 0.04)).toBeCloseTo(2.83, 12);
    expect(correctedMm(2.87, -0.04)).toBeCloseTo(2.91, 12);
  });

  it('a least count of 0.01 mm gives 2 decimal places', () => {
    expect(lcDecimals(0.01)).toBe(2);
    expect(lcDecimals(0.001)).toBe(3);
    expect(lcDecimals(0.005)).toBe(3);
  });
});

describe('worked example on the manual formula (Table E 2.1 style)', () => {
  // The manual leaves its table blank, so this example uses its formula with a
  // common gauge: pitch 0.5 mm, 50 divisions, zero error −0.03 mm (division 47).
  const ze = zeroErrorFromCircularMm(47, 50, LC);
  const trials: ScrewGaugeTrial[] = [
    { psrMm: 0.5, csrDiv: 22 },
    { psrMm: 0.5, csrDiv: 23 },
    { psrMm: 0.5, csrDiv: 21 },
    { psrMm: 0.5, csrDiv: 22 },
  ];

  it('gives the mean corrected diameter with the zero error subtracted', () => {
    expect(ze).toBeCloseTo(-0.03, 12);
    const r = analyseScrewGauge(trials, ze, LC, { pitchMm: 0.5, circularDivisions: 50 });
    // Readings 0.72, 0.73, 0.71, 0.72 mm; corrected = reading + 0.03.
    expect(r.meanMm).toBeCloseTo(0.75, 10);
    const corrected = r.rows.map((x) => x.correctedMm);
    [0.75, 0.76, 0.74, 0.75].forEach((v, i) => expect(corrected[i]).toBeCloseTo(v, 10));
    expect(r.uncertaintyMm).toBeGreaterThanOrEqual(LC);
    expect(r.decimals).toBe(2);
    expect(r.mistakes).toEqual([]);
  });

  it('the uncertainty is the standard error, but never below the least count', () => {
    const spread = analyseScrewGauge(
      [0, 10, 20, 30].map((c) => ({ psrMm: 1, csrDiv: c })),
      0,
      LC,
    );
    // Readings 1.00, 1.10, 1.20, 1.30: standard deviation 0.1291, standard error 0.0645.
    expect(spread.uncertaintyMm).toBeCloseTo(0.0645, 3);
    const same = analyseScrewGauge([1, 2, 3].map(() => ({ psrMm: 1, csrDiv: 5 })), 0, LC);
    expect(same.uncertaintyMm).toBe(LC);
  });
});

describe('rules', () => {
  const clean: ScrewGaugeTrial[] = [
    { psrMm: 1.0, csrDiv: 12, readingMm: 1.12, correctedMm: 1.08 },
    { psrMm: 1.0, csrDiv: 13, readingMm: 1.13, correctedMm: 1.09 },
    { psrMm: 1.0, csrDiv: 12, readingMm: 1.12, correctedMm: 1.08 },
  ];
  const bare = clean.map(({ psrMm, csrDiv }) => ({ psrMm, csrDiv }));
  const ze = 0.04;
  const ids = (t: ScrewGaugeTrial[], z = ze, lc = LC, setup: ScrewGaugeSetup = {}) =>
    analyseScrewGauge(t, z, lc, setup).mistakes.map((m) => m.id);

  it('a clean set fires nothing', () => {
    expect(ids(clean, ze, LC, { pitchMm: 0.5, circularDivisions: 50, closedDiv: 4 })).toEqual([]);
  });

  it('zero_error_sign: the zero error was added instead of subtracted', () => {
    const t = clean.map((x) => ({ ...x, correctedMm: (x.readingMm ?? 0) + ze }));
    expect(ids(t)).toEqual(['zero_error_sign']);
  });

  it('zero_error_sign: the zero error was written with the wrong sign', () => {
    expect(ids(bare, -0.04, LC, { closedDiv: 4, circularDivisions: 50 })).toContain('zero_error_sign');
    expect(ids(bare, 0.04, LC, { closedDiv: 4, circularDivisions: 50 })).not.toContain('zero_error_sign');
  });

  it('lc_wrong: least count does not match pitch over divisions', () => {
    expect(ids(bare, ze, 0.1, { pitchMm: 0.5, circularDivisions: 50 })).toEqual(['lc_wrong']);
    expect(ids(bare, ze, 0.01, { pitchMm: 0.5, circularDivisions: 50 })).toEqual([]);
  });

  it("lc_wrong: the student's reading used ten times the least count", () => {
    const t = bare.map((x) => ({ ...x, readingMm: x.psrMm + x.csrDiv * 0.1 }));
    expect(ids(t)).toContain('lc_wrong');
    expect(ids(bare)).not.toContain('lc_wrong');
  });

  it('psr_misread: one trial is off by one pitch (a missed half-millimetre mark)', () => {
    const t = [...bare, { psrMm: 0.5, csrDiv: 12 }];
    expect(ids(t, ze, LC, { pitchMm: 0.5, circularDivisions: 50 })).toEqual(['psr_misread']);
    expect(ids(bare, ze, LC, { pitchMm: 0.5, circularDivisions: 50 })).not.toContain('psr_misread');
  });

  it('csr_misread: a circular reading outside the scale', () => {
    const t = [...bare, { psrMm: 1.0, csrDiv: 55 }];
    expect(ids(t, ze, LC, { circularDivisions: 50 })).toContain('csr_misread');
  });

  it('csr_misread: one trial read the circular scale the wrong way round', () => {
    const t = [...bare, { psrMm: 1.0, csrDiv: 38 }];
    expect(ids(t, ze, LC, { pitchMm: 0.5, circularDivisions: 50 })).toEqual(['csr_misread']);
    expect(ids(bare, ze, LC, { pitchMm: 0.5, circularDivisions: 50 })).not.toContain('csr_misread');
  });

  it('no_zero_correction: the corrected reading equals the raw reading', () => {
    const t = clean.map((x) => ({ ...x, correctedMm: x.readingMm }));
    expect(ids(t)).toEqual(['no_zero_correction']);
    expect(ids(t, 0)).toEqual([]);
  });

  it('too_few_trials: fewer than 3', () => {
    expect(ids(clean.slice(0, 2))).toEqual(['too_few_trials']);
    expect(ids(clean)).toEqual([]);
    expect(analyseScrewGauge([], ze, LC).mistakes.map((m) => m.id)).toEqual(['too_few_trials']);
  });

  it('keeps the rule order when several fire', () => {
    const t = [{ psrMm: 1.0, csrDiv: 12, readingMm: 1.12, correctedMm: 1.16 }];
    expect(ids(t, ze, 0.1, { pitchMm: 0.5, circularDivisions: 50 })).toEqual(['zero_error_sign', 'lc_wrong', 'too_few_trials']);
    expect(SCREW_GAUGE_RULE_ORDER).toEqual([
      'zero_error_sign',
      'lc_wrong',
      'psr_misread',
      'csr_misread',
      'no_zero_correction',
      'too_few_trials',
    ]);
  });

  it('recomputes with the right least count and zero error when the setup gives them', () => {
    const r = analyseScrewGauge(bare, -0.04, 0.1, { pitchMm: 0.5, circularDivisions: 50, closedDiv: 4 });
    expect(r.lcMm).toBeCloseTo(0.01, 12);
    expect(r.zeroErrorMm).toBeCloseTo(0.04, 12);
    expect(r.meanMm).toBeCloseTo((1.08 + 1.09 + 1.08) / 3, 10);
  });

  it('backlash is not a rule (it goes in the viva)', () => {
    expect((SCREW_GAUGE_RULE_ORDER as readonly string[]).includes('backlash')).toBe(false);
  });
});

describe('checkTrial (drawn screw gauge)', () => {
  const truth = { lcMm: LC, zeroErrorMm: -0.03, psrMm: 1.5, csrDiv: 28 };
  // reading 1.78 mm, corrected 1.81 mm

  it('all parts right', () => {
    const c = checkTrial({ zeroErrorMm: -0.03, psrMm: 1.5, csrDiv: 28, correctedMm: 1.81 }, truth);
    expect(c.first).toBeNull();
    expect(c.parts).toEqual({ zeroError: 'ok', psr: 'ok', csr: 'ok', corrected: 'ok' });
  });

  it('zero error with the wrong sign', () => {
    const c = checkTrial({ zeroErrorMm: 0.03, psrMm: 1.5, csrDiv: 28, correctedMm: 1.75 }, truth);
    expect(c.parts.zeroError).toBe('sign');
    expect(c.first).toBe('zero_error_sign');
  });

  it('PSR misread by half a millimetre', () => {
    const c = checkTrial({ zeroErrorMm: -0.03, psrMm: 1.0, csrDiv: 28, correctedMm: 1.31 }, truth);
    expect(c.parts.psr).toBe('wrong');
    expect(c.parts.corrected).toBe('follows');
    expect(c.first).toBe('psr_misread');
  });

  it('CSR misread; one division either way is allowed', () => {
    expect(checkTrial({ zeroErrorMm: -0.03, psrMm: 1.5, csrDiv: 29, correctedMm: 1.82 }, truth).parts).toEqual({
      zeroError: 'ok',
      psr: 'ok',
      csr: 'ok',
      corrected: 'ok',
    });
    const c = checkTrial({ zeroErrorMm: -0.03, psrMm: 1.5, csrDiv: 22, correctedMm: 1.75 }, truth);
    expect(c.parts.csr).toBe('wrong');
    expect(c.first).toBe('csr_misread');
  });

  it('corrected value without the zero correction, or with it added', () => {
    const none = checkTrial({ zeroErrorMm: -0.03, psrMm: 1.5, csrDiv: 28, correctedMm: 1.78 }, truth);
    expect(none.parts.corrected).toBe('no_correction');
    expect(none.first).toBe('no_zero_correction');
    const added = checkTrial({ zeroErrorMm: -0.03, psrMm: 1.5, csrDiv: 28, correctedMm: 1.75 }, truth);
    expect(added.parts.corrected).toBe('sign');
    expect(added.first).toBe('zero_error_sign');
  });

  it('a corrected value that is simply wrong points at the least count', () => {
    const c = checkTrial({ zeroErrorMm: -0.03, psrMm: 1.5, csrDiv: 28, correctedMm: 4.33 }, truth);
    expect(c.parts.corrected).toBe('wrong');
    expect(c.first).toBe('lc_wrong');
  });
});
