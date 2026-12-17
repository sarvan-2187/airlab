// Angle series, zero crossings and period (CONTEXT.md section 6).
// Mirrors analysis/run_clips.py; keep the two in step.
import type { Calibration, Sample } from '@airlab/contracts';

/** A swing must pass this share of its largest angle before another crossing counts. */
export const CROSSING_HYSTERESIS = 0.15;
export const MAX_CYCLES = 10;
export const MAX_SECONDS = 30;

export type AngleSeries = { t: number[]; theta: number[] };

/** Times and angles from vertical (radians) of the frames where the bob was found. */
export function angles(samples: Sample[], pivot: Calibration['pivot']): AngleSeries {
  const t: number[] = [];
  const theta: number[] = [];
  for (const s of samples) {
    if (!s.found) continue;
    t.push(s.t);
    theta.push(Math.atan2(s.x - pivot.x, s.y - pivot.y));
  }
  return { t, theta };
}

/** Interpolated times at which the bob passes the vertical, with hysteresis against jitter. */
export function zeroCrossings({ t, theta }: AngleSeries): number[] {
  if (theta.length === 0) return [];
  let peak = 0;
  for (const a of theta) peak = Math.max(peak, Math.abs(a));
  const gate = CROSSING_HYSTERESIS * peak;
  const out: number[] = [];
  let side = 0;
  let crossing = Number.NaN;
  for (let i = 0; i < theta.length; i++) {
    const a = theta[i]!;
    if (i > 0) {
      const prev = theta[i - 1]!;
      if (prev < 0 !== a < 0) {
        const f = prev / (prev - a);
        crossing = t[i - 1]! + f * (t[i]! - t[i - 1]!);
      }
    }
    if (Math.abs(a) > gate) {
      const now = a > 0 ? 1 : -1;
      if (side !== 0 && now !== side) out.push(crossing);
      side = now;
    }
  }
  return out;
}

/** Period over whole cycles only, so a pivot tap slightly off centre cancels out. */
export function periodFromCrossings(cross: number[]): { periodS: number | null; cycles: number } {
  const cycles = Math.max(0, Math.floor((cross.length - 1) / 2));
  if (cycles === 0) return { periodS: null, cycles: 0 };
  return { periodS: (cross[2 * cycles]! - cross[0]!) / cycles, cycles };
}

/** Cut the run where the app stops recording: 10 full swings or 30 s. */
export function trimRun(samples: Sample[], pivot: Calibration['pivot']): Sample[] {
  if (samples.length === 0) return samples;
  let end = samples[0]!.t + MAX_SECONDS;
  const cross = zeroCrossings(angles(samples, pivot));
  const n = 2 * MAX_CYCLES;
  if (cross.length > n) {
    // One more frame, so the last crossing is still bracketed.
    end = Math.min(end, cross[n]! + (cross[n]! - cross[n - 1]!) / 4);
  }
  return samples.filter((s) => s.t <= end);
}
