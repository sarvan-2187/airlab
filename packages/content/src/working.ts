// The working on the practical record (PRD N10): every number comes from the
// run's RunResult and the typed length. No new physics here. Enough digits are
// printed that redoing each line by hand from the printed figures gives the
// same g within 0.01 m/s².
import type { RunResult } from '@airlab/contracts';
import { EN } from './en';

export type WorkingStep = { label: string; line: string };

export function workingSteps(result: RunResult, lengthM: number): WorkingStep[] {
  if (result.cycles <= 0) return [];
  const n = result.cycles;
  const T = result.periodS.toFixed(4);
  const total = (result.periodS * n).toFixed(3);
  const T2 = (result.periodS ** 2).toFixed(4);
  const L = lengthM.toFixed(3);
  const g = result.gMeasured.toFixed(3);
  const agm = result.agmSquared.toFixed(4);
  const gc = result.gCorrected.toFixed(2);
  const theta = result.theta0Deg.toFixed(1);
  return [
    { label: EN['working.total'], line: `${n} × T = ${total} s` },
    { label: EN['working.period'], line: `T = ${total} s ÷ ${n} = ${T} s` },
    { label: EN['working.periodSquared'], line: `T² = ${T}² = ${T2} s²` },
    { label: EN['working.g'], line: `g = 4π²L / T² = 4 × 9.8696 × ${L} m ÷ ${T2} s² = ${g} m/s²` },
    { label: EN['working.correction'], line: `At θ₀ = ${theta}°, AGM² = ${agm}` },
    { label: EN['working.corrected'], line: `g = ${g} ÷ ${agm} = ${gc} m/s²` },
  ];
}
