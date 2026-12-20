// Spoken output. Each language speaks as its professor (Ira, Arjun, Lasya,
// Kathir, Nila), so Arjun and Kathir need a male voice. Neither the browser
// nor Android says whether a voice is male or female, so the sex comes from
// labels set on the phone (Settings, Professor voices), then a table of known
// voice names. Only voices stored on the device are used: a network voice
// would send the text to a server.
import type { Lang } from '@airlab/contracts';
import { professorVoice } from '@airlab/content';
import type { VoiceSex } from '@airlab/content';

export const VOICE_LANG: Record<Lang, string> = { en: 'en-IN', hi: 'hi-IN', te: 'te-IN', ta: 'ta-IN', kn: 'kn-IN' };

/** Speaking speed, the same on the browser and the Android engine. */
const RATE = 0.95;

/**
 * Pitch for a male professor when the phone has no male voice for the
 * language: the same voice, a little deeper. Lower than this sounds slurred.
 */
export const MALE_FALLBACK_PITCH = 0.8;

/** One voice the phone can speak with, from the browser or the Android engine. */
export type VoiceInfo = {
  name: string;
  /** BCP 47 tag as the engine writes it: hi-IN, hi_IN or hi. */
  lang: string;
  /** False for a network voice, which would send the text to a server. */
  local: boolean;
};

/** The voice chosen for a line, and the pitch to speak it at. */
export type VoicePick = { voice: VoiceInfo; sex?: VoiceSex; pitch: number };

/**
 * Voices whose sex is known by name. Windows and Apple voices, matched on the
 * start of the name ("Microsoft Hemant - Hindi (India)"). Android voice names
 * (hi-in-x-hid-local) do not say it, so those are labelled on the phone.
 */
export const KNOWN_VOICES: Readonly<Record<string, VoiceSex>> = {
  'Microsoft Heera': 'female',
  'Microsoft Ravi': 'male',
  'Microsoft Kalpana': 'female',
  'Microsoft Hemant': 'male',
  'Microsoft Valluvar': 'male',
  Lekha: 'female',
  Rishi: 'male',
  Veena: 'female',
};

type VoiceLike = Pick<SpeechSynthesisVoice, 'lang'>;

const norm = (tag: string) => tag.replace('_', '-').toLowerCase();
const base = (tag: string) => norm(tag).split('-')[0];

/** Exact match first (te-IN), then any voice for the language (te). */
export function pickVoice<V extends VoiceLike>(voices: readonly V[], lang: Lang): V | undefined {
  const want = norm(VOICE_LANG[lang]);
  return voices.find((v) => norm(v.lang) === want) ?? voices.find((v) => base(v.lang) === base(want));
}

// Labels set on this phone in Settings. They win over the table.
const LABELS_KEY = 'airlab.voiceSex';

function readLabels(): Record<string, VoiceSex> {
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(LABELS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== 'object') return {};
    return Object.fromEntries(Object.entries(parsed).filter((e): e is [string, VoiceSex] => e[1] === 'male' || e[1] === 'female'));
  } catch {
    return {};
  }
}

/** Every voice labelled on this phone, by name. */
export function voiceLabels(): Record<string, VoiceSex> {
  return readLabels();
}

/** Marks a voice male or female on this phone; null clears the label. */
export function labelVoice(name: string, sex: VoiceSex | null): void {
  const labels = readLabels();
  if (sex) labels[name] = sex;
  else delete labels[name];
  try {
    localStorage.setItem(LABELS_KEY, JSON.stringify(labels));
  } catch {
    // Private mode or no storage: nothing is kept.
  }
}

/** Male, female, or undefined when nothing says. */
export function voiceSex(name: string, labels: Record<string, VoiceSex> = readLabels()): VoiceSex | undefined {
  const labelled = labels[name];
  if (labelled) return labelled;
  for (const [known, sex] of Object.entries(KNOWN_VOICES)) {
    if (name === known || name.startsWith(`${known} `)) return sex;
  }
  if (/\bfemale\b/i.test(name)) return 'female';
  if (/\bmale\b/i.test(name)) return 'male';
  return undefined;
}

/**
 * The voice for a professor. Order: a stored voice of the right sex (exact
 * region first), then one whose sex nobody knows, then any stored voice.
 * A male professor on a voice not known to be male speaks a little deeper.
 * Undefined when the phone has no stored voice for the language.
 */
