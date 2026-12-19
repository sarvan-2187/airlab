import { describe, expect, it } from 'vitest';
import { fromInputs, toInputs } from './runs';

describe('saved inputs', () => {
  const readings = [{ lengthM: 0.5, plucksHz: [221.1, 221.3], tries: 4 }];
  it('come back as they were saved', () => {
    expect(fromInputs(toInputs(readings, { massKg: 2, massPerM: 0.0004 }))).toEqual({ readings, wire: { massKg: 2, massPerM: 0.0004 } });
    expect(fromInputs(toInputs(readings, undefined))).toEqual({ readings, wire: undefined });
  });
  it('opens a damaged run with no readings instead of failing', () => {
    expect(fromInputs({ readings: '{oops' })).toEqual({ readings: [], wire: undefined });
    expect(fromInputs({ readings: '[{"lengthM":"x"}]' }).readings).toEqual([]);
    expect(fromInputs({}).readings).toEqual([]);
  });
});
