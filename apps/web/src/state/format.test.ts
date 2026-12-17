import { describe, expect, it } from 'vitest';
import { plusMinus, signed } from './format';

describe('plusMinus', () => {
  it('rounds up', () => expect(plusMinus(0.0213)).toBe('0.03'));
  it('keeps an exact value', () => expect(plusMinus(0.02)).toBe('0.02'));
  it('never shows zero', () => expect(plusMinus(0)).toBe('0.01'));
});

describe('signed', () => {
  it('marks a rise', () => expect(signed(0.7)).toBe('+0.70'));
  it('marks a fall', () => expect(signed(-0.05)).toBe('−0.05'));
});
