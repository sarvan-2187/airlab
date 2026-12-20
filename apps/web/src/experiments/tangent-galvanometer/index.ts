import { tangentGalvanometerAgent } from '@airlab/content/experiments/tangent-galvanometer';
import type { ExperimentModule } from '../types';
import { App } from './App';

export { App };
export const hooks: ExperimentModule['hooks'] = tangentGalvanometerAgent as ExperimentModule['hooks'];
