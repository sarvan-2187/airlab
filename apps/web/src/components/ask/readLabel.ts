import type { AskReply } from '@airlab/ai';
import { askT, t } from '@airlab/content';
import type { Lang } from '@airlab/contracts';

/**
 * The Read aloud button's words. Most answers exist only in English; a
 * student who chose another language is told before the English voice starts.
 */
export function readLabel(reply: Pick<AskReply, 'speech'>, lang: Lang): string {
  return reply.speech.lang === 'en' && lang !== 'en' ? askT('ask.readEnglish') : t('viva.speak');
}
