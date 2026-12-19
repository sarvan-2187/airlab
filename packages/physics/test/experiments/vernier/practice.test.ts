import { describe, expect, it } from 'vitest';
import { analyseVernier, drawScale, makeRound, moveJawMm, practiceAttempt, reading } from '../../../src/experiments/vernier';

describe('drawn instrument', () => {
  it('shows the correct closed-jaw coincidence and zero position', () => {
    expect(drawScale(0, -0.2)).toMatchObject({ zeroMm: -0.2, vsc: 8, matchMm: 7 });
    expect(drawScale(0, 0)).toMatchObject({ zeroMm: 0, vsc: 0, matchMm: 0 });
    expect(drawScale(0, 0.3)).toMatchObject({ zeroMm: 0.3, vsc: 3, matchMm: 3 });
  });
  it('snaps to tenths without moving through the sphere', () => {
    expect(moveJawMm(15.54, 12.1)).toBe(15.5);
    expect(moveJawMm(7, 12.1)).toBe(12.1);
    expect(moveJawMm(60, 12.1)).toBe(20);
  });
  it('round trips every diameter and signed offset through the same analysis', () => {
    for (let d = 70; d <= 160; d++) for (let e = -5; e <= 5; e++) {
      const diameterMm = d / 10, zeroErrorMm = e / 10;
      const scale = drawScale(diameterMm, zeroErrorMm);
      const { msrMm, vsc, lcMm, matchMm } = scale;
      expect(scale.linesMm[vsc]).toBeCloseTo(matchMm);
      const student = reading(msrMm, vsc, lcMm, zeroErrorMm);
      const result = analyseVernier([{ msrMm, vsc, student }], zeroErrorMm, lcMm, 'practice');
      expect(result.meanMm).toBeCloseTo(diameterMm);
      expect(result.hasMismatch).toBe(false);
      expect(result.mistakes).toEqual([]);
    }
  });
  it('uses independent object and zero choices and demonstrates every practice mistake', () => {
    expect(makeRound(0, 0)).toEqual({ diameterMm: 7, zeroErrorMm: -0.5 });
    expect(makeRound(0.999, 0.999)).toEqual({ diameterMm: 16, zeroErrorMm: 0.5 });
    for (const slip of ['zero_error_sign', 'lc_wrong', 'msr_misread', 'vsc_misread', 'no_zero_correction'] as const) {
      const result = practiceAttempt({ diameterMm: 11.8, zeroErrorMm: -0.2 }, slip);
      expect(result.mistakes.map(m => m.id)).toEqual([slip]);
      expect(result.meanMm).toBeCloseTo(11.8);
    }
  });
});
