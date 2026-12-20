import type { ExperimentDef } from '../types';

/** ready: true only after the ship gate (docs/prompts/experiment-standard.md). */
export const def: ExperimentDef = { id: 'tangent-galvanometer', ready: false, load: () => import('./index') };
