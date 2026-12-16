import { mockExplainerFor, mockTierReport } from '@airlab/contracts';
import type { AiTier, Explainer, Lang, TierReport } from '@airlab/contracts';

// Day-zero stubs. Track B replaces the bodies (WebGPU check and speed test,
// MediaPipe LLM explainer, Web Speech) without changing the signatures.

/** WebGPU check plus a short speed test; cached after the first call. */
export async function detectTier(): Promise<TierReport> {
  return mockTierReport();
}

export async function createExplainer(tier: AiTier): Promise<Explainer> {
  return mockExplainerFor(tier);
}

/** Speaks the text; resolves false when no voice exists for the language. */
export async function speak(_text: string, _lang: Lang): Promise<boolean> {
  return false;
}
