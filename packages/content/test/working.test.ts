import { describe, expect, it } from 'vitest';
import { mockRunResult } from '@airlab/contracts/mocks';
import type { RunResult } from '@airlab/contracts';
import { workingSteps } from '../src/working';

/** A run as analyseRun would give it, from L, the true g and the release angle. */
function run(lengthM: number, theta0Deg: number, cycles = 10): RunResult {
  let a = 1;
  let b = Math.cos((theta0Deg * Math.PI) / 360);
  for (let i = 0; i < 5; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  const agmSquared = a * a;
  const periodS = (2 * Math.PI * Math.sqrt(lengthM / 9.78)) / a;
  const gMeasured = (4 * Math.PI ** 2 * lengthM) / periodS ** 2;
  return { ...mockRunResult(), periodS, cycles, theta0Deg, agmSquared, gMeasured, gCorrected: gMeasured / agmSquared };
}

/** Redoes the sum by hand from the printed figures only. */
function byHand(steps: ReturnType<typeof workingSteps>, lengthM: number): number {
  const T2 = Number(/= ([\d.]+) s²$/.exec(steps[2]!.line)![1]);
  const agm = Number(/^AGM² = .* = ([\d.]+)$/m.exec(steps[4]!.line)![1]);
  const g = Number(((4 * 9.8696 * Number(lengthM.toFixed(3))) / T2).toFixed(3));
  return g / agm;
}

describe('workingSteps', () => {
  for (const [name, L, deg] of [['45° run', 1, 45], ['8° run', 1, 8], ['0.50 m run', 0.5, 10]] as const) {
    it(`${name}: redoing it by hand gives the same g within 0.01 m/s²`, () => {
      const r = run(L, deg);
      const steps = workingSteps(r, L);
      expect(steps).toHaveLength(6);
      expect(Math.abs(byHand(steps, L) - r.gCorrected)).toBeLessThan(0.01);
      expect(steps[5]!.line).toContain(r.gCorrected.toFixed(2));
      expect(steps[4]!.line).toContain(`cos(θ₀/2) = ${Math.cos((deg * Math.PI) / 360).toFixed(4)}`);
      // The angle step reads as four lines, and squaring its printed AGM gives its printed AGM².
      const lines = steps[4]!.line.split('\n');
      expect(lines).toHaveLength(4);
      const [, aText, a2Text] = /^AGM² = ([\d.]+)² = ([\d.]+)$/.exec(lines[3]!)!;
      expect(Math.abs(Number(aText) ** 2 - Number(a2Text))).toBeLessThan(0.00005);
    });
  }
  it('is empty with no full swing', () => expect(workingSteps(run(1, 8, 0), 1)).toEqual([]));
});
