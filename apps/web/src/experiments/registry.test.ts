import { describe, expect, it } from 'vitest';
import { CATALOG } from './catalog';
import { find, listFor } from './registry';

describe('experiment catalogue', () => {
  it('lists ten experiments with unique ids', () => {
    expect(CATALOG).toHaveLength(10);
    expect(new Set(CATALOG.map((c) => c.id)).size).toBe(10);
  });
  it('puts Class 11 before Class 12 and keeps the pendulum first', () => {
    expect(CATALOG[0]?.id).toBe('pendulum');
    const classes = CATALOG.map((c) => c.cls);
    expect([...classes].sort()).toEqual(classes);
  });
});

describe('registry', () => {
  it('opens the pendulum and spring as built-ins', () => {
    expect(find('pendulum')?.builtin).toBe('pendulum');
    expect(find('spring')?.builtin).toBe('spring');
  });
  it('shows experiments that are not ready as Coming soon, closed', () => {
    const cards = listFor(false);
    expect(cards).toHaveLength(10);
    const pendulum = cards.find((c) => c.id === 'pendulum');
    expect(pendulum?.status).toBe('ready');
    expect(pendulum?.openable).toBe(true);
    for (const c of cards.filter((x) => !find(x.id)?.ready)) {
      expect(c.status).toBe('soon');
      expect(c.openable).toBe(false);
    }
  });
  it('opens registered but unfinished experiments in the developer view', () => {
    for (const c of listFor(true)) {
      const def = find(c.id);
      if (def && !def.ready) {
        expect(c.status).toBe('dev');
        expect(c.openable).toBe(true);
      }
      if (!def) expect(c.status).toBe('soon');
    }
  });
});
