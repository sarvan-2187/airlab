import { detectTier } from '@airlab/ai';
import type { AiTier, StringKey, TierReport } from '@airlab/contracts';

/**
 * The student's AI setting. 'auto' uses the tier the phone check picked.
 * Full is not offered by hand: plan.md B3.3 turns it on only after the phone
 * shows 8 tokens per second, and its 2 GB download needs a yes first.
 */
export type AiPref = 'auto' | 'lite' | 'basic';
export const AI_PREFS: readonly AiPref[] = ['auto', 'lite', 'basic'];

/** The chip label for each tier. */
export const CHIP: Record<AiTier, StringKey> = { full: 'ai.chipFull', lite: 'ai.chipLite', basic: 'ai.chipBasic' };

const PREF_KEY = 'airlab.aiPref';
/** The Result screen never waits longer than this for the tier check. */
export const DETECT_WAIT_MS = 8000;

export function loadAiPref(): AiPref {
  try {
    const v = localStorage.getItem(PREF_KEY);
    return v && (AI_PREFS as readonly string[]).includes(v) ? (v as AiPref) : 'auto';
  } catch {
    return 'auto';
  }
}

export function saveAiPref(pref: AiPref): void {
  try {
    localStorage.setItem(PREF_KEY, pref);
  } catch {
    // Storage blocked: the choice lasts for this session only.
  }
}

/** Resolves after ms with null, so a slow check (a first model download) never blocks a screen. */
function within<T>(p: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);
}

/**
 * The tier to use now. A manual choice wins. On 'auto' it waits up to
 * DETECT_WAIT_MS for the phone check; if that is still running (the Lite
 * model downloading on first use) or fails, this run uses Basic and the
 * check keeps going in the background for the next run.
 */
export async function tierFor(pref: AiPref, waitMs = DETECT_WAIT_MS, detect = detectTier): Promise<AiTier> {
  if (pref !== 'auto') return pref;
  const report = await within(detect().catch((): TierReport => ({ tier: 'basic', reason: 'check failed' })), waitMs);
  return report?.tier ?? 'basic';
}
