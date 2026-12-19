import { vernierAgent } from '@airlab/content/experiments/vernier';
import type { ExperimentModule } from '../types';
import { App } from './App';

export { App };
export const hooks: ExperimentModule['hooks'] = vernierAgent as ExperimentModule['hooks'];
