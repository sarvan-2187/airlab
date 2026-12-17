// The Lite model download, only after the student says yes.
import { clearTierCache, detectTier, LITE_NOT_DOWNLOADED } from './detectTier';
import { loadLlm, modelUrl } from './models';

/** True when this phone can run Lite but the model is not downloaded yet. */
export async function liteDownloadOffered(): Promise<boolean> {
  try {
    return (await detectTier()).reason === LITE_NOT_DOWNLOADED;
  } catch {
    return false;
  }
}

/**
 * Downloads the Lite model into the browser's cache, then runs the tier check
 * again so the speed test decides between Lite and Basic.
 * Rejects if the download fails; nothing half-done is kept.
 */
export async function downloadLite(onProgress?: (loadedBytes: number, totalBytes: number) => void): Promise<void> {
  const llm = await loadLlm(modelUrl('lite'), onProgress);
  llm.close();
  clearTierCache();
  await detectTier();
}
