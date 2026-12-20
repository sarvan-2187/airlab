import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearTierCache, NO_MODEL_DOWNLOADED, pickTierFromSpeeds, runSpeedCheck } from '../src/detectTier';

afterEach(() => {
  vi.unstubAllGlobals();
  clearTierCache();
});

describe('pickTierFromSpeeds', () => {
  it('is Basic without WebGPU', () => {
    expect(pickTierFromSpeeds(false, [], '8 GB')).toEqual({ tier: 'basic', reason: 'WebGPU missing' });
  });

  it('says no model is downloaded when none is', () => {
    const r = pickTierFromSpeeds(true, [{ id: 'full', downloaded: false }, { id: 'lite', downloaded: false }], '8 GB');
    expect(r.reason).toBe(NO_MODEL_DOWNLOADED);
  });

  it('picks Full when Full clears 8 tok/s, even if Lite is faster', () => {
    const r = pickTierFromSpeeds(
      true,
      [
        { id: 'full', downloaded: true, tokensPerSec: 19.9, passes: true },
        { id: 'lite', downloaded: true, tokensPerSec: 27, passes: true },
      ],
      '8 GB',
    );
    expect(r).toEqual({ tier: 'full', reason: 'speed test 19.9 tok/s, 8 GB', tokensPerSec: 19.9 });
  });

  it('falls to Lite, and counts Mini as Lite', () => {
    expect(
      pickTierFromSpeeds(true, [{ id: 'full', downloaded: true, tokensPerSec: 5, passes: false }, { id: 'lite', downloaded: true, tokensPerSec: 12, passes: true }], '6 GB').tier,
    ).toBe('lite');
    expect(pickTierFromSpeeds(true, [{ id: 'mini', downloaded: true, tokensPerSec: 9, passes: true }], '4 GB').tier).toBe('lite');
  });

  it('is Basic when no model clears the bar, and says the best speed', () => {
    const r = pickTierFromSpeeds(true, [{ id: 'lite', downloaded: true, tokensPerSec: 5.2, passes: false }, { id: 'mini', downloaded: true, error: 'failed to load: x' }], '4 GB');
    expect(r).toEqual({ tier: 'basic', reason: 'speed test 5.2 tok/s, below 8', tokensPerSec: 5.2 });
  });
});

describe('runSpeedCheck', () => {
  it('without WebGPU it times nothing and lists every model as not on the phone', async () => {
    vi.stubGlobal('navigator', {});
    const onModel = vi.fn();
    const c = await runSpeedCheck(onModel);
    expect(c.webgpu).toBe(false);
    expect(c.models.map((m) => [m.id, m.downloaded])).toEqual([
      ['full', false],
      ['lite', false],
      ['mini', false],
    ]);
    expect(c.report.tier).toBe('basic');
    expect(onModel).not.toHaveBeenCalled();
  });
});

describe('tier change event', () => {
  it('is announced when the speed check saves a level', async () => {
    const seen: string[] = [];
    const target = new EventTarget();
    vi.stubGlobal('dispatchEvent', (e: Event) => {
      seen.push(e.type);
      return target.dispatchEvent(e);
    });
    vi.stubGlobal('navigator', {});
    await runSpeedCheck();
    expect(seen).toEqual(['airlab:tier-changed']);
  });
});
