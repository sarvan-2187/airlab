// Pure helpers for voice questions, kept apart from the model so they can be tested in Node.
import type { Lang } from '@airlab/contracts';

/** Whisper's name for each app language. */
export const WHISPER_LANGUAGE: Record<Lang, string> = {
  en: 'english',
  hi: 'hindi',
  te: 'telugu',
  ta: 'tamil',
  kn: 'kannada',
};

/** Whisper works on 16 kHz mono audio. */
export const VOICE_SAMPLE_RATE = 16000;

/** Shorter than this is a tap, not a question. */
export const MIN_QUESTION_S = 0.4;

/** Below this loudness (RMS, full scale = 1) the clip is treated as silence. */
export const SILENCE_RMS = 0.01;

/** Averages the channels of a clip into one. */
export function mixToMono(channels: readonly Float32Array[]): Float32Array {
  const first = channels[0];
  if (!first) return new Float32Array(0);
  if (channels.length === 1) return first;
  const out = new Float32Array(first.length);
  for (const ch of channels) {
    for (let i = 0; i < out.length; i++) out[i] = (out[i] ?? 0) + (ch[i] ?? 0) / channels.length;
  }
  return out;
}

/** Root mean square loudness of a clip. */
export function rms(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i] ?? 0;
    sum += s * s;
  }
  return Math.sqrt(sum / samples.length);
}

/**
 * True when the clip is too short or too quiet to hold a question. Whisper
 * tends to invent a sentence ("Thank you.") for silence, so silence never
 * reaches the model.
 */
export function tooQuiet(samples: Float32Array, sampleRate = VOICE_SAMPLE_RATE): boolean {
  return samples.length < MIN_QUESTION_S * sampleRate || rms(samples) < SILENCE_RMS;
}

/**
 * Strips what Whisper writes for non-speech ("[BLANK_AUDIO]", "(music)", "♪")
 * and tidies spaces. Returns '' when no words are left.
 */
export function cleanTranscript(text: string): string {
  const cleaned = text
    .replace(/\[[^\]]*\]|\([^)]*\)|\*[^*]*\*|[♪♫]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return /\p{L}/u.test(cleaned) ? cleaned : '';
}
