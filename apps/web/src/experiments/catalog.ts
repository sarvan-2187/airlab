import type { CatalogEntry } from './types';

/**
 * All ten experiments of the Dec 19 plan, in Lab home order: Class 11, then
 * Class 12. This list is fixed so nobody needs to edit it to add one; an
 * experiment appears as Coming soon until its own def.ts registers it.
 */
export const CATALOG: readonly CatalogEntry[] = [
  { id: 'pendulum', cls: 11, sensor: 'camera' },
  { id: 'spring', cls: 11, sensor: 'camera' },
  { id: 'sonometer', cls: 11, sensor: 'mic' },
  { id: 'resonance-tube', cls: 11, sensor: 'mic' },
  { id: 'viscosity', cls: 11, sensor: 'camera' },
  { id: 'vernier', cls: 11, sensor: 'practice' },
  { id: 'screw-gauge', cls: 11, sensor: 'practice' },
  { id: 'ohms-law', cls: 12, sensor: 'readings' },
  { id: 'tangent-galvanometer', cls: 12, sensor: 'camera' },
  { id: 'emi', cls: 12, sensor: 'camera' },
];
