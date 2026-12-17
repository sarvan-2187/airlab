import { explanationTemplate } from '@airlab/content';
import type { AiTier, Explainer } from '@airlab/contracts';

export { detectTier } from './detectTier';
export { speak } from './speech';

/** No model: the template text, filled from the run's numbers. */
const basicExplainer: Explainer = {
  tier: 'basic',
  explain: async (result, lang) => explanationTemplate(result, lang),
};

/**
 * The explainer for a tier. Lite and Full have no model yet, so they get the
 * Basic one. Its tier says 'basic', and the app then tells the student the AI
 * model did not load.
 */
export async function createExplainer(_tier: AiTier): Promise<Explainer> {
  return basicExplainer;
}
