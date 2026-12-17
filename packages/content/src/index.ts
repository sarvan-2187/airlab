import { mockVivaQuestions } from '@airlab/contracts';
import type { Lang, MistakeId, RunResult, StringKey, VivaQuestion } from '@airlab/contracts';
import { EN } from './en';
import { explain } from './templates';

/** UI text. English for every language: the prototype translates only the viva. */
export function t(key: StringKey, _lang: Lang = 'en'): string {
  return EN[key];
}

/** The explanation, filled from the run's numbers. English for every language, like t(). */
export function explanationTemplate(result: RunResult, _lang: Lang): string {
  return explain(result);
}

// Still a stub: the viva bank in four languages comes next, same signature.
export function vivaFor(mistake: MistakeId | 'none', lang: Lang): VivaQuestion[] {
  return mockVivaQuestions(mistake, lang);
}
