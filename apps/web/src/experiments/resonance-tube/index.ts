import { tubeAgent } from '@airlab/content/experiments/resonance-tube';
import type { ExperimentModule } from '../types';
import { App } from './App';

export { App };
export const hooks: ExperimentModule['hooks'] = tubeAgent as ExperimentModule['hooks'];
