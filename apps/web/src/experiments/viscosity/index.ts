import { viscosityAgent } from '@airlab/content/experiments/viscosity';
import type { ExperimentModule } from '../types';
import { App } from './App';

export { App };
export const hooks: ExperimentModule['hooks'] = viscosityAgent as ExperimentModule['hooks'];
