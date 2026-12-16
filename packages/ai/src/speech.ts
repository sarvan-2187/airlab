import type { Lang } from '@airlab/contracts';

export const VOICE_LANG: Record<Lang, string> = { en: 'en-IN', hi: 'hi-IN', te: 'te-IN', ta: 'ta-IN' };

type VoiceLike = Pick<SpeechSynthesisVoice, 'lang'>;

const norm = (tag: string) => tag.replace('_', '-').toLowerCase();

/** Exact match first (te-IN), then any voice for the language (te). */
export function pickVoice<V extends VoiceLike>(voices: readonly V[], lang: Lang): V | undefined {
  const want = norm(VOICE_LANG[lang]);
  const base = want.split('-')[0];
  return voices.find((v) => norm(v.lang) === want) ?? voices.find((v) => norm(v.lang).split('-')[0] === base);
}

/** Every voice on this device. Chrome loads them late, so wait briefly. */
export async function listVoices(waitMs = 1500): Promise<SpeechSynthesisVoice[]> {
  if (typeof speechSynthesis === 'undefined') return [];
  const now = speechSynthesis.getVoices();
  if (now.length) return now;
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      speechSynthesis.removeEventListener('voiceschanged', done);
      resolve(speechSynthesis.getVoices());
    };
    const timer = setTimeout(done, waitMs);
    speechSynthesis.addEventListener('voiceschanged', done);
  });
}

/**
 * Speaks the text and resolves when it ends. Resolves false when there is no
 * voice for the language or speech fails, so the caller shows the text instead.
 */
export async function speak(text: string, lang: Lang): Promise<boolean> {
  try {
    const voice = pickVoice(await listVoices(), lang);
    if (!voice) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.95;
    return await new Promise<boolean>((resolve) => {
      // Android Chrome sometimes never fires onend: give up after a generous estimate.
      const timer = setTimeout(() => resolve(true), 5000 + text.length * 120);
      u.onend = () => {
        clearTimeout(timer);
        resolve(true);
      };
      u.onerror = () => {
        clearTimeout(timer);
        resolve(false);
      };
      speechSynthesis.speak(u);
    });
  } catch {
    return false;
  }
}
