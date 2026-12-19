import { makeRound } from '@airlab/physics/experiments/vernier';

export function newRound() {
  return makeRound(Math.random(), Math.random());
}
