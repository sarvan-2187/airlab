// viscosity: falling-ball (Stokes) analysis. Pure, SI units, no DOM.
// Method and figures: docs/design/viscosity/research.md and spec.md.
import type { ExpMistake } from '@airlab/contracts';

export const G = 9.81;

/** In rule order. The first that fires is the main mistake. */
export type DropMistakeId = 'bead_lost' | 'not_terminal' | 'fast_fall' | 'wall_too_close' | 'too_few_beads' | 'spread';
export type DropMistake = ExpMistake<DropMistakeId>;

export const RULES = {
  lostFraction: 0.1, // // tune: share of frames without the bead
  steadyTolerance: 0.03, // speed within 3% of the stretch mean
  minSteadyM: 0.05, // // tune: steady stretch at least 5 cm
  maxReynolds: 1,
  minJarRatio: 10, // jar inner diameter at least 10 x bead diameter
  minDrops: 3,
  maxSpread: 0.1, // // tune: (max - min) / mean of eta
  fitWindow: 5, // samples in each sliding speed fit
} as const;

/** One tracked sample: time in s, depth below the top mark in m. */
export type DropSample = { t: number; y: number; found: boolean };

export type Stretch = { start: number; end: number; speed: number; lengthM: number };

/** Least-squares slope of y against t. */
export function slope(ts: number[], ys: number[]): number {
  const n = ts.length;
  if (n < 2) return 0;
  const mt = ts.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (ts[i]! - mt) * (ys[i]! - my);
    den += (ts[i]! - mt) ** 2;
  }
  return den === 0 ? 0 : num / den;
}

/** Sliding straight-line speeds, one per window, centred on its middle sample. */
export function slidingSpeeds(samples: DropSample[], window: number = RULES.fitWindow): number[] {
  const out: number[] = [];
  for (let i = 0; i + window <= samples.length; i++) {
    const w = samples.slice(i, i + window);
    out.push(slope(w.map((s) => s.t), w.map((s) => s.y)));
  }
  return out;
}

/**
 * The longest run of sliding speeds that all stay within `tol` of the run's
 * mean; its speed is one straight-line fit over the samples it covers.
 */
export function steadyStretch(samples: DropSample[], tol: number = RULES.steadyTolerance): Stretch | null {
  const seen = samples.filter((s) => s.found);
  const w = RULES.fitWindow;
  const v = slidingSpeeds(seen, w);
  let best: [number, number] | null = null;
  for (let i = 0; i < v.length; i++) {
    for (let j = v.length - 1; j >= i; j--) {
      if (best && j - i <= best[1] - best[0]) break;
      const run = v.slice(i, j + 1);
      const mean = run.reduce((a, b) => a + b, 0) / run.length;
      if (mean > 0 && run.every((x) => Math.abs(x - mean) <= tol * mean)) {
        best = [i, j];
        break;
      }
    }
  }
  if (!best) return null;
  const pts = seen.slice(best[0], best[1] + w);
  const speed = slope(pts.map((s) => s.t), pts.map((s) => s.y));
  const first = pts[0]!;
  const last = pts[pts.length - 1]!;
  return { start: first.t, end: last.t, speed, lengthM: last.y - first.y };
}

/** Stokes' law: eta = 2 r^2 (rho - sigma) g / (9 v), in Pa s. */
export function stokesEta(radiusM: number, ballDensity: number, liquidDensity: number, speed: number, g = G): number {
  return (2 * radiusM ** 2 * (ballDensity - liquidDensity) * g) / (9 * speed);
}

/** Re = sigma v d / eta. Stokes' law needs it under 1. */
export function reynolds(liquidDensity: number, speed: number, diameterM: number, eta: number): number {
  return (liquidDensity * speed * diameterM) / eta;
}

/** Ladenburg wall factor 1 + 2.4 r / R. Corrected eta = measured / factor. */
export function wallFactor(radiusM: number, jarRadiusM: number): number {
  return 1 + (2.4 * radiusM) / jarRadiusM;
}