export function chooseVoice(
  voices: readonly VoiceInfo[],
  lang: Lang,
  want: VoiceSex,
  labels: Record<string, VoiceSex> = readLabels(),
): VoicePick | undefined {
  const tag = norm(VOICE_LANG[lang]);
  const local = voices.filter((v) => v.local && base(v.lang) === base(tag));
  const ordered = [...local.filter((v) => norm(v.lang) === tag), ...local.filter((v) => norm(v.lang) !== tag)];
  const withSex = ordered.map((voice) => ({ voice, sex: voiceSex(voice.name, labels) }));
  const pick = withSex.find((v) => v.sex === want) ?? withSex.find((v) => v.sex === undefined) ?? withSex[0];
  if (!pick) return undefined;
  const pitch = want === 'male' && pick.sex !== 'male' ? MALE_FALLBACK_PITCH : 1;
  return pick.sex ? { voice: pick.voice, sex: pick.sex, pitch } : { voice: pick.voice, pitch };
}

/**
 * The Android app's own speech engine (TextToSpeech), registered by
 * apps/web on the native platform. The WebView has no browser speech.
 */
export interface NativeSpeech {
  voices(): Promise<{ voices: VoiceInfo[] }>;
  /** Resolves when the line ends or is stopped; rejects if it fails. */
  speak(options: { text: string; voice: string; rate: number; pitch: number }): Promise<void>;
  stop(): Promise<void>;
}

let native: NativeSpeech | null = null;
let nativeVoices: Promise<VoiceInfo[]> | null = null;

/** Hands speech to the Android engine; null goes back to the browser. */
export function setNativeSpeech(engine: NativeSpeech | null): void {
  native = engine;
  nativeVoices = null;
}

/**
 * Every browser voice on this device. Android Chrome fills the list late and
 * does not always fire voiceschanged (OPPO, Dec 16: first call came back
 * empty after 1.5 s), so poll until it fills or waitMs passes.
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

/** Some engines leave a voice's name empty. */
const nameOf = (v: SpeechSynthesisVoice): string => (typeof v.name === 'string' ? v.name : '');

/** Every voice this device can speak with: the Android engine's in the app, else the browser's. */
export async function allVoices(): Promise<VoiceInfo[]> {
  if (native) {
    nativeVoices ??= native.voices().then(
      (r) => r.voices,
      () => {
        nativeVoices = null;
        return [];
      },
    );
    return nativeVoices;
  }
  return (await listVoices()).map((v) => ({ name: nameOf(v), lang: v.lang, local: v.localService !== false }));
}

/** The voice and pitch this language's professor gets on this device. */
export async function professorPick(lang: Lang): Promise<VoicePick | undefined> {
  return chooseVoice(await allVoices(), lang, professorVoice(lang));
}

/** Goes up with every new line and every stop, so a line still looking for its voice knows it is too late. */
let turn = 0;

/** Silences the phone now, including a line that has not started yet. */
export function stopSpeaking(): void {
  turn++;
  if (native) void native.stop().catch(() => undefined);
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}

/**
 * Speaks the text in the professor's voice for the language and resolves when
 * it ends. Resolves false when the phone has no stored voice for the language
 * or speech fails, so the caller shows the text instead. A line cut short by
 * stopSpeaking() or a newer line resolves true.
 */
export async function speak(text: string, lang: Lang): Promise<boolean> {
  const mine = ++turn;
  try {
    const pick = await professorPick(lang);
    if (mine !== turn) return true;
    if (!pick) return false;
    return await say(text, pick, mine);
  } catch {
    return false;
  }
}

/** Plays one voice as it is, at normal pitch, so it can be labelled in Settings. False if the voice is gone. */
export async function previewVoice(text: string, name: string): Promise<boolean> {
  const mine = ++turn;
  try {
    const voice = (await allVoices()).find((v) => v.name === name);
    if (mine !== turn) return true;
    if (!voice) return false;
    return await say(text, { voice, pitch: 1 }, mine);
  } catch {
    return false;
  }
}

async function say(text: string, pick: VoicePick, mine: number): Promise<boolean> {
  if (native) {
    try {
      await native.speak({ text, voice: pick.voice.name, rate: RATE, pitch: pick.pitch });
      return true;
    } catch {
      return mine !== turn;
    }
  }
  const voice = (await listVoices()).find((v) => nameOf(v) === pick.voice.name && v.lang === pick.voice.lang);
  if (mine !== turn) return true;
  if (!voice) return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = RATE;
  u.pitch = pick.pitch;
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
}
