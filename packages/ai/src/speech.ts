import type { Lang } from '@airlab/contracts';

export const VOICE_LANG: Record<Lang, string> = { en: 'en-IN', hi: 'hi-IN', te: 'te-IN', ta: 'ta-IN', kn: 'kn-IN' };

type VoiceLike = Pick<SpeechSynthesisVoice, 'lang'>;

const norm = (tag: string) => tag.replace('_', '-').toLowerCase();

/** Exact match first (te-IN), then any voice for the language (te). */
export function pickVoice<V extends VoiceLike>(voices: readonly V[], lang: Lang): V | undefined {
  const want = norm(VOICE_LANG[lang]);
  const base = want.split('-')[0];
  return voices.find((v) => norm(v.lang) === want) ?? voices.find((v) => norm(v.lang).split('-')[0] === base);
}

/**
 * Every voice on this device. Android Chrome fills the list late and does not
 * always fire voiceschanged (OPPO, Dec 16: first call came back empty after
 * 1.5 s), so poll until it fills or waitMs passes.
 */
export async function listVoices(waitMs = 4000): Promise<SpeechSynthesisVoice[]> {
  if (typeof speechSynthesis === 'undefined') return [];
  for (let waited = 0; ; waited += 200) {
    const voices = speechSynthesis.getVoices();
    if (voices.length) return (lastVoices = voices);
    // It also blanks out briefly between utterances: reuse the last full list.
    if (lastVoices.length) return lastVoices;
    if (waited >= waitMs) return voices;
    await new Promise((r) => setTimeout(r, 200));
  }
}
let lastVoices: SpeechSynthesisVoice[] = [];

/** Goes up with every new line and every stop, so a line still looking for its voice knows it is too late. */
let turn = 0;

/** Silences the phone now, including a line that has not started yet. */
export function stopSpeaking(): void {
  turn++;
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}

/**
 * Speaks the text and resolves when it ends. Resolves false when there is no
 * voice for the language or speech fails, so the caller shows the text instead.
 * A line cut short by stopSpeaking() or a newer line resolves true.
 */
export async function speak(text: string, lang: Lang): Promise<boolean> {
  const mine = ++turn;
  try {
    const voice = pickVoice(await listVoices(), lang);
    if (mine !== turn) return true;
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
      u.onerror = (e) => {
        clearTimeout(timer);
        resolve(e.error === 'canceled' || e.error === 'interrupted');
      };
      speechSynthesis.speak(u);
    });
  } catch {
    return false;
  }
}
