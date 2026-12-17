import { afterEach, describe, expect, it, vi } from 'vitest';
import { explanationTemplate } from '@airlab/content';
import { mockRunResult } from '@airlab/contracts';
import { createExplainer, detectTier, speak } from '../src/index';
import { clearTierCache } from '../src/detectTier';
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
});

describe('createExplainer', () => {
  it('Basic gives the explanation template for the run', async () => {
    const explainer = await createExplainer('basic');
    expect(explainer.tier).toBe('basic');
    for (const result of [mockRunResult(), { ...mockRunResult(), mistakes: [] }]) {
      await expect(explainer.explain(result, 'en')).resolves.toBe(explanationTemplate(result, 'en'));
    }
  });

  it('reports Basic for tiers with no model yet, so template text is never labelled AI', async () => {
    for (const tier of ['lite', 'full'] as const) {
      const explainer = await createExplainer(tier);
      expect(explainer.tier).toBe('basic');
      await expect(explainer.explain(mockRunResult(), 'ta')).resolves.toBe(explanationTemplate(mockRunResult(), 'ta'));
    }
  });
});
