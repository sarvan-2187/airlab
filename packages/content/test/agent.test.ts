import { describe, expect, it } from 'vitest';
import { mockRunResult } from '@airlab/contracts';
import { pendulumAgent } from '@airlab/content/experiments/pendulum';
import { springAgent } from '@airlab/content/experiments/spring';
import type { SpringAgentResult } from '@airlab/content/experiments/spring';

const spring: SpringAgentResult = { periodS: 0.8, massKg: 0.2, springMassKg: 0.03, k: 13.1, kError: 0.2, kNoSpringMass: 12.3, cycles: 10, mistakes: [] };

describe('pendulum agent hooks', () => {
  const r = mockRunResult();
  it('quotes the physics numbers unchanged', () => {
    const facts = pendulumAgent.facts(r, 'en');
    expect(facts.find((f) => f.key === 'gCorrected')?.value).toBe(r.gCorrected);
    expect(facts.find((f) => f.key === 'theta0Deg')?.value).toBe(r.theta0Deg);
  });
  it('gives the main mistake’s advice as the next step', () => {
    const steps = pendulumAgent.nextSteps(r, 'en');
    if (r.mistakes[0]) expect(steps[0]?.id).toBe(r.mistakes[0].id);
    expect(pendulumAgent.nextSteps({ ...r, mistakes: [] }, 'en')[0]?.id).toBe('second_length');
  });
  it('has no facts for a run with no swings', () => {
    expect(pendulumAgent.facts({ ...r, cycles: 0 }, 'en')).toEqual([]);
  });
  it('lists theory and apparatus with home swaps', () => {
    expect(pendulumAgent.theory('en').length).toBeGreaterThan(0);
    expect(pendulumAgent.apparatus('en').every((a) => a.home)).toBe(true);
  });
});

describe('spring agent hooks', () => {
  it('quotes k and its error unchanged, mass in grams', () => {
    const facts = springAgent.facts(spring, 'en');
    expect(facts.find((f) => f.key === 'k')?.value).toBe(13.1);
    expect(facts.find((f) => f.key === 'massKg')).toMatchObject({ value: 200, unit: 'g' });
  });
  it('turns the main mistake into its advice', () => {
    const steps = springAgent.nextSteps({ ...spring, mistakes: [{ id: 'sideways' }] }, 'en');
    expect(steps).toEqual([{ id: 'sideways', text: 'Pull straight down and let go gently.' }]);
  });
});
