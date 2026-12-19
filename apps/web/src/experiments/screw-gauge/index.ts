import { screwGaugeAgent } from '@airlab/content/experiments/screw-gauge';
import type { ExperimentModule } from '../types';
import { App } from './App';

export { App };
export const hooks: ExperimentModule['hooks'] = screwGaugeAgent as ExperimentModule['hooks'];
