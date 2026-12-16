import { describe, expect, it } from 'vitest';
import { mockRunResult } from '@airlab/contracts';
import { explanationTemplate, t, vivaFor } from '../src/index';

describe('content (stub)', () => {
  it('t returns text or the key', () => {
    expect(t('app.name')).toBe('AirLab');
    expect(t('viva.title')).toBe('viva.title');
  });

  it('explanationTemplate puts the numbers in', () => {
    const text = explanationTemplate(mockRunResult(), 'en');
    expect(text).toContain('44°');
    expect(text).toContain('9.78');
  });

  it('vivaFor returns questions in the asked language with three options', () => {
    const qs = vivaFor('wide_release', 'ta');
    expect(qs.length).toBeGreaterThan(0);
    for (const q of qs) {
      expect(q.lang).toBe('ta');
      expect(q.options).toHaveLength(3);
    }
  });
});
