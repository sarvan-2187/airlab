// Model downloads, only after the student says yes.
import { clearTierCache, detectTier, NO_MODEL_DOWNLOADED } from './detectTier';
import { describeDevice, suggestModel } from './device';
import type { Suggestion } from './device';
import { isCached, loadLlm, modelUrl } from './models';
import type { ModelId } from './models';

/**
 * The download to offer on this phone, or null: null when the phone cannot
 * run a model or the suggested one is already downloaded.
 */
export async function downloadOffer(): Promise<Suggestion | null> {
  try {
    const suggestion = suggestModel(await describeDevice());
    if (suggestion.model === 'none') return null;
    return (await isCached(modelUrl(suggestion.model))) ? null : suggestion;
  } catch {
    return null;
  }
}

/** True when this phone can run Lite but no model is downloaded yet. */
export async function liteDownloadOffered(): Promise<boolean> {
  try {
    return (await detectTier()).reason === NO_MODEL_DOWNLOADED;
  } catch {
    return false;
  }
}

/**
 * Downloads a model into the browser's cache, then runs the tier check again so
 * the speed test decides the tier. Rejects if the download fails; nothing
 * half-done is kept.
 */
export async function downloadModel(
  id: ModelId,
  onProgress?: (loadedBytes: number, totalBytes: number) => void,
): Promise<void> {
  const llm = await loadLlm(modelUrl(id), onProgress);
  llm.close();
  clearTierCache();
  await detectTier();
}

/** Lite only, kept for callers that do not choose a model. */
export function downloadLite(onProgress?: (loadedBytes: number, totalBytes: number) => void): Promise<void> {
  return downloadModel('lite', onProgress);
}
