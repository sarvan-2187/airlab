import { describe, expect, it } from 'vitest';
import { analyseTangent } from '@airlab/physics/experiments/tangent-galvanometer';
import { readCoil, isCoil } from './coil';
import { cells, HEAD, points, recordResult, reel, working } from './working';

const coil = { turns: 50, radiusM: 0.08 };
const readings = [0.08, 0.1, 0.12].map((i) => {
  const deg = (Math.atan(i / 0.1) * 180) / Math.PI;
  return { i, forwardDeg: deg + 1, reverseDeg: -(deg - 1) };
});
const r = analyseTangent(readings, coil, { expectedT: 40.7e-6 });
const LANGS = ['en', 'hi', 'te', 'ta', 'kn'] as const;

describe('the working', () => {
  it('shows the numbers the physics found, in the manual order', () => {
    const lines = working(r, coil, 'chennai', 'en').map((w) => w.line.replace(/\u00a0/g, ' '));
    expect(lines[0]).toBe('n = 50 turns, r = 8 cm, μ₀ = 4π × 10⁻⁷ T m/A');
    expect(lines[3]).toMatch(/^K = 0\.100 A$/);
    expect(lines[4]).toBe('Bₕ = μ₀ n K ÷ 2r = (4π × 10⁻⁷ × 50 × 0.100) ÷ (2 × 0.08)');
    expect(lines[5]).toBe(`Bₕ = ${(r.bhT! * 1e6).toFixed(1)} × 10⁻⁶ T = 39.3 μT`);
    expect(lines[6]).toBe('40.7 μT, so the difference is −3.5%');
  });
  it('leaves out the place when none was given, and everything without a result', () => {
    expect(working(analyseTangent(readings, coil), coil, '', 'en')).toHaveLength(6);
    expect(working(analyseTangent([], coil), coil, '', 'en')).toEqual([]);
    expect(reel(analyseTangent([], coil), coil, 'en')).toBeNull();
  });
  it('fills every gap in every language', () => {
    for (const bad of [r, analyseTangent(readings.slice(0, 1), coil, { lostFraction: 0.5, zeroDriftDeg: 4 })]) {
      for (const lang of LANGS) {
        const film = reel(bad, coil, lang)!;
        const said = [...film.narration, film.meaning, recordResult(bad, lang), ...points(bad, lang).flatMap((p) => [p.title, p.advice, p.figure]), ...working(bad, coil, 'chennai', lang).flatMap((w) => [w.label, w.line])];
        for (const s of said) expect(s).not.toMatch(/\{|NaN|undefined/);
        expect(film.narration).toHaveLength(film.steps.length);
        expect(film.poses).toHaveLength(film.steps.length);
      }
    }
  });
  it('has one cell for each heading', () => {
    for (const row of cells(r)) expect(row).toHaveLength(HEAD.length);
    expect(cells(r)[1]).toEqual(['2', '0.100', '46.0', '44.0', '45.0', '1.000', '0.100']);
  });
});

describe('the coil', () => {
  it('reads turns and radius, and names what is wrong', () => {
    expect(readCoil({ turns: '50', radiusCm: '8,5', place: '' })).toEqual({ ok: true, coil: { turns: 50, radiusM: 0.085 } });
    expect(readCoil({ turns: '2.5', radiusCm: '', place: '' })).toEqual({ ok: false, bad: ['turns', 'radiusCm'] });
    expect(isCoil({ turns: '1', radiusCm: '2', place: 'atlantis' })).toBe(false);
  });
});