export type DropsInput = {
  diameterM: number;
  ballDensity: number; // rho, kg/m^3
  liquidDensity: number; // sigma, kg/m^3
  jarDiameterM: number;
  drops: DropSample[][]; // one sample list per ball
};

export type DropRow = { speed: number; eta: number; lostFraction: number; steady: Stretch | null };

export type DropsResult = {
  eta: number; // mean, Pa s
  error: number; // standard error of the mean, Pa s
  speed: number; // mean steady speed, m/s
  reynolds: number;
  wallFactor: number;
  etaWallCorrected: number;
  spread: number; // (max - min) / mean of eta
  rows: DropRow[];
  mistakes: DropMistake[];
};

export function analyseDrops(input: DropsInput): DropsResult {
  const r = input.diameterM / 2;
  const rows: DropRow[] = input.drops.map((samples) => {
    const lost = samples.length ? samples.filter((s) => !s.found).length / samples.length : 1;
    const steady = steadyStretch(samples);
    const speed = steady?.speed ?? 0;
    const eta = speed > 0 ? stokesEta(r, input.ballDensity, input.liquidDensity, speed) : 0;
    return { speed, eta, lostFraction: lost, steady };
  });
  const good = rows.filter((x) => x.eta > 0);
  const n = good.length;
  const eta = n ? good.reduce((a, x) => a + x.eta, 0) / n : 0;
  const speed = n ? good.reduce((a, x) => a + x.speed, 0) / n : 0;
  const sd = n > 1 ? Math.sqrt(good.reduce((a, x) => a + (x.eta - eta) ** 2, 0) / (n - 1)) : 0;
  const etas = good.map((x) => x.eta);
  const spread = n > 1 ? (Math.max(...etas) - Math.min(...etas)) / eta : 0;
  const re = eta > 0 ? reynolds(input.liquidDensity, speed, input.diameterM, eta) : 0;
  const wf = wallFactor(r, input.jarDiameterM / 2);

  const mistakes: DropMistake[] = [];
  const worstLost = Math.max(0, ...rows.map((x) => x.lostFraction));
  if (worstLost > RULES.lostFraction) mistakes.push({ id: 'bead_lost', severity: worstLost > 0.25 ? 'strong' : 'warn', value: worstLost });
  const shortest = Math.min(...rows.map((x) => x.steady?.lengthM ?? 0));
  if (rows.length && shortest < RULES.minSteadyM) mistakes.push({ id: 'not_terminal', severity: 'strong', value: shortest });
  if (re > RULES.maxReynolds) mistakes.push({ id: 'fast_fall', severity: re > 2 ? 'strong' : 'warn', value: re });
  const ratio = input.jarDiameterM / input.diameterM;
  if (ratio < RULES.minJarRatio) mistakes.push({ id: 'wall_too_close', severity: ratio < 5 ? 'strong' : 'warn', value: ratio });
  if (rows.length < RULES.minDrops) mistakes.push({ id: 'too_few_beads', severity: 'strong', value: rows.length });
  if (spread > RULES.maxSpread) mistakes.push({ id: 'spread', severity: 'warn', value: spread });

  return { eta, error: n > 1 ? sd / Math.sqrt(n) : 0, speed, reynolds: re, wallFactor: wf, etaWallCorrected: eta / wf, spread, rows, mistakes };
}

/**
 * Demo model: a ball released from rest approaches its steady speed as
 * v(t) = v_t (1 - e^(-t/tau)). Depth y(t) = v_t (t - tau (1 - e^(-t/tau))).
 */
export function simulateDrop(vt: number, tau: number, fps: number, depthM: number, lostEvery = 0): DropSample[] {
  const out: DropSample[] = [];
  for (let i = 0; ; i++) {
    const t = i / fps;
    const y = vt * (t - tau * (1 - Math.exp(-t / tau)));
    if (y > depthM) break;
    out.push({ t, y, found: !(lostEvery && i % lostEvery === 0) });
  }
  return out;
}
