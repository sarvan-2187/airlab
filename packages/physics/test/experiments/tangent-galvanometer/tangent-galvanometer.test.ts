import { describe, expect, it } from 'vitest';
import { TG_PLACES, analyseTangent, coilField, deflectionDeg } from '../../../src/experiments/tangent-galvanometer/index';
import type { TgReading } from '../../../src/experiments/tangent-galvanometer/index';

const coil = { turns: 50, radiusM: 0.08 };
const BH = 40e-6;
/** Readings of a perfect instrument in a 40 microtesla field. */
const at = (i: number, off = 0): TgReading => ({ i, forwardDeg: deflectionDeg(i, coil, BH, off), reverseDeg: deflectionDeg(-i, coil, BH, off) });
const good = [0.07, 0.09, 0.11, 0.14].map((i) => at(i));
const ids = (r: ReturnType<typeof analyseTangent>) => r.mistakes.map((m) => m.id);

describe('the tangent law', () => {
  it('gives the field at the centre of a coil, B = mu0 n I / 2r', () => {
    // 4 pi x 10^-7 x 50 x 0.1 / 0.16 = 39.27 microtesla
    expect(coilField(0.1, coil) * 1e6).toBeCloseTo(39.27, 2);
  });
  it('turns the needle 45 degrees when the two fields are equal, and the other way with the current reversed', () => {
    const i = BH / coilField(1, coil);
    expect(deflectionDeg(i, coil, BH)).toBeCloseTo(45, 6);
    expect(deflectionDeg(-i, coil, BH)).toBeCloseTo(-45, 6);
    expect(deflectionDeg(0, coil, BH)).toBe(0);
  });
  it('reads unevenly on the two sides when the coil is off the meridian', () => {
    const i = BH / coilField(1, coil);
    // cos 10 / (1 + sin 10) = 0.839 and cos 10 / (1 - sin 10) = 1.192
    expect(deflectionDeg(i, coil, BH, 10)).toBeCloseTo(40, 6);
    expect(deflectionDeg(-i, coil, BH, 10)).toBeCloseTo(-50, 6);
  });
});

describe('the calculation (Virtual Labs, tangent galvanometer: K = I / tan θ, B_H = mu0 n K / 2a)', () => {
  it('matches a worked example by hand', () => {
    // n = 50, r = 8 cm. I = 0.10 A at 45 and 45 degrees: K = 0.10 A, B_H = 39.27 microtesla.
    const r = analyseTangent([{ i: 0.1, forwardDeg: 45, reverseDeg: -45 }], coil);
    expect(r.rows[0]!.meanDeg).toBe(45);
    expect(r.rows[0]!.k).toBeCloseTo(0.1, 9);
    expect(r.bhT! * 1e6).toBeCloseTo(39.27, 2);
  });
  it('gets the field back from perfect readings, and no mistakes', () => {
    const r = analyseTangent(good, coil, { expectedT: 40e-6 });
    expect(r.k).toBeCloseTo(0.10186, 4);
    expect(r.bhT! * 1e6).toBeCloseTo(40, 6);
    expect(r.diffPercent).toBeCloseTo(0, 6);
    expect(r.mistakes).toEqual([]);
  });
  it('averages forward and reversed sizes, whatever their signs', () => {
    const r = analyseTangent([{ i: 0.1, forwardDeg: -44, reverseDeg: 46 }], coil);
    expect(r.rows[0]).toMatchObject({ forwardDeg: 44, reverseDeg: 46, meanDeg: 45 });
  });
  it('stays within 2% with half a degree of reading error, and says how sure it is', () => {
    const wobble = [0.5, -0.4, 0.3, -0.5];
    const r = analyseTangent(good.map((g, k) => ({ ...g, forwardDeg: g.forwardDeg + wobble[k]! })), coil);
    expect(Math.abs(r.bhT! * 1e6 - 40)).toBeLessThan(0.8);
    expect(r.bhErrT! * 1e6).toBeGreaterThan(0.05);
    expect(r.bhErrT! * 1e6).toBeLessThan(0.8);
  });
  it('has no result without a usable reading, and no uncertainty from one', () => {
    expect(analyseTangent([], coil)).toMatchObject({ k: null, bhT: null, bhErrT: null, diffPercent: null });
    expect(analyseTangent([{ i: 0.1, forwardDeg: 0, reverseDeg: 0 }, { i: 0.1, forwardDeg: 90, reverseDeg: 90 }], coil).bhT).toBeNull();
    expect(analyseTangent([good[0]!], coil).bhErrT).toBeNull();
  });
});

