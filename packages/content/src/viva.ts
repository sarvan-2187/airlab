import type { Lang, MistakeId, VivaQuestion } from '@airlab/contracts';
import { EN_VIVA } from './en';
import { HI_VIVA } from './hi';
import { KN_VIVA } from './kn';
import { TA_VIVA } from './ta';
import { TE_VIVA } from './te';

/**
 * The questions in the order they are asked, with the right option (0, 1 or 2).
 * The words are in en.ts, hi.ts, te.ts and ta.ts, and every language must keep
 * the options in the same order.
 */
const BANK = [
  { id: 'wide-period', mistake: 'wide_release', correct: 1 },
  { id: 'wide-low-g', mistake: 'wide_release', correct: 2 },
  { id: 'wide-best-angle', mistake: 'wide_release', correct: 0 },
  { id: 'wide-sine', mistake: 'wide_release', correct: 2 },
  { id: 'wide-gradual', mistake: 'wide_release', correct: 1 },
  { id: 'lost-timing', mistake: 'bob_lost', correct: 1 },
  { id: 'lost-background', mistake: 'bob_lost', correct: 2 },
  { id: 'few-why-ten', mistake: 'too_few', correct: 2 },
  { id: 'few-calculate', mistake: 'too_few', correct: 1 },
  { id: 'plane-circle', mistake: 'out_of_plane', correct: 0 },
  { id: 'plane-release', mistake: 'out_of_plane', correct: 1 },
  { id: 'length-where', mistake: 'length_suspect', correct: 0 },
  { id: 'length-effect', mistake: 'length_suspect', correct: 2 },
  { id: 'none-length', mistake: 'none', correct: 0 },
  { id: 'none-mass', mistake: 'none', correct: 2 },
] as const satisfies readonly Pick<VivaQuestion, 'id' | 'mistake' | 'correct'>[];

/** The words of every question in one language. A missing question is a type error. */
export type VivaTexts = Record<
  (typeof BANK)[number]['id'],
  Pick<VivaQuestion, 'question' | 'options' | 'reason'>
>;

const TEXTS: Record<Lang, VivaTexts> = { en: EN_VIVA, hi: HI_VIVA, te: TE_VIVA, ta: TA_VIVA, kn: KN_VIVA };

/** The viva questions for a run's main mistake, in the chosen language. */
export function vivaFor(mistake: MistakeId | 'none', lang: Lang): VivaQuestion[] {
  return BANK.filter((q) => q.mistake === mistake).map((q) => ({ ...q, lang, ...TEXTS[lang][q.id] }));
}
