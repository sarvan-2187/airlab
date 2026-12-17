import type { TierReport } from '@airlab/contracts';
import { isCached, loadLlm, measureSpeed, modelUrl } from './models';

// navigator.gpu and navigator.deviceMemory are not in TypeScript's DOM lib yet.
type GpuNavigator = Navigator & {
  gpu?: { requestAdapter(): Promise<unknown> };
  deviceMemory?: number;
};

const CACHE_KEY = 'airlab.tier.v1';
const MIN_TOKENS_PER_SEC = 8; // CONTEXT.md section 9
/**
 * The reason when the phone could run Lite but its model is not on the phone
 * yet. Never cached: once the student agrees and it downloads, the next check
 * runs the speed test.
 */
export const LITE_NOT_DOWNLOADED = 'Lite model not downloaded';
const SPEED_PROMPT = 'Count from 1 to 20, separated by spaces.'; // about 30 tokens

let pending: Promise<TierReport> | undefined;

/**
 * WebGPU check plus a short speed test; cached after the first call.
 * It never downloads a model: see download.ts for the student's yes.
 */
export function detectTier(): Promise<TierReport> {
  pending ??= (async () => {
    const saved = globalThis.localStorage?.getItem(CACHE_KEY);
    if (saved) return JSON.parse(saved) as TierReport;
    const report = await probe();
    if (report.reason === LITE_NOT_DOWNLOADED) pending = undefined;
    else globalThis.localStorage?.setItem(CACHE_KEY, JSON.stringify(report));
    return report;
  })();
  return pending;
}

/** Forget the saved tier so the next detectTier() runs the checks again. */
export function clearTierCache(): void {
  pending = undefined;
  globalThis.localStorage?.removeItem(CACHE_KEY);
}

async function probe(): Promise<TierReport> {
  const nav = globalThis.navigator as GpuNavigator | undefined;
  if (!nav?.gpu) return { tier: 'basic', reason: 'WebGPU missing' };
  const adapter = await nav.gpu.requestAdapter().catch(() => null);
  if (!adapter) return { tier: 'basic', reason: 'no WebGPU adapter' };

  // Full (Gemma 4 E2B, about 2 GB) is never picked here: plan.md B3.3 turns it
  // on only after the phone shows 8 tok/s or more, and the 2 GB download needs
  // the student's yes first. deviceMemory goes in the reason for that decision.
  // The 700 MB download waits for the student's yes (CONTEXT.md section 9).
  if (!(await liteCached())) return { tier: 'basic', reason: LITE_NOT_DOWNLOADED };
  const memory = nav.deviceMemory ? `${nav.deviceMemory} GB` : 'memory unknown';
  let llm;
  try {
    llm = await loadLlm(modelUrl('lite'));
  } catch (e) {
    return { tier: 'basic', reason: `Lite model failed to load: ${(e as Error).message}` };
  }
  try {
    const { tokensPerSec } = await measureSpeed(llm, SPEED_PROMPT);
    const rounded = Math.round(tokensPerSec * 10) / 10;
    return tokensPerSec >= MIN_TOKENS_PER_SEC
      ? { tier: 'lite', reason: `speed test ${rounded} tok/s, ${memory}`, tokensPerSec: rounded }
      : { tier: 'basic', reason: `speed test ${rounded} tok/s, below ${MIN_TOKENS_PER_SEC}`, tokensPerSec: rounded };
  } catch (e) {
    return { tier: 'basic', reason: `speed test failed: ${(e as Error).message}` };
  } finally {
    llm.close();
  }
}

async function liteCached(): Promise<boolean> {
  try {
    return await isCached(modelUrl('lite'));
  } catch {
    return false; // no Cache Storage (not HTTPS): nothing can be downloaded either
  }
}
