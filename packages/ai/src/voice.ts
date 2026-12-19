// Voice questions. Whisper tiny turns a short recording into text on the phone:
// the audio never leaves it. The model (about 43 MB) downloads once, only after
// the student says yes, and is kept in the browser's cache for offline use.
// The speech runtime is served by the app itself, never by a CDN.
import type { Lang } from '@airlab/contracts';
import ortFactoryPath from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.mjs?url';
import ortWasmPath from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url';
import { cleanTranscript, mixToMono, tooQuiet, VOICE_SAMPLE_RATE, WHISPER_LANGUAGE } from './voiceText';

/** Not gated, so it downloads straight from Hugging Face; no mirror needed. */
export const VOICE_MODEL = 'onnx-community/whisper-tiny';

/** Model files (about 43 MB) plus the speech runtime (about 7 MB compressed). */
export const VOICE_SIZE_MB = 50;

/** The longest question the recorder keeps, in seconds. */
export const VOICE_MAX_S = 8;

const TRANSCRIBE_TIMEOUT_MS = 20_000;
const CACHE_NAME = 'transformers-cache';
const MODEL_FILES = ['onnx/encoder_model_quantized.onnx', 'onnx/decoder_model_merged_quantized.onnx'];

type Transcriber = (audio: Float32Array, options: { language: string; task: 'transcribe' }) => Promise<unknown>;

let transcriber: Promise<Transcriber> | null = null;

/** True when this browser can record and run the speech model. */
export function voiceSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.mediaDevices?.getUserMedia === 'function' &&
    typeof MediaRecorder !== 'undefined' &&
    typeof AudioContext !== 'undefined' &&
    typeof WebAssembly !== 'undefined' &&
    typeof caches !== 'undefined'
  );
}

/** True when the speech model is already in the browser's cache. Never downloads. */
export async function voiceDownloaded(): Promise<boolean> {
  try {
    if (typeof caches === 'undefined') return false;
    const cache = await caches.open(CACHE_NAME);
    const hits = await Promise.all(
      MODEL_FILES.map((f) => cache.match(`https://huggingface.co/${VOICE_MODEL}/resolve/main/${f}`)),
    );
    return hits.every(Boolean);
  } catch {
    return false;
  }
}

/**
 * Loads the speech model, downloading it the first time. Call only after the
 * student agreed to the download. Rejects if it fails; a later call tries again.
 */
export function loadVoice(onProgress?: (loadedBytes: number, totalBytes: number) => void): Promise<void> {
  transcriber ??= (async () => {
    const { env, pipeline } = await import('@huggingface/transformers');
    env.allowLocalModels = false;
    const wasm = env.backends.onnx.wasm as { wasmPaths?: unknown; numThreads?: number } | undefined;
    if (wasm) {
      // The same files transformers.js would take from jsdelivr, bundled by Vite instead.
      wasm.wasmPaths = { wasm: new URL(ortWasmPath, location.href).href, mjs: new URL(ortFactoryPath, location.href).href };
    }
    const asr = await pipeline('automatic-speech-recognition', VOICE_MODEL, {
      device: 'wasm',
      dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' },
      progress_callback: (info) => {
        if (info.status === 'progress_total') onProgress?.(info.loaded, info.total);
      },
    });
    return asr as unknown as Transcriber;
  })();
  const loading = transcriber;
  return loading.then(
    () => undefined,
    (err: unknown) => {
      if (transcriber === loading) transcriber = null;
      throw err;
    },
  );
}

/**
 * Turns 16 kHz mono audio into text in the student's language. Resolves '' for
 * silence or when nothing was understood; rejects if the model fails or takes
 * longer than 20 s.
 */
export async function transcribe(audio: Float32Array, lang: Lang): Promise<string> {
  if (tooQuiet(audio)) return '';
  await loadVoice();
  const asr = await transcriber;
  if (!asr) throw new Error('Speech model not loaded');
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('Speech model timed out')), TRANSCRIBE_TIMEOUT_MS);
  });
  try {
    const out = await Promise.race([asr(audio, { language: WHISPER_LANGUAGE[lang], task: 'transcribe' }), timeout]);
    const first: unknown = Array.isArray(out) ? out[0] : out;
    const text = first && typeof first === 'object' && 'text' in first ? String(first.text) : '';
    return cleanTranscript(text);
  } finally {
    clearTimeout(timer);
  }
}

export type Recording = {
  /** Stops recording and returns the clip as 16 kHz mono samples. */
  stop(): Promise<Float32Array>;
  /** Stops recording and throws the clip away. */
  cancel(): void;
};

/** Thrown when the student or the browser blocks the microphone. */
export class MicBlockedError extends Error {
  constructor() {
    super('Microphone blocked');
    this.name = 'MicBlockedError';
  }
}

/** Starts recording from the microphone. The clip stays in memory on the phone. */
export async function startRecording(): Promise<Recording> {
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
    });
  } catch (err) {
    if (err instanceof DOMException && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) {
      throw new MicBlockedError();
    }
    throw err;
  }
  const recorder = new MediaRecorder(stream);
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };
  const stopped = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
  });
  const release = () => stream.getTracks().forEach((track) => track.stop());
  recorder.start();

  return {
    async stop() {
      if (recorder.state !== 'inactive') recorder.stop();
      await stopped;
      release();
      return decode(new Blob(chunks, { type: recorder.mimeType }));
    },
    cancel() {
      if (recorder.state !== 'inactive') recorder.stop();
      release();
    },
  };
}

async function decode(blob: Blob): Promise<Float32Array> {
  if (blob.size === 0) return new Float32Array(0);
  // An AudioContext at 16 kHz resamples while it decodes.
  const ctx = new AudioContext({ sampleRate: VOICE_SAMPLE_RATE });
  try {
    const buffer = await ctx.decodeAudioData(await blob.arrayBuffer());
    const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
    return mixToMono(channels).slice(0, VOICE_SAMPLE_RATE * VOICE_MAX_S);
  } finally {
    void ctx.close();
  }
}
