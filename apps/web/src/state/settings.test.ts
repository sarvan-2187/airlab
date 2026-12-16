import { describe, expect, it } from 'vitest';
import { parseLengthM } from './settings';

describe('parseLengthM', () => {
  it('accepts metres between 0.2 and 3.0', () => {
    expect(parseLengthM('1.0')).toBe(1);
    expect(parseLengthM(' 0.85 ')).toBeCloseTo(0.85);
    expect(parseLengthM('0,5')).toBeCloseTo(0.5); // comma decimal, common on Indian keyboards
  });

  it('rejects centimetres typed by mistake and other bad input', () => {
    expect(parseLengthM('100')).toBeNull();
    expect(parseLengthM('0.05')).toBeNull();
    expect(parseLengthM('')).toBeNull();
    expect(parseLengthM('abc')).toBeNull();
    expect(parseLengthM('-1')).toBeNull();
  });
});
