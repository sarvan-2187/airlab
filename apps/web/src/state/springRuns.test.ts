import { beforeEach, describe, expect, it } from 'vitest';
import { analyseSpring } from '@airlab/physics';
import { clearSpringRuns, countsForSpringGraph, exampleSpringReadings, loadSpringRuns, saveSpringRun, todaySpringReadings } from './springRuns';

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  };
});

describe('spring runs', () => {
  it('saves, lists newest first, and clears', () => {
    saveSpringRun({ id: 'a', savedAt: new Date().toISOString(), massKg: 0.1, periodS: 0.5 });
    saveSpringRun({ id: 'b', savedAt: new Date().toISOString(), massKg: 0.2, periodS: 0.7 });
    expect(loadSpringRuns().map((r) => r.id)).toEqual(['b', 'a']);
    clearSpringRuns();
    expect(loadSpringRuns()).toEqual([]);
  });

  it('keeps only today for the graph', () => {
    const now = new Date('2026-12-18T10:00:00');
    const list = [
      { id: 'a', savedAt: '2026-12-18T09:00:00', massKg: 0.1, periodS: 0.5 },
      { id: 'b', savedAt: '2026-12-17T09:00:00', massKg: 0.2, periodS: 0.7 },
    ];
    expect(todaySpringReadings(list, now)).toEqual([{ massKg: 0.1, periodS: 0.5 }]);
  });

  it('counts only real runs with no mistake', () => {
    const empty = analyseSpring([], { pivot: { x: 0, y: 0 }, massKg: 0.2, springMassKg: 0 });
    expect(countsForSpringGraph(empty, false)).toBe(false);
    const ok = { ...empty, cycles: 10, mistakes: [] };
    expect(countsForSpringGraph(ok, false)).toBe(true);
    expect(countsForSpringGraph(ok, true)).toBe(false);
  });

  it('gives four example masses', () => {
    expect(exampleSpringReadings()).toHaveLength(4);
  });
});
