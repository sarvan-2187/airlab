import { describe, expect, it } from 'vitest';
import { blankSetup, nudgeLc, readSetup, withUnit } from './wire';
import type { SetupText } from './wire';

const S: SetupText = { lengthCm: '80.0', diameterMm: '0.40', material: 'constantan', unit: 'A', lcI: '0.02', lcV: '0.10' };
const bad = (s: SetupText) => {
  const r = readSetup(s);
  return r.ok ? [] : r.bad;
};

describe('readSetup', () => {
  it('gives SI units', () => {
    const r = readSetup(S);
    if (!r.ok) throw new Error('should read');
    expect(r.run.wire.lengthM).toBeCloseTo(0.8, 12);
    expect(r.run.wire.diameterM).toBeCloseTo(0.0004, 12);
    expect(r.run).toMatchObject({ unit: 'A', lc: { i: 0.02, v: 0.1 }, wire: { material: 'constantan' } });
  });
  it('reads a milliammeter', () => {
    const r = readSetup({ ...S, unit: 'mA', lcI: '10' });
    expect(r.ok && r.run.lc.i).toBeCloseTo(0.01, 12);
  });
  it('names every box that does not read', () => {
    expect(bad(blankSetup())).toEqual(['lengthCm', 'diameterMm']);
    expect(bad({ ...S, diameterMm: '0' })).toEqual(['diameterMm']);
    expect(bad({ ...S, diameterMm: '40' })).toEqual(['diameterMm']);
    expect(bad({ ...S, lcI: '0', lcV: '2' })).toEqual(['lcI', 'lcV']);
    expect(bad({ ...S, lcI: '10' })).toEqual(['lcI']);
    expect(bad({ ...S, lengthCm: '0,5' })).toEqual(['lengthCm']);
  });
});

describe('units and steps', () => {
  it('converts the least count with the unit', () => {
    expect(withUnit(S, 'mA')).toMatchObject({ unit: 'mA', lcI: '20' });
    expect(withUnit(withUnit(S, 'mA'), 'A').lcI).toBe('0.02');
    expect(withUnit(S, 'A')).toEqual(S);
    expect(withUnit({ ...S, lcI: 'x' }, 'mA').lcI).toBe('x');
  });
  it('steps a least count through 1, 2, 5', () => {
    expect(nudgeLc('0.02', 1)).toBe('0.05');
    expect(nudgeLc('0.05', 1)).toBe('0.1');
    expect(nudgeLc('0.1', -1)).toBe('0.05');
    expect(nudgeLc('20', -1)).toBe('10');
    expect(nudgeLc('0.03', 1)).toBe('0.05');
    expect(nudgeLc('', 1)).toBe('0.1');
  });
});
