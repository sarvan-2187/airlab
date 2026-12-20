import { ohmsLawAgent } from '@airlab/content/experiments/ohms-law';
import type { ExperimentModule } from '../types';
import { App } from './App';

export { App };
export const hooks: ExperimentModule['hooks'] = ohmsLawAgent as ExperimentModule['hooks'];
