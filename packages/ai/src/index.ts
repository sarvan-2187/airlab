import { mockExplainerFor } from '@airlab/contracts';
import type { AiTier, Explainer } from '@airlab/contracts';

export { detectTier } from './detectTier';
export { speak } from './speech';

// Still a stub: the Basic and Lite explainers come in B2.1, same signature.
export async function createExplainer(tier: AiTier): Promise<Explainer> {
  return mockExplainerFor(tier);
}
