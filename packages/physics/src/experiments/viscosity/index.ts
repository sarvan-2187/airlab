// viscosity: pure physics, SI units, no DOM. Replace the stub with the board
// method from docs/design/viscosity/research.md, test first.
import type { ExpMistake } from '@airlab/contracts';

/** In rule order. The first that fires is the main mistake. */
export type ViscosityMistakeId = 'too_few';
export type ViscosityMistake = ExpMistake<ViscosityMistakeId>;

export type ViscosityResult = {
  /** The headline value, SI units. */
  value: number;
  /** ± on value, same unit. */
  error: number;
  readings: number;
  mistakes: ViscosityMistake[];
};

export const VISCOSITY_MIN_READINGS = 3;

/** STUB: the mean of the readings. Replace with the real calculation. */
export function analyseViscosity(readings: number[]): ViscosityResult {
  const n = readings.length;
  const value = n ? readings.reduce((a, b) => a + b, 0) / n : 0;
  const spread = n > 1 ? Math.sqrt(readings.reduce((a, b) => a + (b - value) ** 2, 0) / (n - 1)) : 0;
  const mistakes: ViscosityMistake[] = n < VISCOSITY_MIN_READINGS ? [{ id: 'too_few', severity: 'strong', value: n }] : [];
  return { value, error: n > 1 ? spread / Math.sqrt(n) : 0, readings: n, mistakes };
}

export * from './drops';
export * from './table';
export * from './projection';
