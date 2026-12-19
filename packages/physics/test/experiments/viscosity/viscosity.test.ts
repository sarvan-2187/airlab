import { describe, expect, it } from 'vitest';
import { analyseDrops, reynolds, simulateDrop, steadyStretch, stokesEta, wallFactor } from '../../../src/experiments/viscosity/drops';

// Research figures (docs/design/viscosity/research.md): 3 mm steel ball in
// pure glycerine at 30 C (eta 0.612 Pa s, sigma 1261) falls at 5.28 cm/s, Re 0.33.
const R = 1.5e-3;

describe('viscosity: Stokes formulas', () => {
  it('gives the research steady speed back as eta', () => {
    expect(stokesEta(R, 7850, 1261, 0.0528)).toBeCloseTo(0.612, 2);
  });
  it('gives the Result-screen worked example: v 4.10 cm/s -> 0.788 Pa s, Re 0.20', () => {
    const eta = stokesEta(R, 7850, 1261, 0.041);
    expect(eta).toBeCloseTo(0.788, 3);
    expect(reynolds(1261, 0.041, 0.003, eta)).toBeCloseTo(0.2, 2);
  });
  it('Ladenburg factor for a 3 mm ball in a 2.5 cm jar is 1.29', () => {
    expect(wallFactor(R, 0.0125)).toBeCloseTo(1.288, 3);
  });
});

describe('viscosity: steady stretch', () => {
  it('finds the steady speed of a simulated drop within 1%', () => {
    const s = steadyStretch(simulateDrop(0.041, 0.005, 30, 0.15))!;
    expect(s.speed).toBeCloseTo(0.041, 3);
    expect(s.lengthM).toBeGreaterThan(0.1);
  });
  it('a ball still speeding up has no long steady stretch', () => {
    const s = steadyStretch(simulateDrop(0.041, 2, 30, 0.15));
    expect(s === null || s.lengthM < 0.05).toBe(true);
  });
});

const clean = (vt = 0.041) => [0.99, 1.0, 1.01].map((k) => simulateDrop(vt * k, 0.005, 30, 0.15));
const base = { diameterM: 0.003, ballDensity: 7850, liquidDensity: 1261, jarDiameterM: 0.05 };
const ids = (r: ReturnType<typeof analyseDrops>) => r.mistakes.map((m) => m.id);

describe('viscosity: rules', () => {
  it('a clean run fires nothing and gives eta near 0.788', () => {
    const r = analyseDrops({ ...base, drops: clean() });
    expect(ids(r)).toEqual([]);
    expect(r.eta).toBeCloseTo(0.788, 2);
  });
  it('bead_lost when over 10% of frames miss the bead', () => {
    const drops = clean();
    drops[0] = simulateDrop(0.041, 0.005, 30, 0.15, 5);
    expect(ids(analyseDrops({ ...base, drops }))[0]).toBe('bead_lost');
  });
  it('not_terminal when timing includes the speeding-up part', () => {
    const drops = [1, 1, 1].map(() => simulateDrop(0.041, 2, 30, 0.15));
    expect(ids(analyseDrops({ ...base, drops }))).toContain('not_terminal');
  });
  it('fast_fall when Re is over 1', () => {
    const r = analyseDrops({ ...base, liquidDensity: 1261, ballDensity: 7850, drops: clean(0.6) });
    expect(ids(r)).toContain('fast_fall');
  });
  it('wall_too_close when the jar is under 10 x the ball', () => {
    expect(ids(analyseDrops({ ...base, jarDiameterM: 0.025, drops: clean() }))).toEqual(['wall_too_close']);
  });
  it('too_few_beads under 3 drops', () => {
    expect(ids(analyseDrops({ ...base, drops: clean().slice(0, 2) }))).toEqual(['too_few_beads']);
  });
  it('spread when one ball is 20% slow (bubble)', () => {
    const drops = clean();
    drops[2] = simulateDrop(0.041 * 0.8, 0.005, 30, 0.15);
    expect(ids(analyseDrops({ ...base, drops }))).toEqual(['spread']);
  });
  it('keeps rule order: the main mistake is the first that fires', () => {
    const r = analyseDrops({ ...base, jarDiameterM: 0.025, drops: clean().slice(0, 2) });
    expect(ids(r)).toEqual(['wall_too_close', 'too_few_beads']);
  });
});
