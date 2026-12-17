import type { Lang, RunResult, StringKey } from '@airlab/contracts';
import { EN } from './en';
import { explain } from './templates';

export { vivaFor } from './viva';
export { workingSteps } from './working';
export type { WorkingStep } from './working';

/** UI text. English for every language: the prototype translates only the viva. */
export function t(key: StringKey, _lang: Lang = 'en'): string {
  return EN[key];
}

/** The explanation, filled from the run's numbers. English for every language, like t(). */
export function explanationTemplate(result: RunResult, _lang: Lang): string {
  return explain(result);
}
export { spokenFeedback } from './feedback';
export { coachLine } from './coach';
