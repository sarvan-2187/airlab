// Mock data for the day-zero stubs. No physics logic lives here: the numbers
// below are precomputed for one fixed scenario so every track can build
// against realistic values before packages/physics is real.
//
// Scenario: L = 1.00 m, g = 9.78 m/s^2 (Chennai), released at 45 degrees,
// amplitude decaying to 43 degrees over 10 swings (mean peak 44 degrees),
// filmed at 30 fps, pivot near the top centre of the 320x240 frame.

import type { AiTier, Explainer, Lang, TierReport } from './ai';
import type { VivaQuestion } from './content';
import type { Calibration, MistakeId, RunResult, Sample } from './run';

const FPS = 30;
const PERIOD_S = 2.08580; // exact large-angle period for L = 1 m, theta0 = 44 deg, g = 9.78
const SWINGS = 10;
const START_DEG = 45;
const END_DEG = 43;
const LENGTH_PX = 180;

export const MOCK_CALIBRATION: Calibration = {
  pivot: { x: 160, y: 24 },
  lengthM: 1.0,
};

/** Small deterministic noise so the series looks like real tracking. */
function noise(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296 - 0.5; // -0.5 .. 0.5
  };
}

/**
 * A realistic 10-swing pendulum run at 30 fps: about 627 samples, every
 * frame found, released from rest at 45 degrees on the right.
 */
export function mockSamples(): Sample[] {
  const rand = noise(42);
  const duration = PERIOD_S * SWINGS;
  const count = Math.floor(duration * FPS) + 1;
  const { pivot } = MOCK_CALIBRATION;
  const samples: Sample[] = [];
  for (let i = 0; i < count; i++) {
    const t = i / FPS;
    const ampDeg = START_DEG + (END_DEG - START_DEG) * (t / duration);
    const theta = ((ampDeg * Math.PI) / 180) * Math.cos((2 * Math.PI * t) / PERIOD_S);
    samples.push({
      t,
      x: pivot.x + LENGTH_PX * Math.sin(theta) + rand() * 0.8,
      y: pivot.y + LENGTH_PX * Math.cos(theta) + rand() * 0.8,
      found: true,
    });
  }
  return samples;
}

/** The RunResult for mockSamples(): a strong wide release. */
export function mockRunResult(): RunResult {
  return {
    periodS: 2.0858,
    cycles: 10,
    theta0Deg: 44.0,
    gMeasured: 9.07,
    gCorrected: 9.78,
    gUncertainty: 0.03,
    agmSquared: 0.928,
    biasPercent: 7.2,
    radiusVariation: 0.012,
    lostFraction: 0,
    mistakes: [{ id: 'wide_release', severity: 'strong', value: 45 }],
  };
}

export function mockTierReport(): TierReport {
  return { tier: 'basic', reason: 'stub: tier check not built yet' };
}

export const mockExplainer: Explainer = {
  tier: 'basic',
  explain(result: RunResult, _lang: Lang): Promise<string> {
    return Promise.resolve(
      `Your ${Math.round(result.theta0Deg)}° release explains a ${result.biasPercent.toFixed(1)}% low g. ` +
        `Corrected g is ${result.gCorrected.toFixed(2)} m/s². Release below 10° next time.`,
    );
  },
};

/** Returns a mock explainer for any tier, for stubs that take a tier. */
export function mockExplainerFor(tier: AiTier): Explainer {
  return { ...mockExplainer, tier };
}

const MOCK_VIVA: Omit<VivaQuestion, 'lang'>[] = [
  {
    id: 'mock-wide-1',
    mistake: 'wide_release',
    question: 'You released the bob at 45°. What happened to the period?',
    options: ['It got shorter', 'It got longer', 'It stayed the same'],
    correct: 1,
    reason: 'At large angles the period grows, so g from T comes out low.',
  },
  {
    id: 'mock-wide-2',
    mistake: 'wide_release',
    question: 'Which release angle gives the most accurate g?',
    options: ['Below 10°', 'About 30°', 'About 60°'],
    correct: 0,
    reason: 'The small-angle formula holds best below about 10°.',
  },
  {
    id: 'mock-none-1',
    mistake: 'none',
    question: 'If you make the string four times longer, the period becomes:',
    options: ['Twice as long', 'Four times as long', 'Half as long'],
    correct: 0,
    reason: 'T grows with the square root of L.',
  },
];

/** Mock viva questions; falls back to the 'none' set for other mistakes. */
export function mockVivaQuestions(mistake: MistakeId | 'none', lang: Lang): VivaQuestion[] {
  const matching = MOCK_VIVA.filter((q) => q.mistake === mistake);
  const chosen = matching.length > 0 ? matching : MOCK_VIVA.filter((q) => q.mistake === 'none');
  return chosen.map((q) => ({ ...q, lang }));
}
