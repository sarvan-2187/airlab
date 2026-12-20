import type { LlmInference } from '@mediapipe/tasks-genai';
// Bundled by Vite, so the runtime works offline and needs no CDN.
import wasmLoaderPath from '@mediapipe/tasks-genai/genai_wasm_internal.js?url';
import wasmBinaryPath from '@mediapipe/tasks-genai/genai_wasm_internal.wasm?url';

/** full: Gemma 4 E2B; lite: Gemma 3 1B; mini: Gemma 3 270M, for phones with 2 to 5 GB RAM. Mini runs as the Lite tier. */
export type ModelId = 'mini' | 'lite' | 'full';

// Unmodified litert-community web builds, re-hosted with their licences in the
// team's public repo. The playground can override these per phone.
export const MODEL_URLS: Record<ModelId, string> = {
  mini: 'https://huggingface.co/sarvan-2187/airlab-models/resolve/main/gemma3-270m-it-q8-web.task',
  lite: 'https://huggingface.co/sarvan-2187/airlab-models/resolve/main/gemma3-1b-it-int4-web.task',
  full: 'https://huggingface.co/sarvan-2187/airlab-models/resolve/main/gemma-4-E2B-it-web.task',
};

const URL_KEY = 'airlab.modelUrl.';
const CACHE = 'airlab-models-v1';

/** Model URL for this browser: the playground override, else the default. */
export function modelUrl(id: ModelId): string {
  return globalThis.localStorage?.getItem(URL_KEY + id) || MODEL_URLS[id];
}

export function setModelUrl(id: ModelId, url: string): void {
  localStorage.setItem(URL_KEY + id, url);
}

export async function isCached(url: string): Promise<boolean> {
  return (await (await caches.open(CACHE)).match(url)) !== undefined;
}

/**
 * Streams the model file from Cache Storage, downloading it once on the first
 * call. Model files stay out of the service worker precache.
 */
async function modelStream(
  url: string,
  onProgress?: (loadedBytes: number, totalBytes: number) => void,
  cacheOnly = false,
): Promise<ReadableStreamDefaultReader<Uint8Array>> {
  const cache = await caches.open(CACHE);
  let res = await cache.match(url);
  if (!res) {
    if (cacheOnly) throw new Error('model missing from cache');
    void navigator.storage?.persist?.(); // ask the browser not to evict a 0.5 to 2 GB file
    const net = await fetch(url);
    if (!net.ok || !net.body) throw new Error(`model download failed: HTTP ${net.status}`);
    const total = Number(net.headers.get('content-length')) || 0;
    let loaded = 0;
    const counted = net.body.pipeThrough(
      new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, ctl) {
          loaded += chunk.byteLength;
          onProgress?.(loaded, total);
          ctl.enqueue(chunk);
        },
      }),
    );
    await cache.put(url, new Response(counted, { headers: net.headers }));
    res = await cache.match(url);
  }
  if (!res?.body) throw new Error('model missing from cache after download');
  return res.body.getReader();
}

export async function loadLlm(
  url: string,
  onProgress?: (loadedBytes: number, totalBytes: number) => void,
  cacheOnly = false,
): Promise<LlmInference> {
  const { LlmInference } = await import('@mediapipe/tasks-genai');
  return LlmInference.createFromOptions(
    { wasmLoaderPath, wasmBinaryPath },
    {
      baseOptions: { modelAssetBuffer: await modelStream(url, onProgress, cacheOnly) },
      maxTokens: 1024,
      topK: 40,
      temperature: 0.7,
      randomSeed: 1,
    },
  );
}

/** Wraps a user turn in the Gemma chat template. */
export function gemmaPrompt(user: string): string {
  return `<start_of_turn>user\n${user}<end_of_turn>\n<start_of_turn>model\n`;
}

export type SpeedResult = {
  text: string;
  tokens: number;
  firstTokenMs: number;
  tokensPerSec: number; // decode speed after the first token
};

/** Generates a reply and times it. Cancels and rejects after timeoutMs. */
export async function measureSpeed(
  llm: LlmInference,
  prompt: string,
  timeoutMs = 8000,
  /** Called as words stream in, with the decode speed so far; for the speed test dial. */
  onProgress?: (tokensPerSec: number, firstTokenMs: number) => void,
): Promise<SpeedResult> {
  const start = performance.now();
  let first = 0;
  let streamed = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      llm.cancelProcessing();
      reject(new Error(`no reply within ${timeoutMs / 1000} s`));
    }, timeoutMs);
  });
  try {
    const text = await Promise.race([
      llm.generateResponse(gemmaPrompt(prompt), (partial: string) => {
        first ||= performance.now();
        if (!onProgress) return;
        streamed += partial;
        const now = performance.now();
        const n = llm.sizeInTokens(streamed) ?? 0;
        if (n > 1 && now > first) onProgress(((n - 1) * 1000) / (now - first), first - start);
      }),
      timeout,
    ]);
    const end = performance.now();
    const tokens = llm.sizeInTokens(text) ?? 0;
    return {
      text,
      tokens,
      firstTokenMs: first - start,
      tokensPerSec: tokens > 1 && end > first ? ((tokens - 1) * 1000) / (end - first) : 0,
    };
  } finally {
    clearTimeout(timer);
  }
}
