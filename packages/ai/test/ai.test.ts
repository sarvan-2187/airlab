import { describe, expect, it } from 'vitest';
import { mockRunResult } from '@airlab/contracts';
import { createExplainer, detectTier, speak } from '../src/index';

describe('ai (stub)', () => {
  it('detectTier reports a tier and a reason', async () => {
    const report = await detectTier();
    expect(['full', 'lite', 'basic']).toContain(report.tier);
    expect(report.reason.length).toBeGreaterThan(0);
  });

  it('explainer resolves with text for the asked tier', async () => {
    const explainer = await createExplainer('lite');
    expect(explainer.tier).toBe('lite');
    await expect(explainer.explain(mockRunResult(), 'en')).resolves.toMatch(/m\/s²/);
  });

  it('speak resolves to a boolean', async () => {
    await expect(speak('hello', 'hi')).resolves.toBeTypeOf('boolean');
  });
});
