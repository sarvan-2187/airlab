import { afterEach, describe, expect, it, vi } from 'vitest';
import type { NativeSpeech, VoiceInfo } from '../src/speech';
import {
  allVoices,
  chooseVoice,
  labelVoice,
  MALE_FALLBACK_PITCH,
  previewVoice,
  setNativeSpeech,
  speak,
  stopSpeaking,
  voiceLabels,
  voiceSex,
} from '../src/speech';

const v = (name: string, lang: string, local = true): VoiceInfo => ({ name, lang, local });

/** A small localStorage for Node. */
function stubStorage() {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, val: string) => void store.set(k, val),
  });
}

afterEach(() => {
  setNativeSpeech(null);
  vi.unstubAllGlobals();
});

describe('voice sex', () => {
  it('knows Windows and Apple voices by name', () => {
    expect(voiceSex('Microsoft Hemant - Hindi (India)', {})).toBe('male');
    expect(voiceSex('Microsoft Kalpana - Hindi (India)', {})).toBe('female');
    expect(voiceSex('Microsoft Valluvar - Tamil (India)', {})).toBe('male');
    expect(voiceSex('Lekha', {})).toBe('female');
  });

  it('reads male or female in a name, and does not take female for male', () => {
    expect(voiceSex('Hindi Female 2', {})).toBe('female');
    expect(voiceSex('Tamil male', {})).toBe('male');
  });

  it('says nothing for Android names, which do not tell', () => {
    expect(voiceSex('hi-in-x-hid-local', {})).toBeUndefined();
  });

  it('lets a mark on the phone win over the table', () => {
    expect(voiceSex('Lekha', { Lekha: 'male' })).toBe('male');
  });

  it('keeps marks in local storage and clears them', () => {
    stubStorage();
    labelVoice('hi-in-x-hid-local', 'male');
    expect(voiceLabels()).toEqual({ 'hi-in-x-hid-local': 'male' });
    labelVoice('hi-in-x-hid-local', null);
    expect(voiceLabels()).toEqual({});
  });

  it('ignores broken storage', () => {
    vi.stubGlobal('localStorage', { getItem: () => '{not json', setItem: () => undefined });
    expect(voiceLabels()).toEqual({});
  });
});

describe('choosing the professor voice', () => {
  const hindi = [v('hi-in-x-hia-local', 'hi-IN'), v('hi-in-x-hid-local', 'hi-IN')];

  it('gives Arjun the voice marked male, at normal pitch', () => {
    const pick = chooseVoice(hindi, 'hi', 'male', { 'hi-in-x-hia-local': 'female', 'hi-in-x-hid-local': 'male' });
    expect(pick).toEqual({ voice: hindi[1], sex: 'male', pitch: 1 });
  });

  it('makes the voice a little deeper when no male voice is known', () => {
    const pick = chooseVoice(hindi, 'hi', 'male', { 'hi-in-x-hia-local': 'female' });
    expect(pick?.voice).toBe(hindi[1]); // unknown beats known female
    expect(pick?.pitch).toBe(MALE_FALLBACK_PITCH);
  });

  it('uses a female voice for a male professor only as the last choice, deeper', () => {
    const pick = chooseVoice([v('Lekha', 'hi-IN')], 'hi', 'male', {});
    expect(pick).toEqual({ voice: { name: 'Lekha', lang: 'hi-IN', local: true }, sex: 'female', pitch: MALE_FALLBACK_PITCH });
  });

  it('never changes the pitch for a female professor', () => {
    const pick = chooseVoice([v('Rishi', 'en-IN')], 'en', 'female', {});
    expect(pick?.pitch).toBe(1);
  });

  it('prefers the right sex over the exact region', () => {
    const voices = [v('ta-in-x-tac-local', 'ta-IN'), v('Microsoft Valluvar - Tamil', 'ta')];
    expect(chooseVoice(voices, 'ta', 'male', {})?.voice).toBe(voices[1]);
  });

  it('prefers the exact region when the sex is the same', () => {
    const voices = [v('A', 'te'), v('B', 'te_IN')];
    expect(chooseVoice(voices, 'te', 'female', {})?.voice).toBe(voices[1]);
  });

  it('never picks a network voice, so no text leaves the phone', () => {
    expect(chooseVoice([v('Google हिन्दी', 'hi-IN', false)], 'hi', 'male', {})).toBeUndefined();
  });

  it('finds nothing when the language is missing', () => {
    expect(chooseVoice([v('x', 'en-US')], 'kn', 'female', {})).toBeUndefined();
  });
});

