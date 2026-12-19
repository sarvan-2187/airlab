import { MANUAL, manualCode } from '@airlab/content';
import type { ManualEntry } from '@airlab/content';
import type { ExperimentId } from '@airlab/contracts';
import { listFor } from './registry';
import type { LabCard } from './types';

export type LabTile = { kind: 'exp'; card: LabCard; code?: string } | { kind: 'manual'; entry: ManualEntry };
export type LabSection = { key: 'ready' | 'c11' | 'c12' | 'extra'; tiles: LabTile[] };

/**
 * The Lab home: ready experiments first, then every experiment of the NCERT
 * kit manual in its order, Class 11 then Class 12. One AirLab has not built
 * is a Coming soon tile. Experiments on our list that the manual lacks come
 * last, as additional experiments.
 */
export function labSections(dev: boolean): LabSection[] {
  const cards = listFor(dev);
  const byId = new Map<ExperimentId, LabCard>(cards.map((c) => [c.id, c]));
  const inManual = new Set(MANUAL.flatMap((m) => (m.id ? [m.id] : [])));

  const forClass = (cls: 11 | 12): LabTile[] => {
    const tiles: LabTile[] = [];
    for (const entry of MANUAL.filter((m) => m.cls === cls)) {
      const card = entry.id ? byId.get(entry.id) : undefined;
      if (!card) tiles.push({ kind: 'manual', entry });
      else if (card.status !== 'ready') tiles.push({ kind: 'exp', card, code: entry.code });
    }
    return tiles;
  };

  const ready: LabTile[] = cards.filter((c) => c.status === 'ready').map((card) => ({ kind: 'exp', card, code: manualCode(card.id) }));
  const extra: LabTile[] = cards.filter((c) => c.status !== 'ready' && !inManual.has(c.id)).map((card) => ({ kind: 'exp', card }));
  return [
    { key: 'ready', tiles: ready },
    { key: 'c11', tiles: forClass(11) },
    { key: 'c12', tiles: forClass(12) },
    { key: 'extra', tiles: extra },
  ];
}
