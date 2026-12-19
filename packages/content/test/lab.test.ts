import { describe, expect, it } from 'vitest';
import type { ExperimentId } from '@airlab/contracts';
import { experimentLine, experimentTitle } from '../src/lab';

const IDS: ExperimentId[] = ['pendulum', 'spring', 'sonometer', 'ohms-law', 'resonance-tube', 'viscosity', 'tangent-galvanometer', 'emi', 'vernier', 'screw-gauge'];

describe('lab copy', () => {
  it('names every experiment with a title and a line', () => {
    for (const id of IDS) {
      expect(experimentTitle(id).length).toBeGreaterThan(2);
      expect(experimentLine(id)).toContain('·');
    }
  });
  it('has no em dashes', () => {
    for (const id of IDS) expect(experimentTitle(id) + experimentLine(id)).not.toContain('—');
  });
});
