import { describe, expect, it } from 'vitest';
import { analyseOhms, expectedOhms, oddReadings } from '../../../src/experiments/ohms-law';
import type { LeastCounts, OhmsReading, OhmsWire } from '../../../src/experiments/ohms-law';

const I = [0.1, 0.18, 0.26, 0.34, 0.42, 0.5];
const V = [0.3, 0.55, 0.85, 1.05, 1.3, 1.55];
const RUN: OhmsReading[] = I.map((i, k) => ({ i, v: V[k]! }));
const WIRE: OhmsWire = { lengthM: 0.8, diameterM: 0.4e-3, material: 'constantan' };
const LC: LeastCounts = { v: 0.1, i: 0.02 };
const COPPER: OhmsWire = { lengthM: 8, diameterM: 0.2e-3, material: 'copper' };

const ids = (r: ReturnType<typeof analyseOhms>) => r.mistakes.map((m) => m.id);
const run = (readings: OhmsReading[], wire = WIRE, lc = LC) => analyseOhms(readings, wire, lc);
const shift = (by: number) => RUN.map((r) => ({ ...r, v: r.v + by }));

describe('analyseOhms', () => {
  it('works the example: slope, resistance per metre, resistivity', () => {
    const r = run(RUN);
    expect(r.ohms).toBeCloseTo(3.107, 3);
    expect(r.offsetV).toBeCloseTo(0.001, 3);
    expect(r.ohmsErr).toBeCloseTo(0.068, 3);
    expect(r.ohmsPerM).toBeCloseTo(3.884, 3);
    expect(r.areaM2 * 1e7).toBeCloseTo(1.2566, 4);
    expect(r.rho! * 1e7).toBeCloseTo(4.88, 2);
    expect(r.rhoErr! * 1e7).toBeCloseTo(0.16, 2);
    expect(r.diffPercent).toBeCloseTo(-0.4, 1);
    expect(r.used).toBe(6);
    expect(r.rows[0]!.ratio).toBeCloseTo(3, 9);
    expect(r.mistakes).toEqual([]);
  });

  it('too_few: three readings', () => {
    const m = run([RUN[0]!, RUN[2]!, RUN[4]!]).mistakes[0];
    expect(m).toMatchObject({ id: 'too_few', value: 3 });
  });

  it('narrow_range: 0.30 to 0.50 A fires, 0.25 to 0.50 A does not', () => {
    const spread = (from: number) => [0, 1, 2, 3, 4, 5].map((k) => from + ((0.5 - from) * k) / 5).map((i) => ({ i, v: 3.1 * i }));
    const m = run(spread(0.3)).mistakes[0];
    expect(m?.id).toBe('narrow_range');
    expect(m?.value).toBeCloseTo(1.67, 2);
    expect(ids(run(spread(0.25)))).not.toContain('narrow_range');
  });

  it('outlier: marks the reading, leaves it out of the line, keeps what was typed', () => {
    const wrong = RUN.map((r, k) => (k === 2 ? { ...r, v: r.v + 0.5 } : r));
    const r = run(wrong);
    expect(r.mistakes[0]).toMatchObject({ id: 'outlier', reading: 2 });
    expect(r.mistakes[0]!.value).toBeGreaterThan(0.4);
    expect(Math.abs(r.ohms! / 3.107 - 1)).toBeLessThan(0.03);
    expect(r.used).toBe(5);
    expect(r.rows[2]).toMatchObject({ v: 1.35, odd: true });
    expect(oddReadings(wrong, LC)).toEqual([2]);
    expect(oddReadings(wrong.slice(0, 3), LC)).toEqual([]); // three points cannot say which is wrong
  });

  it('not_through_origin: a 0.3 V zero error either way, and the slope stays the same', () => {
    for (const by of [0.3, -0.3]) {
      const r = run(shift(by));
      expect(ids(r)).toEqual(['not_through_origin']);
      expect(r.mistakes[0]!.value).toBeCloseTo(by, 1);
      expect(r.ohms).toBeCloseTo(3.107, 3);
    }
    expect(run(shift(0.1)).mistakes).toEqual([]);
  });

  it('heating: a bending line is not blamed on the voltmeter', () => {
    const hot = I.map((i) => ({ i, v: Math.round(4.28 * i * (1 + 0.23 * (i / 0.5) ** 2) * 20) / 20 }));
    const r = run(hot, COPPER);
    expect(r.mistakes[0]?.id).toBe('heating');
    expect(r.mistakes[0]!.value).toBeGreaterThan(5);
    expect(ids(r)).not.toContain('not_through_origin');
  });

  it('rho_suspect: 0.50 mm typed for 0.40 mm, unless the material is unknown', () => {
    const r = run(RUN, { ...WIRE, diameterM: 0.5e-3 });
    expect(ids(r)).toEqual(['rho_suspect']);
    expect(r.mistakes[0]!.value).toBeCloseTo(55.6, 0);
    const u = run(RUN, { ...WIRE, diameterM: 0.5e-3, material: 'unknown' });
    expect(u.mistakes).toEqual([]);
    expect(u.diffPercent).toBeNull();
    expect(u.bookRho).toBeNull();
  });

  it('names a wrong reading and a zero error together', () => {
    const r = run(shift(0.3).map((x, k) => (k === 2 ? { ...x, v: x.v + 0.6 } : x)));
    expect(ids(r)).toEqual(['outlier', 'not_through_origin']);
    expect(Math.abs(r.ohms! / 3.107 - 1)).toBeLessThan(0.03);
  });

  it('never blames a careful run for reading between the divisions', () => {
    let s = 11;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647 - 0.5;
    const read = (x: number, lc: number) => Math.round((x + (rnd() * lc) / 2) / (lc / 2)) * (lc / 2);
    for (const [material, rho, top] of [['constantan', 4.9e-7, 0.5], ['nichrome', 1e-6, 0.35]] as const) {
      const wire = { ...WIRE, material };
      const ohms = (rho * wire.lengthM) / ((Math.PI * wire.diameterM ** 2) / 4);
      for (let t = 0; t < 500; t++) {
        const readings = [0.2, 0.36, 0.52, 0.68, 0.84, 1].map((f) => ({ i: read(f * top, LC.i), v: read(f * top * ohms, LC.v) }));
        expect(run(readings, wire).mistakes).toEqual([]);
      }
    }
  });

  it('gives no number, and no NaN, when there is no line to draw', () => {
    const same = { v: 1, i: 0.3 };
    for (const readings of [[], [same], [same, same, same], [{ v: 0, i: 0 }]]) {
      const r = run(readings);
      expect(r.ohms).toBeNull();
      expect(r.rho).toBeNull();
      expect(JSON.stringify(r)).not.toMatch(/NaN|Infinity/);
      expect(Object.values(r).some((x) => typeof x === 'number' && !Number.isFinite(x))).toBe(false);
      expect(r.rows.every((x) => Number.isFinite(x.ratio))).toBe(true);
      expect(r.mistakes[0]?.id).toBe('too_few');
    }
  });

  it('does not call scattered readings a line', () => {
    const messy = [0.6, 0.4, 1.4, 1.0, 2.2, 1.6].map((v, k) => ({ v, i: 0.1 * (k + 1) }));
    expect(run(messy).scattered).toBe(true);
    expect(run(RUN).scattered).toBe(false);
    expect(run([]).scattered).toBe(false);
    // Half-division reading errors never add up to this.
    for (const by of [0.05, -0.05]) expect(run(RUN.map((r, k) => ({ ...r, v: r.v + (k % 2 ? by : -by) }))).scattered).toBe(false);
  });

  it('allows the same pair typed twice', () => {
    expect(run([...RUN, RUN[3]!]).ohms).toBeCloseTo(3.1, 1);
  });
});

describe('expectedOhms', () => {
  it('warns about short copper before any reading', () => {
    expect(expectedOhms({ ...WIRE, material: 'copper' })).toBeCloseTo(0.107, 3);
    expect(expectedOhms({ ...WIRE, material: 'unknown' })).toBeNull();
  });
});