describe('mistake rules', () => {
  it('needle_lost above 10% of frames', () => {
    expect(ids(analyseTangent(good, coil, { lostFraction: 0.1 }))).toEqual([]);
    expect(analyseTangent(good, coil, { lostFraction: 0.12 }).mistakes[0]).toMatchObject({ id: 'needle_lost', value: 12 });
  });
  it('not_in_meridian above 4 degrees between the two sides, naming the worst reading', () => {
    expect(ids(analyseTangent([0.07, 0.09, 0.11, 0.14].map((i) => at(i, 3)), coil))).toEqual([]);
    const r = analyseTangent([good[0]!, good[1]!, at(0.11, 10)], coil);
    expect(r.mistakes[0]).toMatchObject({ id: 'not_in_meridian', reading: 2, severity: 'strong' });
    expect(r.mistakes[0]!.value).toBeGreaterThan(9);
  });
  it('angle_out_of_range outside 30 to 60 degrees', () => {
    const edge = (deg: number): TgReading => ({ i: 0.10186 * Math.tan((deg * Math.PI) / 180), forwardDeg: deg, reverseDeg: -deg });
    expect(ids(analyseTangent([edge(30), edge(45), edge(60)], coil))).toEqual([]);
    expect(analyseTangent([edge(45), edge(50), edge(70)], coil).mistakes[0]).toMatchObject({ id: 'angle_out_of_range', value: 70, reading: 2 });
    expect(analyseTangent([edge(20), edge(45), edge(50)], coil).mistakes[0]).toMatchObject({ id: 'angle_out_of_range', value: 20, reading: 0 });
  });
  it('zero_drift above 2 degrees either way', () => {
    expect(ids(analyseTangent(good, coil, { zeroDriftDeg: -2 }))).toEqual([]);
    expect(analyseTangent(good, coil, { zeroDriftDeg: -2.5 }).mistakes[0]).toMatchObject({ id: 'zero_drift', value: 2.5 });
  });
  it('too_few below 3 currents', () => {
    expect(analyseTangent(good.slice(0, 2), coil).mistakes[0]).toMatchObject({ id: 'too_few', value: 2 });
    // The same current three times is one current.
    expect(ids(analyseTangent([good[1]!, good[1]!, good[1]!], coil))).toEqual(['too_few']);
  });
  it('bh_suspect outside 25 to 45 microtesla, as when the diameter is typed for the radius', () => {
    const r = analyseTangent(good, { turns: 50, radiusM: 0.16 });
    expect(r.mistakes.map((m) => m.id)).toEqual(['bh_suspect']);
    expect(r.mistakes[0]!.value).toBeCloseTo(20, 6);
    expect(ids(analyseTangent(good, { turns: 50, radiusM: 0.04 }))).toEqual(['bh_suspect']);
  });
  it('lists them in rule order', () => {
    const r = analyseTangent([at(0.02, 12), at(0.4, 12)], { turns: 50, radiusM: 0.4 }, { lostFraction: 0.3, zeroDriftDeg: 5 });
    expect(ids(r)).toEqual(['needle_lost', 'not_in_meridian', 'angle_out_of_range', 'zero_drift', 'too_few', 'bh_suspect']);
  });
});

it('keeps every place inside the Indian range', () => {
  for (const t of Object.values(TG_PLACES)) {
    expect(t).toBeGreaterThan(25e-6);
    expect(t).toBeLessThan(45e-6);
  }
  expect(TG_PLACES.chennai * 1e6).toBeCloseTo(40.7, 3);
});
