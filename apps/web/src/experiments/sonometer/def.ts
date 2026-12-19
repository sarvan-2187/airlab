import type { ExperimentDef } from '../types';

/** ready: true only after the ship gate (docs/prompts/experiment-standard.md). */
export const def: ExperimentDef = { id: 'sonometer', ready: false, load: () => import('./index') };
