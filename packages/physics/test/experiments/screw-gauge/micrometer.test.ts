import { describe, expect, it } from 'vitest';
import { screwPosition } from '../../../src/experiments/screw-gauge';

describe('Screw gauge model', () => {
  it('moves half a millimetre per revolution and carries at division 50', () => {
    expect(screwPosition('empty', 49)).toMatchObject({ psrMm: 0, csrDiv: 49, gapMm: 0.49 });
    expect(screwPosition('empty', 50)).toMatchObject({ psrMm: 0.5, csrDiv: 0, gapMm: 0.5 });
    expect(screwPosition('empty', 101)).toMatchObject({ psrMm: 1, csrDiv: 1, gapMm: 1.01 });
  });
  it('stops at the specimen in both directions of travel', () => {
    for (const [sample, gapMm] of [['empty', 0], ['wire', 0.82], ['sheet', 0.28]] as const) {
      expect(screwPosition(sample, -100)).toMatchObject({ gapMm, contact: true });
      expect(screwPosition(sample, 400)).toMatchObject({ gapMm: 2.5, contact: false });
    }
  });
  it('keeps the scale and gap in step at every ratchet position', () => {
    for (let i = 0; i <= 250; i++) {
      const s = screwPosition('empty', i);
      expect(s.psrMm + s.csrDiv * s.lcMm).toBeCloseTo(s.gapMm, 12);
      expect(s.gapMm).toBeCloseTo(i / 100, 12);
    }
  });
});
