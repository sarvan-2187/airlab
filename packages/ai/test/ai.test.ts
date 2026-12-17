import { afterEach, describe, expect, it, vi } from 'vitest';
import { detectTier, liteDownloadOffered, speak, stopSpeaking } from '../src/index';
import { clearTierCache, NO_MODEL_DOWNLOADED } from '../src/detectTier';
import { listVoices, pickVoice } from '../src/speech';

afterEach(() => {
  vi.unstubAllGlobals();
  clearTierCache();
});

describe('detectTier', () => {
  it('falls back to basic when WebGPU is missing', async () => {
    vi.stubGlobal('navigator', {});
    await expect(detectTier()).resolves.toEqual({ tier: 'basic', reason: 'WebGPU missing' });
  });

  it('falls back to basic when there is no adapter, and caches the answer', async () => {
    const requestAdapter = vi.fn(async () => null);
    vi.stubGlobal('navigator', { gpu: { requestAdapter } });
    await expect(detectTier()).resolves.toEqual({ tier: 'basic', reason: 'no WebGPU adapter' });
    await detectTier();
    expect(requestAdapter).toHaveBeenCalledTimes(1);
  });

  it('never downloads the model by itself, and asks again next time', async () => {
    const requestAdapter = vi.fn(async () => ({}));
    const fetch = vi.fn(async () => {
      throw new Error('no download expected');
    });
    vi.stubGlobal('navigator', { gpu: { requestAdapter } });
    vi.stubGlobal('caches', { open: async () => ({ match: async () => undefined }) });
    vi.stubGlobal('fetch', fetch);
    await expect(detectTier()).resolves.toEqual({ tier: 'basic', reason: NO_MODEL_DOWNLOADED });
    await expect(liteDownloadOffered()).resolves.toBe(true);
    expect(fetch).not.toHaveBeenCalled();
    // Not cached as the final answer: the check runs again after a download.
    expect(requestAdapter).toHaveBeenCalledTimes(2);
  });

  it('offers no download when the phone has no WebGPU', async () => {
    vi.stubGlobal('navigator', {});
    await expect(liteDownloadOffered()).resolves.toBe(false);
  });
});

describe('speech', () => {
  const voices = [{ lang: 'en-US' }, { lang: 'hi_IN' }, { lang: 'te-IN' }, { lang: 'ta' }];

  it('picks the exact voice, then any voice for the language', () => {
    expect(pickVoice(voices, 'te')).toBe(voices[2]);
    expect(pickVoice(voices, 'hi')).toBe(voices[1]); // Android writes hi_IN
    expect(pickVoice(voices, 'ta')).toBe(voices[3]);
    expect(pickVoice(voices, 'en')).toBe(voices[0]); // no en-IN, any English
  });

  it('finds no voice when the language is missing', () => {
    expect(pickVoice([{ lang: 'en-US' }], 'ta')).toBeUndefined();
  });

  it('waits for a voice list that fills late, as on Android Chrome', async () => {
    vi.useFakeTimers();
    let calls = 0;
    vi.stubGlobal('speechSynthesis', { getVoices: () => (++calls < 10 ? [] : [{ lang: 'ta_IN' }]) });
    const pending = listVoices();
    await vi.advanceTimersByTimeAsync(2000);
    await expect(pending).resolves.toEqual([{ lang: 'ta_IN' }]);
    vi.useRealTimers();
  });

  it('speak resolves false when the browser has no speech', async () => {
    await expect(speak('hello', 'hi')).resolves.toBe(false);
  });

  /** A speech engine that never finishes a line by itself; cancel() ends it the way Chrome does. */
  function stubEngine(getVoices: () => { lang: string }[]) {
    const spoken: string[] = [];
    let current: { onerror?: (e: { error: string }) => void } | undefined;
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(public text: string) {} });
    vi.stubGlobal('speechSynthesis', {
      getVoices,
      cancel: () => {
        const u = current;
        current = undefined;
        u?.onerror?.({ error: 'canceled' });
      },
      speak: (u: { text: string }) => {
        spoken.push(u.text);
        current = u as typeof current;
      },
    });
    return spoken;
  }

  it('stopSpeaking cuts the line short, and that is not a missing voice', async () => {
    const spoken = stubEngine(() => [{ lang: 'ta-IN' }]);
    const said = speak('a', 'ta');
    await vi.waitFor(() => expect(spoken).toEqual(['a']));
    stopSpeaking();
    await expect(said).resolves.toBe(true);
  });

  it('stopSpeaking also drops a line that has not started yet', async () => {
    const spoken = stubEngine(() => [{ lang: 'ta-IN' }]);
    const said = speak('late', 'ta'); // still looking for its voice
    stopSpeaking();
    await expect(said).resolves.toBe(true);
    expect(spoken).toEqual([]);
  });

  it('stopSpeaking is safe where there is no speech', () => {
    expect(() => stopSpeaking()).not.toThrow();
  });
});