/** A fake Android engine that records each line and lets the test end it. */
function stubNative(voices: VoiceInfo[]) {
  const lines: { text: string; voice: string; pitch: number; end(): void; fail(): void }[] = [];
  let stops = 0;
  const engine: NativeSpeech = {
    voices: () => Promise.resolve({ voices }),
    speak: (o) =>
      new Promise<void>((resolve, reject) => {
        lines.push({ ...o, end: resolve, fail: () => reject(new Error('failed')) });
      }),
    stop: () => {
      stops++;
      lines.forEach((l) => l.end());
      return Promise.resolve();
    },
  };
  setNativeSpeech(engine);
  return { lines, stops: () => stops };
}

describe('speaking in the Android app', () => {
  it('lists the engine voices instead of the browser', async () => {
    stubNative([v('kn-in-x-knf-local', 'kn-IN')]);
    await expect(allVoices()).resolves.toEqual([v('kn-in-x-knf-local', 'kn-IN')]);
  });

  it('speaks Kathir through the engine, deeper when no male voice is marked', async () => {
    stubStorage();
    const engine = stubNative([v('ta-in-x-tac-local', 'ta-IN')]);
    const said = speak('வணக்கம்', 'ta');
    await vi.waitFor(() => expect(engine.lines).toHaveLength(1));
    expect(engine.lines[0]).toMatchObject({ text: 'வணக்கம்', voice: 'ta-in-x-tac-local', pitch: MALE_FALLBACK_PITCH });
    engine.lines[0]?.end();
    await expect(said).resolves.toBe(true);
  });

  it('speaks Arjun at normal pitch once a male voice is marked', async () => {
    stubStorage();
    labelVoice('hi-in-x-hid-local', 'male');
    const engine = stubNative([v('hi-in-x-hia-local', 'hi-IN'), v('hi-in-x-hid-local', 'hi-IN')]);
    void speak('नमस्ते', 'hi');
    await vi.waitFor(() => expect(engine.lines).toHaveLength(1));
    expect(engine.lines[0]).toMatchObject({ voice: 'hi-in-x-hid-local', pitch: 1 });
    stopSpeaking();
  });

  it('resolves false when the phone has no voice for the language, so the text shows', async () => {
    stubNative([v('en-in-x-ene-local', 'en-IN')]);
    await expect(speak('ಸರಿ', 'kn')).resolves.toBe(false);
  });

  it('resolves false when the engine fails a line', async () => {
    const engine = stubNative([v('te-in-x-tef-local', 'te-IN')]);
    const said = speak('సరే', 'te');
    await vi.waitFor(() => expect(engine.lines).toHaveLength(1));
    engine.lines[0]?.fail();
    await expect(said).resolves.toBe(false);
  });

  it('stopSpeaking stops the engine and the line counts as spoken', async () => {
    const engine = stubNative([v('te-in-x-tef-local', 'te-IN')]);
    const said = speak('సరే', 'te');
    await vi.waitFor(() => expect(engine.lines).toHaveLength(1));
    stopSpeaking();
    expect(engine.stops()).toBe(1);
    await expect(said).resolves.toBe(true);
  });

  it('plays one chosen voice as it is, for marking it', async () => {
    const engine = stubNative([v('hi-in-x-hia-local', 'hi-IN'), v('hi-in-x-hid-local', 'hi-IN')]);
    void previewVoice('नमस्ते', 'hi-in-x-hid-local');
    await vi.waitFor(() => expect(engine.lines).toHaveLength(1));
    expect(engine.lines[0]).toMatchObject({ voice: 'hi-in-x-hid-local', pitch: 1 });
    stopSpeaking();
    await expect(previewVoice('x', 'gone')).resolves.toBe(false);
  });
});

describe('speaking in the browser', () => {
  it('sets the deeper pitch on the utterance for a male professor', async () => {
    const utterances: { text: string; pitch?: number; onend?: () => void }[] = [];
    vi.stubGlobal('SpeechSynthesisUtterance', class { pitch = 1; constructor(public text: string) {} });
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [{ name: 'Hindi India', lang: 'hi-IN', localService: true }],
      cancel: () => undefined,
      speak: (u: (typeof utterances)[number]) => {
        utterances.push(u);
        u.onend?.();
      },
    });
    await expect(speak('नमस्ते', 'hi')).resolves.toBe(true);
    expect(utterances[0]?.pitch).toBe(MALE_FALLBACK_PITCH);
  });

  it('skips a network voice in the browser', async () => {
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [{ name: 'Google हिन्दी', lang: 'hi-IN', localService: false }],
      cancel: () => undefined,
      speak: () => undefined,
    });
    await expect(speak('नमस्ते', 'hi')).resolves.toBe(false);
  });
});
