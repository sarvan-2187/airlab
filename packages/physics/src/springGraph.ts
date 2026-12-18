// The spring practical done as a graph: T² against the hanging mass m.
//   T² = (4π²/k) m + (4π²/k)(mₛ/3)
// so the slope gives k and the intercept gives the spring's own mass, with no
// need to weigh the spring. Pure, SI units.

export type SpringReading = { massKg: number; periodS: number };

export type SpringGraph = {
  points: { massKg: number; t2: number }[]; // one per mass, T² in s²
  slope: number; // s²/kg
  interceptS2: number;
  k: number; // N/m
  kError: number;
  springMassKg: number; // from the intercept: 3 × intercept / slope
  springMassErrorKg: number;
};

export const SPRING_GRAPH_MIN_MASSES = 3;
/** The masses must span at least this much, or the slope is too loose to trust. */
export const SPRING_GRAPH_MIN_SPAN_KG = 0.05;
const PERIOD_ERROR_S = 1 / 60 / 5; // half a frame over 10 bobs, about √2 times smaller crossing error each end
const MASS_ERROR_KG = 0.001;

export function springMassCount(readings: SpringReading[]): number {
  return new Set(readings.map((r) => Math.round(r.massKg * 1000))).size;
}

export function fitSpringGraph(readings: SpringReading[]): SpringGraph | null {
  const groups = new Map<number, SpringReading[]>();
  for (const r of readings) {
    if (!(r.massKg > 0 && r.periodS > 0)) continue;
    const g = Math.round(r.massKg * 1000);
    groups.set(g, [...(groups.get(g) ?? []), r]);
  }
  if (groups.size < SPRING_GRAPH_MIN_MASSES) return null;
  const pts = [...groups.values()]
    .map((g) => ({
      massKg: g.reduce((a, r) => a + r.massKg, 0) / g.length,
      t2: g.reduce((a, r) => a + r.periodS ** 2, 0) / g.length,
      t2Err: g.reduce((a, r) => a + 2 * r.periodS * PERIOD_ERROR_S, 0) / g.length / Math.sqrt(g.length),
    }))
    .sort((a, b) => a.massKg - b.massKg);
  const span = pts[pts.length - 1]!.massKg - pts[0]!.massKg;
  if (span < SPRING_GRAPH_MIN_SPAN_KG) return null;

  const n = pts.length;
  const xBar = pts.reduce((a, p) => a + p.massKg, 0) / n;
  const yBar = pts.reduce((a, p) => a + p.t2, 0) / n;
  const sxx = pts.reduce((a, p) => a + (p.massKg - xBar) ** 2, 0);
  const slope = pts.reduce((a, p) => a + (p.massKg - xBar) * (p.t2 - yBar), 0) / sxx;
  if (!(slope > 0)) return null;
  const interceptS2 = yBar - slope * xBar;

  // Error in T² at each point: its own timing plus the mass reading through the slope, or the scatter, whichever is larger.
  const known = pts.map((p) => Math.hypot(p.t2Err, slope * MASS_ERROR_KG));
  const ssr = pts.reduce((a, p) => a + (p.t2 - (slope * p.massKg + interceptS2)) ** 2, 0);
  const scatter = n > 2 ? Math.sqrt(ssr / (n - 2)) : 0;
  const sw = pts.map((p) => (p.massKg - xBar) / sxx);
  const iw = pts.map((p) => 1 / n - (xBar * (p.massKg - xBar)) / sxx);
  const through = (w: number[], e: (i: number) => number) => Math.sqrt(w.reduce((a, wi, i) => a + (wi * e(i)) ** 2, 0));
  const slopeErr = Math.max(through(sw, (i) => known[i]!), through(sw, () => scatter));
  const interErr = Math.max(through(iw, (i) => known[i]!), through(iw, () => scatter));

  const k = (4 * Math.PI ** 2) / slope;
  const springMassKg = (3 * interceptS2) / slope;
  return {
    points: pts.map((p) => ({ massKg: p.massKg, t2: p.t2 })),
    slope,
    interceptS2,
    k,
    kError: k * (slopeErr / slope),
    springMassKg,
    springMassErrorKg: Math.abs(springMassKg) * Math.hypot(interErr / Math.max(1e-9, Math.abs(interceptS2)), slopeErr / slope),
  };
}
