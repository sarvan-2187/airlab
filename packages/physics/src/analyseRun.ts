// One run's samples to a RunResult. Mirrors analysis/run_clips.py `analyse`.
import type { Calibration, RunResult, Sample } from '@airlab/contracts';
import { agmSquared, gFromPeriod } from './correction';
import { angles, periodFromCrossings, trimRun, zeroCrossings } from './period';
import { findMistakes } from './rules';
import { gUncertainty, periodErrorS } from './uncertainty';

const DEG = 180 / Math.PI;

export type RunDetail = RunResult & {
  /** Largest |θ| in the first two half-swings, the figure the wide_release rule uses. */
  releaseDeg: number | null;
};

/**
 * Full analysis with the release angle kept. Numbers that cannot be measured
 * (no full swing) are 0, and agmSquared is 1; `too_few` then fires, so the
 * app shows the mistake, not the zeros.
 */
export function analyseRunDetail(allSamples: Sample[], cal: Calibration): RunDetail {
  const samples = trimRun(allSamples, cal.pivot);
  const lostFraction =
    samples.length === 0 ? 1 : samples.filter((s) => !s.found).length / samples.length;

  const series = angles(samples, cal.pivot);
  const { t, theta } = series;
  let radiusVariation: number | null = null;
  let releaseDeg: number | null = null;
  let periodS: number | null = null;
  let cycles = 0;
  let theta0Deg: number | null = null;
  let agm2: number | null = null;
  let gMeasured: number | null = null;
  let gCorrected: number | null = null;
  let gPlusMinus = 0;

  if (t.length > 0) {
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;
    for (const s of samples) {
      if (!s.found) continue;
      const r = Math.hypot(s.x - cal.pivot.x, s.y - cal.pivot.y);
      min = Math.min(min, r);
      max = Math.max(max, r);
      sum += r;
    }
    const mean = sum / t.length;
    radiusVariation = mean > 0 ? (max - min) / mean : null;

    const cross = zeroCrossings(series);
    ({ periodS, cycles } = periodFromCrossings(cross));

    const releaseEnd = cross[1] ?? Infinity;
    let release = 0;
    for (let i = 0; i < t.length && t[i]! <= releaseEnd; i++) {
      release = Math.max(release, Math.abs(theta[i]!));
    }
    releaseDeg = release * DEG;

    if (cycles > 0 && periodS !== null) {
      // Two half-swing peaks per cycle; their mean is θ₀ for the correction.
      let peakSum = 0;
      for (let k = 0; k < 2 * cycles; k++) {
        let peak = 0;
        for (let i = 0; i < t.length; i++) {
          if (t[i]! >= cross[k]! && t[i]! <= cross[k + 1]!) peak = Math.max(peak, Math.abs(theta[i]!));
        }
        peakSum += peak;
      }
      const theta0Rad = peakSum / (2 * cycles);
      theta0Deg = theta0Rad * DEG;
      agm2 = agmSquared(theta0Rad);
      gMeasured = gFromPeriod(cal.lengthM, periodS);
      gCorrected = gMeasured / agm2;
      gPlusMinus = gUncertainty(gCorrected, cal.lengthM, periodS, periodErrorS(cross, cycles));
    }
  }

  const mistakes = findMistakes({ lostFraction, cycles, radiusVariation, releaseDeg, theta0Deg, gCorrected });
  return {
    periodS: periodS ?? 0,
    cycles,
    theta0Deg: theta0Deg ?? 0,
    gMeasured: gMeasured ?? 0,
    gCorrected: gCorrected ?? 0,
    gUncertainty: gPlusMinus,
    agmSquared: agm2 ?? 1,
    biasPercent: (1 - (agm2 ?? 1)) * 100,
    radiusVariation: radiusVariation ?? 0,
    lostFraction,
    mistakes,
    releaseDeg,
  };
}

export function analyseRun(samples: Sample[], cal: Calibration): RunResult {
  const { releaseDeg: _releaseDeg, ...result } = analyseRunDetail(samples, cal);
  return result;
}
