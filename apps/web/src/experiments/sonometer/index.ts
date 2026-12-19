import { sonometerAgent } from '@airlab/content/experiments/sonometer';
import type { ExperimentModule } from '../types';
import { App } from './App';

export { App };
export const hooks: ExperimentModule['hooks'] = sonometerAgent as ExperimentModule['hooks'];
