import { describe, expect, it } from 'vitest';
import type { TierReport } from '@airlab/contracts';
import { tierFor } from './ai';

const report = (tier: TierReport['tier']) => () => Promise.resolve<TierReport>({ tier, reason: 'test' });

describe('tierFor', () => {
  it('uses a manual choice without running the check', async () => {
    let ran = false;
    const detect = () => {
      ran = true;
      return Promise.resolve<TierReport>({ tier: 'lite', reason: 'test' });
    };
    expect(await tierFor('basic', 50, detect)).toBe('basic');
    expect(ran).toBe(false);
  });

  it('uses the detected tier on auto', async () => {
    expect(await tierFor('auto', 50, report('lite'))).toBe('lite');
  });

  it('falls back to basic when the check is still running', async () => {
    const slow = () => new Promise<TierReport>(() => {});
    expect(await tierFor('auto', 20, slow)).toBe('basic');
  });

  it('falls back to basic when the check fails', async () => {
    expect(await tierFor('auto', 50, () => Promise.reject(new Error('no gpu')))).toBe('basic');
  });
});
