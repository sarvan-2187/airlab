import { describe, expect, it } from 'vitest';
import { fitLengthGraph, type LengthReading } from '../src';
import { agmSquared } from '../src/correction';

const G = 9.78;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** An ideal run: the true length sets the period, the student types `typedM`. */
function reading(trueM: number, releaseDeg = 5, typedM = trueM): LengthReading {
  const agm2 = agmSquared(rad(releaseDeg));
  const smallPeriod = 2 * Math.PI * Math.sqrt(trueM / G);
  return { lengthM: typedM, periodS: smallPeriod / Math.sqrt(agm2), agmSquared: agm2 };
}

const set = (lengths: number[], releaseDeg = 5, offsetM = 0, repeats = 1) =>
  lengths.flatMap((l) => Array.from({ length: repeats }, () => reading(l, releaseDeg, l + offsetM)));

const FOUR = [0.4, 0.6, 0.8, 1.0];

describe('fitLengthGraph', () => {
  it('gives g from the slope within 0.5% on exact points', () => {
    const fit = fitLengthGraph(set(FOUR))!;
    expect(Math.abs(fit.g - G) / G).toBeLessThan(0.005);
    expect(fit.interceptM).toBeCloseTo(0, 6);
    expect(fit.points).toHaveLength(4);
  });

  it("puts the second's pendulum at g / π²", () => {
    const fit = fitLengthGraph(set(FOUR))!;
    expect(fit.secondsLengthM).toBeCloseTo(G / Math.PI ** 2, 4);
  });

  it('corrects T² for the swing, so 45° runs agree with 5° runs', () => {
    const wide = fitLengthGraph(set([0.4, 0.7, 1.0], 45))!;
    const narrow = fitLengthGraph(set([0.4, 0.7, 1.0], 5))!;
    expect(wide.g).toBeCloseTo(narrow.g, 6);
    expect(wide.points[0]!.t2).toBeCloseTo(narrow.points[0]!.t2, 9);
  });

  it('finds lengths typed 2.5 cm short, and keeps the same g', () => {
    const fit = fitLengthGraph(set(FOUR, 5, -0.025))!;
    expect(fit.lengthCheck).toBe('too_short');
    expect(fit.interceptM).toBeCloseTo(-0.025, 6);
    expect(fit.g).toBeCloseTo(G, 6);
  });

  it('finds lengths typed 2.5 cm long', () => {
    expect(fitLengthGraph(set(FOUR, 5, 0.025))!.lengthCheck).toBe('too_long');
  });

  it('says ok when the lengths are right', () => {
    expect(fitLengthGraph(set(FOUR))!.lengthCheck).toBe('ok');
  });

  it('averages readings taken at the same length, to 1 mm', () => {
    const readings = [...set(FOUR), reading(0.6, 5, 0.6004), reading(1.0)];
    const fit = fitLengthGraph(readings)!;
    expect(fit.points).toHaveLength(4);
    expect(fit.spanM).toBeCloseTo(0.6, 9);
  });

  it('needs 3 different lengths', () => {
    expect(fitLengthGraph(set([0.5, 1.0]))).toBeNull();
    expect(fitLengthGraph(set([0.5, 1.0], 5, 0, 5))).toBeNull();
    expect(fitLengthGraph([])).toBeNull();
  });

  it('ignores readings with no length or no period', () => {
    const bad = { lengthM: 0.9, periodS: 0, agmSquared: 1 };
    expect(fitLengthGraph([...set([0.5, 1.0]), bad])).toBeNull();
  });

  describe('length check limits', () => {
    // Ten repeats per length shrink the known error enough to test each limit alone.
    it('-1 cm: 1.2 cm short is too_short, 0.8 cm short is ok', () => {
      expect(fitLengthGraph(set(FOUR, 5, -0.012, 10))!.lengthCheck).toBe('too_short');
      expect(fitLengthGraph(set(FOUR, 5, -0.008, 10))!.lengthCheck).toBe('ok');
    });

    it('+1 cm: 1.2 cm long is too_long, 0.8 cm long is ok', () => {
      expect(fitLengthGraph(set(FOUR, 5, 0.012, 10))!.lengthCheck).toBe('too_long');
      expect(fitLengthGraph(set(FOUR, 5, 0.008, 10))!.lengthCheck).toBe('ok');
    });

    it('span: 0.40 m can tell, 0.39 m cannot', () => {
      expect(fitLengthGraph(set([0.6, 0.73, 0.87, 1.0], 5, -0.02, 10))!.lengthCheck).toBe('too_short');
      const narrow = fitLengthGraph(set([0.61, 0.74, 0.87, 1.0], 5, -0.02, 10))!;
      expect(narrow.spanM).toBeLessThan(0.4);
      expect(narrow.lengthCheck).toBe('cannot_tell');
    });

    it('error: 0.40, 0.70, 1.00 m can see 1 cm, 0.50, 0.75, 1.00 m cannot', () => {
      const wide = fitLengthGraph(set([0.4, 0.7, 1.0], 5, -0.025))!;
      expect(2 * wide.interceptErrorM).toBeLessThan(0.01);
      expect(wide.lengthCheck).toBe('too_short');
      const close = fitLengthGraph(set([0.5, 0.75, 1.0], 5, -0.025))!;
      expect(2 * close.interceptErrorM).toBeGreaterThan(0.01);
      expect(close.lengthCheck).toBe('cannot_tell');
    });

    it('uses the scatter when it is bigger than the known errors', () => {
      const readings = set(FOUR);
      readings[1] = reading(0.6, 5, 0.63); // one length mistyped by 3 cm
      const fit = fitLengthGraph(readings)!;
      const clean = fitLengthGraph(set(FOUR))!;
      expect(fit.interceptErrorM).toBeGreaterThan(clean.interceptErrorM);
      expect(fit.gError).toBeGreaterThan(clean.gError);
      expect(fit.lengthCheck).toBe('cannot_tell');
    });
  });

  it('gives a g error near the PRD simulation (± 0.06 for four lengths, 2 mm and 2 ms)', () => {
    const fit = fitLengthGraph(set(FOUR))!;
    expect(fit.gError).toBeGreaterThan(0.03);
    expect(fit.gError).toBeLessThan(0.09);
  });
});
