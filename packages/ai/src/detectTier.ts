import type { TierReport } from '@airlab/contracts';
import { isCached, loadLlm, measureSpeed, modelUrl } from './models';
import type { ModelId } from './models';

// navigator.gpu and navigator.deviceMemory are not in TypeScript's DOM lib yet.
type GpuNavigator = Navigator & {
  gpu?: { requestAdapter(): Promise<unknown> };
  deviceMemory?: number;
};

const CACHE_KEY = 'airlab.tier.v1';
const MIN_TOKENS_PER_SEC = 8; // CONTEXT.md section 9
/**
 * The reason when the phone could run a model but none is on the phone
 * yet. Never cached: once the student agrees and it downloads, the next check
 * runs the speed test.
 */
export const NO_MODEL_DOWNLOADED = 'no model downloaded';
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
    if (report.reason === NO_MODEL_DOWNLOADED) pending = undefined;
    else {
      globalThis.localStorage?.setItem(CACHE_KEY, JSON.stringify(report));
      announceTier();
    }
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

  // No download here: a model is fetched only after the student's yes
  // (CONTEXT.md section 9). Full is used only if it is on the phone and passes
  // the same speed test (plan.md B3.3); otherwise Lite, if it is there.
  const [full, lite, mini] = await Promise.all([cached('full'), cached('lite'), cached('mini')]);
  if (!full && !lite && !mini) return { tier: 'basic', reason: NO_MODEL_DOWNLOADED };
  const memory = nav.deviceMemory ? `${nav.deviceMemory} GB` : 'memory unknown';
  let fullReason = '';
  if (full) {
    const report = await speedTest('full', memory);
    if (report.tier === 'full') return report;
    fullReason = `Full: ${report.reason}; `;
  }
  let liteReason = '';
  if (lite) {
    const report = await speedTest('lite', memory);
    if (report.tier === 'lite') return { ...report, reason: fullReason + report.reason };
    liteReason = `Lite: ${report.reason}; `;
  }
  // Mini is the smallest model; it counts as the Lite tier (the tiers are in packages/contracts).
  if (!mini) return { tier: 'basic', reason: `${fullReason}${liteReason}${lite ? 'Mini' : 'Lite'} not downloaded` };
  const report = await speedTest('mini', memory);
  return { ...report, reason: `${fullReason}${liteReason}Mini: ${report.reason}` };
}

/** Loads one model and times about 30 tokens. Its tier if fast enough, else Basic. */
async function speedTest(id: ModelId, memory: string): Promise<TierReport> {
  const name = id === 'full' ? 'Full' : id === 'lite' ? 'Lite' : 'Mini';
  const tier = id === 'full' ? 'full' : 'lite';
  let llm;
  try {
    llm = await loadLlm(modelUrl(id));
  } catch (e) {
    return { tier: 'basic', reason: `${name} model failed to load: ${(e as Error).message}` };
  }
  try {
    const { tokensPerSec } = await measureSpeed(llm, SPEED_PROMPT);
    const rounded = Math.round(tokensPerSec * 10) / 10;
    return tokensPerSec >= MIN_TOKENS_PER_SEC
      ? { tier, reason: `speed test ${rounded} tok/s, ${memory}`, tokensPerSec: rounded }
      : { tier: 'basic', reason: `speed test ${rounded} tok/s, below ${MIN_TOKENS_PER_SEC}`, tokensPerSec: rounded };
  } catch (e) {
    return { tier: 'basic', reason: `speed test failed: ${(e as Error).message}` };
  } finally {
    llm.close();
  }
}

async function cached(id: ModelId): Promise<boolean> {
  try {
    return await isCached(modelUrl(id));
  } catch {
    return false; // no Cache Storage (not HTTPS): nothing can be downloaded either
  }
}

// ---------------------------------------------------------------------------
// The AI speed test screen: every model on the phone, timed one after another,
// so the student sees the numbers behind the tier. It reuses the same prompt,
// the same 8 tok/s bar and the same tier order as probe() above.

export const SPEED_MIN_TOKENS_PER_SEC = MIN_TOKENS_PER_SEC;

