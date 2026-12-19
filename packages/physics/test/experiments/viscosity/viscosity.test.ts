import { describe, it } from 'vitest';

// Write these before the physics (AGENTS.md: physics changes need tests).
describe('viscosity', () => {
  it.todo('gives the textbook value for a worked example from the lab manual');
  it.todo('propagates the reading errors into the ± on the result');
  it.todo('fires each rule, and does not fire it on a clean run');
  it.todo('keeps the rule order: the main mistake is the first that fires');
});
