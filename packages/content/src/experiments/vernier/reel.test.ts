import { describe, expect, it } from 'vitest';
import { vernierNarration, vernierPoses } from './reel';

const sample = { lcMm: 0.1, zeroErrorMm: -0.2, digits: 1, divisions: 10, meanMm: 12.6, errorMm: 0.1,
  rows: [{ msrMm: 12, vsc: 4, observedMm: 12.4, vernierMm: 0.4, correctedMm: 12.6 }] };

describe('professor reel', () => {
  it('uses the six requested poses, with no camera scene', () => {
    expect(vernierPoses).toEqual([3, 6, 4, 2, 5, 7]);
  });
  for (const lang of ['en', 'hi', 'te', 'ta', 'kn'] as const) {
    it(`narrates all six worked steps in ${lang}`, () => {
      const narration = vernierNarration(sample, lang);
      expect(narration).toHaveLength(6);
      for (const [i, value] of ['0.1','0.2','12','12.4','12.6','12.6'].entries()) {
        expect(narration[i]).toContain(value);
        expect(narration[i]).not.toMatch(/[{}]|undefined|NaN/);
      }
      const signs = [-0.2, 0, 0.2].map(zeroErrorMm => vernierNarration({ ...sample, zeroErrorMm }, lang)[1]);
      expect(new Set(signs).size).toBe(3);
    });
  }
});
