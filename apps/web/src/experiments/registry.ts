import type { ExperimentId } from '@airlab/contracts';
import { CATALOG } from './catalog';
import type { ExperimentDef, LabCard } from './types';

// Each experiment registers itself in its own folder, so adding one never
// touches a shared file. Only the tiny def.ts files are bundled eagerly.
const found = import.meta.glob<{ def: ExperimentDef }>('./*/def.ts', { eager: true });

const DEFS = new Map<ExperimentId, ExperimentDef>();
for (const mod of Object.values(found)) DEFS.set(mod.def.id, mod.def);

/** Every registered experiment, in no set order. */
export function allDefs(): ExperimentDef[] {
  return [...DEFS.values()];
}

export function find(id: ExperimentId): ExperimentDef | undefined {
  return DEFS.get(id);
}

/** The Lab home cards. dev (?dev=1) opens registered experiments that are not ready yet. */
export function listFor(dev: boolean): LabCard[] {
  return CATALOG.map((c) => {
    const def = DEFS.get(c.id);
    if (def?.ready) return { ...c, status: 'ready', openable: true };
    if (def && dev) return { ...c, status: 'dev', openable: true };
    return { ...c, status: 'soon', openable: false };
  });
}

/** Whether runs of this experiment show in the Runs tab. */
export function visible(id: ExperimentId, dev: boolean): boolean {
  const def = DEFS.get(id);
  return Boolean(def && (def.ready || dev));
}

/** Read once at start: ?dev=1 shows experiments still in progress. */
export const DEV = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('dev') === '1';
