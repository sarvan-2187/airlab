import { describe, expect, it } from 'vitest';
import { MANUAL } from '@airlab/content';
import { CATALOG } from './catalog';
import { labSections } from './labSections';

const tiles = (dev: boolean) => labSections(dev).flatMap((s) => s.tiles);
const keyOf = (t: ReturnType<typeof tiles>[number]) => (t.kind === 'exp' ? t.card.id : `${t.entry.cls}-${t.entry.code}`);

describe('Lab home sections', () => {
  it('follows the NCERT kit manual: 15 Class 11 and 17 Class 12 experiments', () => {
    expect(MANUAL.filter((m) => m.cls === 11)).toHaveLength(15);
    expect(MANUAL.filter((m) => m.cls === 12)).toHaveLength(17);
    expect(MANUAL.map((m) => m.code)).toEqual([
      ...Array.from({ length: 15 }, (_, i) => `E${i + 1}`),
      ...Array.from({ length: 17 }, (_, i) => `E${i + 1}`),
    ]);
  });

  it('shows every manual experiment and every catalogue experiment exactly once', () => {
    for (const dev of [false, true]) {
      const keys = tiles(dev).map(keyOf);
      expect(new Set(keys).size).toBe(keys.length);
      expect(keys).toHaveLength(MANUAL.length + CATALOG.filter((c) => !MANUAL.some((m) => m.id === c.id)).length);
    }
  });

  it('puts the ready experiments first, with their manual codes', () => {
    const [ready] = labSections(false);
    expect(ready?.tiles.map(keyOf)).toEqual(['pendulum', 'spring']);
    expect(ready?.tiles.map((t) => (t.kind === 'exp' ? t.code : null))).toEqual(['E6', 'E9']);
  });

  it('keeps the rest in manual order, closed unless ready', () => {
    const c11 = labSections(false)[1]?.tiles ?? [];
    expect(c11.slice(0, 3).map(keyOf)).toEqual(['vernier', 'screw-gauge', '11-E3']);
    for (const t of tiles(false).filter((x) => x.kind === 'exp' && x.card.status !== 'ready')) {
      expect(t.kind === 'exp' && t.card.openable).toBe(false);
    }
  });

  it('ends Class 12 with the experiments the manual does not have', () => {
    const c12 = labSections(false)[2]?.tiles ?? [];
    expect(c12.slice(-2).map(keyOf)).toEqual(['tangent-galvanometer', 'emi']);
  });
});
