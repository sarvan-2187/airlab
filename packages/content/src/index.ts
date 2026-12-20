import type { Lang, RunResult, StringKey } from '@airlab/contracts';
import { EN } from './en';
import { explain } from './templates';
import { RECORD_TEXT } from './record';

export { vivaFor } from './viva';
export { workingSteps } from './working';
export { idealLagLine } from './lag';
export { narrationIntro, springNarration, workingNarration } from './narration';
export { professorName, professorVoice } from './professors';
export type { VoiceSex } from './professors';
export type { WorkingStep } from './working';

/** UI text. English for every language: the UI stays in English (CONTEXT.md section 10). */
export function t(key: StringKey, _lang: Lang = 'en'): string {
  return EN[key];
}

/** Text for the practical record, which follows the student's language; English where there is no translation yet. */
export function recordT(key: StringKey, lang: Lang): string {
  return (lang !== 'en' && RECORD_TEXT[lang][key]) || EN[key];
}

/** The explanation, filled from the run's numbers. English for every language, like t(). */
export function explanationTemplate(result: RunResult, _lang: Lang): string {
  return explain(result);
}
export { spokenFeedback } from './feedback';
export { coachLine } from './coach';
export { springExplanation, springRecordT, springT, springVivaFor } from './spring';
export type { SpringFigures, SpringKey, SpringVivaKey } from './spring';
export { experimentLine, experimentTitle, labT, recordHeading } from './lab';
export type { LabKey, RecordHeading } from './lab';
export { ASK_ORDER, ASK_PHRASES, EXPERIMENT_ALIASES, askT } from './ask';
export type { AskIntent, AskKey } from './ask';
export { modelT } from './models';
export type { ModelKey } from './models';
export { MANUAL, manualCode } from './manual';
export type { ManualEntry } from './manual';
export { labCoachText, labCoachBanner, fillCoach } from './labCoach';
export { speedT } from './speed';
export type { SpeedKey } from './speed';
