import { describe, expect, it } from 'vitest';
import { parseWire, sameWire, wireFrom, wireTextOf } from './wire';

describe('wire', () => {
  it('reads 0.1 to 10, with a point or a comma', () => {
    expect([parseWire('0.1'), parseWire('0,40'), parseWire(' 10 ')]).toEqual([0.1, 0.4, 10]);
    expect([parseWire('0'), parseWire('10.1'), parseWire('-1'), parseWire('2kg')]).toEqual([null, null, null, null]);
  });
  it('is optional, but needs both numbers', () => {
    expect(wireFrom({ massKg: '', gPerM: ' ' })).toBeUndefined();
    expect(wireFrom({ massKg: '2', gPerM: '' })).toBe('bad');
    expect(wireFrom({ massKg: '2', gPerM: '50' })).toBe('bad');
    const w = wireFrom({ massKg: '2', gPerM: '0.4' });
    expect(w).toMatchObject({ massKg: 2 });
    expect((w as { massPerM: number }).massPerM).toBeCloseTo(0.0004, 9);
  });
});

describe('sameWire', () => {
  const wire = { massKg: 2, massPerM: 0.0004 };
  it('sees a change in the weight or in the wire', () => {
    expect(sameWire(wire, { ...wire })).toBe(true);
    expect(sameWire(wire, { ...wire, massPerM: 0.0006 })).toBe(false);
    expect(sameWire(wire, { ...wire, massKg: 1 })).toBe(false);
    expect(sameWire(wire, undefined)).toBe(false);
    expect(sameWire(undefined, undefined)).toBe(true);
  });
  it('puts a saved wire back in the boxes', () => {
    expect(wireTextOf({ massKg: 0.25, massPerM: 0.405 / 1000 })).toEqual({ massKg: '0.25', gPerM: '0.405' });
    expect(wireTextOf(undefined)).toEqual({ massKg: '', gPerM: '' });
  });
});