export type ModelSpeed = {
  id: ModelId;
  downloaded: boolean;
  /** Set when the model loaded and answered. */
  firstTokenMs?: number;
  tokensPerSec?: number;
  passes?: boolean;
  /** Why the model could not be timed. */
  error?: string;
};

export type SpeedCheck = { webgpu: boolean; memoryGb?: number; models: ModelSpeed[]; report: TierReport };

/** What the speed test is doing now, for the dial. */
export type SpeedEvent =
  | { phase: 'loading'; id: ModelId }
  | { phase: 'timing'; id: ModelId; tokensPerSec: number; firstTokenMs: number }
  | { phase: 'done'; id: ModelId; result: ModelSpeed };

/** Fired on window when the saved AI level changes, so the home chip can update. */
export const TIER_CHANGED_EVENT = 'airlab:tier-changed';

function announceTier(): void {
  globalThis.dispatchEvent?.(new Event(TIER_CHANGED_EVENT));
}

const ORDER: readonly ModelId[] = ['full', 'lite', 'mini'];

/** The tier the timed models give: the first that clears the bar, in the order Full, Lite, Mini. Pure, for tests. */
export function pickTierFromSpeeds(webgpu: boolean, models: ModelSpeed[], memory: string): TierReport {
  if (!webgpu) return { tier: 'basic', reason: 'WebGPU missing' };
  if (!models.some((m) => m.downloaded)) return { tier: 'basic', reason: NO_MODEL_DOWNLOADED };
  for (const id of ORDER) {
    const m = models.find((x) => x.id === id);
    if (m?.passes && m.tokensPerSec !== undefined) {
      return { tier: id === 'full' ? 'full' : 'lite', reason: `speed test ${m.tokensPerSec} tok/s, ${memory}`, tokensPerSec: m.tokensPerSec };
    }
  }
  const best = Math.max(0, ...models.map((m) => m.tokensPerSec ?? 0));
  return { tier: 'basic', reason: `speed test ${best} tok/s, below ${MIN_TOKENS_PER_SEC}`, tokensPerSec: best };
}

/**
 * Times every downloaded model, saves the tier it gives (so the app uses it
 * from now on) and returns the numbers. Downloads nothing.
 */
export async function runSpeedCheck(onEvent?: (e: SpeedEvent) => void): Promise<SpeedCheck> {
  const nav = globalThis.navigator as GpuNavigator | undefined;
  const memoryGb = nav?.deviceMemory;
  const memory = memoryGb ? `${memoryGb} GB` : 'memory unknown';
  const adapter = nav?.gpu ? await nav.gpu.requestAdapter().catch(() => null) : null;
  const webgpu = Boolean(adapter);
  const models: ModelSpeed[] = [];
  for (const id of ORDER) {
    const downloaded = webgpu && (await cached(id));
    if (!downloaded) {
      models.push({ id, downloaded: false });
      continue;
    }
    onEvent?.({ phase: 'loading', id });
    let llm;
    try {
      llm = await loadLlm(modelUrl(id));
    } catch (e) {
      const result: ModelSpeed = { id, downloaded, error: `failed to load: ${(e as Error).message}` };
      models.push(result);
      onEvent?.({ phase: 'done', id, result });
      continue;
    }
    let result: ModelSpeed;
    try {
      const r = await measureSpeed(llm, SPEED_PROMPT, undefined, (tokensPerSec, firstTokenMs) =>
        onEvent?.({ phase: 'timing', id, tokensPerSec, firstTokenMs }),
      );
      const tokensPerSec = Math.round(r.tokensPerSec * 10) / 10;
      result = { id, downloaded, firstTokenMs: Math.round(r.firstTokenMs), tokensPerSec, passes: r.tokensPerSec >= MIN_TOKENS_PER_SEC };
    } catch (e) {
      result = { id, downloaded, error: (e as Error).message };
    } finally {
      llm.close();
    }
    models.push(result);
    onEvent?.({ phase: 'done', id, result });
  }
  const report = pickTierFromSpeeds(webgpu, models, memory);
  if (report.reason !== NO_MODEL_DOWNLOADED) {
    globalThis.localStorage?.setItem(CACHE_KEY, JSON.stringify(report));
    pending = Promise.resolve(report);
    announceTier();
  }
  return { webgpu, memoryGb, models, report };
}
