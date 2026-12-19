import type { VivaQuestion } from '@airlab/contracts';
import type { local } from './en';

/** Every line of `local` in one language; a missing one does not compile. */
export type SonometerLocal = Record<keyof typeof local, string>;

/** The viva in one language, in the English order: question, options, reason. Which option is right comes from viva.en.ts. */
export type VivaText = Array<[question: string, options: VivaQuestion['options'], reason: string]>;
