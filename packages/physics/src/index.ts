import { mockRunResult } from '@airlab/contracts';
import type { Calibration, RunResult, Sample } from '@airlab/contracts';

/**
 * Day-zero stub. Track B replaces the body with the real analysis
 * (period, AGM correction, mistake rules) without changing the signature.
 */
export function analyseRun(_samples: Sample[], _cal: Calibration): RunResult {
  return mockRunResult();
}
