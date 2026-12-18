import type { RunResult } from '@airlab/contracts';

/** Local reference g, m/s² (CONTEXT.md section 7). */
const LOCAL_G = 9.78;

/**
 * What the phone says for each step of the working, in plain English, one
 * line per step of workingSteps() plus the gap from 9.78. Numbers are the
 * run's own; nothing here decides anything.
 */
export function workingNarration(result: RunResult, lengthM: number): string[] {
  if (result.cycles <= 0) return [];
  const n = result.cycles;
  const total = (result.periodS * n).toFixed(2);
  const T = result.periodS.toFixed(3);
  const T2 = (result.periodS ** 2).toFixed(3);
  const g = result.gMeasured.toFixed(2);
  const gc = result.gCorrected.toFixed(2);
  const off = ((Math.abs(result.gCorrected - LOCAL_G) / LOCAL_G) * 100).toFixed(1);
  return [
    `The bob made ${n} full swings in ${total} seconds.`,
    `Divide by ${n}. One full swing takes ${T} seconds. That is the period, T.`,
    `Square it. T squared is ${T2} seconds squared.`,
    `g is 4 pi squared times the length, ${lengthM.toFixed(2)} metres, divided by T squared. That gives ${g} metres per second squared.`,
    `You let go at ${result.theta0Deg.toFixed(0)} degrees. Wide swings run slower than the simple formula assumes, so we divide by a correction factor of ${result.agmSquared.toFixed(3)}.`,
    `So the corrected g is ${gc} metres per second squared.`,
    `That is ${off} percent off the usual value, 9.78.`,
  ];
}

/** The spring's four steps, spoken. Plain figures so this package needs nothing from physics. */
export function springNarration(f: { cycles: number; periodS: number; massKg: number; springMassKg: number; k: number }): string[] {
  if (f.cycles <= 0 || f.k <= 0) return [];
  const total = (f.periodS * f.cycles).toFixed(2);
  const mEff = f.massKg + f.springMassKg / 3;
  return [
    `The mass made ${f.cycles} full bobs in ${total} seconds.`,
    `Divide by ${f.cycles}. One full bob takes ${f.periodS.toFixed(3)} seconds. That is the period, T.`,
    f.springMassKg > 0
      ? `The moving mass is the hanging mass plus a third of the spring's mass: ${mEff.toFixed(3)} kilograms.`
      : `The moving mass is the hanging mass, ${mEff.toFixed(3)} kilograms.`,
    `k is 4 pi squared times the mass, divided by T squared. That gives ${f.k.toFixed(1)} newtons per metre.`,
  ];
}
