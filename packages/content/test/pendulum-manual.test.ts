import { describe, expect, it } from 'vitest';
import { PENDULUM_PRECAUTIONS, pendulumManualT } from '../src/experiments/pendulum/manual';
import type { PendulumManualKey } from '../src/experiments/pendulum/manual';

const KEYS: PendulumManualKey[] = [
  'pm.aimText',
  'pm.apparatusText',
  'pm.lengthTitle',
  'pm.lengthText',
  'pm.timingTitle',
  'pm.timingText',
  'pm.precautions',
  ...PENDULUM_PRECAUTIONS,
  'pm.resultCurve',
  'pm.resultLine',
  'pm.resultSeconds',
  'pm.resultSecondsNeed',
  'pm.resultG',
  'pm.ltTitle',
  'pm.ltNote',
  'pm.ltSummary',
];

describe('pendulum record from the manual', () => {
  it('has every line in every language, different from English outside English', () => {
    for (const lang of ['hi', 'te', 'ta', 'kn'] as const) {
      for (const key of KEYS) {
        const text = pendulumManualT(key, lang);
        expect(text.length).toBeGreaterThan(0);
        expect(text).not.toBe(pendulumManualT(key, 'en'));
      }
    }
  });

  it('carries the manual aim, L = l + r + e and both angle limits', () => {
    expect(pendulumManualT('pm.aimText', 'en')).toContain('L–T²');
    expect(pendulumManualT('pm.aimText', 'en')).toContain('second’s pendulum');
    for (const lang of ['en', 'hi', 'te', 'ta', 'kn'] as const) {
      expect(pendulumManualT('pm.lengthText', lang)).toContain('L = l + r + e');
      expect(pendulumManualT('pm.precaution3', lang)).toContain('15°');
      expect(pendulumManualT('pm.precaution3', lang)).toContain('10°');
    }
  });

  it('uses no em dashes', () => {
    for (const key of KEYS) expect(pendulumManualT(key, 'en')).not.toContain('—');
  });
});
