import type { SpringReading, SpringResult } from '@airlab/physics';

// Spring readings for the T² against m graph, kept in localStorage: a few
// numbers a run, so no IndexedDB store is needed. Only today's clean, real
// runs count; "New spring" clears them, because the graph is for one spring.

const KEY = 'airlab.springRuns';
const MAX_KEPT = 60;

export type SpringSaved = { id: string; savedAt: string; massKg: number; periodS: number };

/** A run counts when it is real (not the demo) and no rule fired, so its period can be trusted. */
export function countsForSpringGraph(result: SpringResult, demo: boolean): boolean {
  return !demo && result.cycles > 0 && result.mistakes.length === 0;
}

export function loadSpringRuns(): SpringSaved[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) return [];
    return list.filter(
      (r): r is SpringSaved =>
        typeof r === 'object' && r !== null && typeof r.massKg === 'number' && typeof r.periodS === 'number' && typeof r.savedAt === 'string',
    );
  } catch {
    return [];
  }
}

export function saveSpringRun(run: SpringSaved): void {
  try {
    const list = [run, ...loadSpringRuns().filter((r) => r.id !== run.id)].slice(0, MAX_KEPT);
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Storage blocked or full: the run still shows, it just does not join the graph.
  }
}

export function clearSpringRuns(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nothing to clear
  }
}

/** Today's readings, for the graph. */
export function todaySpringReadings(list: SpringSaved[] = loadSpringRuns(), now = new Date()): SpringReading[] {
  const today = now.toDateString();
  return list.filter((r) => new Date(r.savedAt).toDateString() === today).map(({ massKg, periodS }) => ({ massKg, periodS }));
}

/** Four computed points for the demo: a 20 N/m spring of 30 g. Simulated, never saved. */
export function exampleSpringReadings(k = 20, springMassKg = 0.03): SpringReading[] {
  return [0.1, 0.15, 0.2, 0.25].map((massKg) => ({ massKg, periodS: 2 * Math.PI * Math.sqrt((massKg + springMassKg / 3) / k) }));
}
