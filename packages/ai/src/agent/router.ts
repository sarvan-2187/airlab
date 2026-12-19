// Rule-based intent matching for Ask AirLab. Works on every tier, with no
// model: the phrases live in packages/content (ask.ts), in all five languages.
import { ASK_ORDER, ASK_PHRASES, EXPERIMENT_ALIASES, experimentTitle } from '@airlab/content';
import type { AskIntent } from '@airlab/content';
import type { ExperimentId, Lang } from '@airlab/contracts';

export type Route = { intent: AskIntent | null; experiment?: ExperimentId; hits: number };

const LANGS: readonly Lang[] = ['en', 'hi', 'te', 'ta', 'kn'];
const ALL_IDS = Object.keys(EXPERIMENT_ALIASES) as ExperimentId[];

/** Lower case, curly quotes straightened, punctuation turned into spaces; Indian scripts kept whole. */
export function normalise(text: string): string {
  return ` ${text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[?!.,;:"()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()} `;
}

/**
 * A Latin-script phrase must start a word ("low" matches "lower", not "below").
 * Indian scripts join words and suffixes, so their phrases match anywhere.
 */
function has(text: string, phrase: string): boolean {
  if (/^[\x20-\x7e]+$/.test(phrase)) {
    const at = text.indexOf(phrase);
    for (let i = at; i !== -1; i = text.indexOf(phrase, i + 1)) {
      if (!/[a-z0-9]/.test(text[i - 1] ?? ' ')) return true;
    }
    return false;
  }
  return text.includes(phrase);
}

/** Which experiment the message names, if any. */
export function experimentIn(text: string): ExperimentId | undefined {
  const t = normalise(text);
  for (const id of ALL_IDS) {
    const names = [experimentTitle(id).toLowerCase(), ...(EXPERIMENT_ALIASES[id] ?? [])];
    if (names.some((n) => has(t, n))) return id;
  }
  return undefined;
}

/** The intent with the most phrase hits, ties broken by ASK_ORDER; null when nothing matches. */
export function route(text: string): Route {
  const t = normalise(text);
  let best: AskIntent | null = null;
  let bestHits = 0;
  for (const intent of ASK_ORDER) {
    const hits = LANGS.reduce((n, lang) => n + ASK_PHRASES[intent][lang].filter((p) => has(t, p)).length, 0);
    if (hits > bestHits) {
      best = intent;
      bestHits = hits;
    }
  }
  return { intent: best, experiment: experimentIn(text), hits: bestHits };
}

/** The language a message is written in, from its script; null for Latin script (English or typed in English letters). */
export function scriptLang(text: string): Lang | null {
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn';
  return null;
}
