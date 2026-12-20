import type { ExperimentDef } from '../types';

/** Enabled for phone testing. The physical checks are tracked separately. */
export const def: ExperimentDef = { id: 'screw-gauge', ready: true, load: () => import('./index') };
