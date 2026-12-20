// What the tangent galvanometer tells the chat and the lab agent. Every number comes
// from the physics result. English for now, like the other experiments.
import type { AgentHooks, Fact } from '@airlab/contracts';
import { local, ui } from './en';

/** The parts of the physics TgResult the agent reads (content does not depend on physics). */
export type TgAgentResult = {
  rows: ReadonlyArray<unknown>;
  k: number | null;
  bhT: number | null;
  bhErrT: number | null;
  expectedT: number | null;
  diffPercent: number | null;
  mistakes: ReadonlyArray<{ id: string; reading?: number }>;
};

const micro = (t: number | null) => (t === null ? null : t * 1e6);

export const tangentGalvanometerAgent: AgentHooks<TgAgentResult> = {
  facts(r) {
    const all: Array<Omit<Fact, 'value'> & { value: number | null }> = [
      { key: 'bh', label: "Horizontal component of the Earth's field", value: micro(r.bhT), unit: 'μT', digits: 1 },
      { key: 'bhErr', label: 'Uncertainty in the field', value: micro(r.bhErrT), unit: 'μT', digits: 1 },
      { key: 'k', label: 'Reduction factor', value: r.k, unit: 'A', digits: 3 },
      { key: 'expected', label: 'Expected field for the place', value: micro(r.expectedT), unit: 'μT', digits: 1 },
      { key: 'diffPercent', label: 'Difference from the expected field', value: r.diffPercent, unit: '%', digits: 1 },
      { key: 'readings', label: 'Currents measured', value: r.rows.length, unit: '', digits: 0 },
    ];
    return all.filter((f): f is Fact => f.value !== null);
  },
  nextSteps(r) {
    const main = r.mistakes[0];
    if (main) return [{ id: main.id, text: local[`${main.id}.advice` as keyof typeof local] }];
    return [
      { id: 'turns', text: 'Use a different number of turns. K changes, but Bₕ should stay the same.' },
      { id: 'viva', text: 'Take the viva to check you can explain the result.' },
    ];
  },
  theory: () => [
    { id: 'law', title: 'The tangent law', body: 'The needle sits in two fields at right angles: B from the coil and Bₕ from the Earth. It points along their sum, so tan θ = B ÷ Bₕ.' },
    { id: 'coil', title: 'The field of the coil', body: 'At the centre of a circular coil B = μ₀ n I ÷ 2r. It is at right angles to the plane of the coil. More turns or more current make it stronger. A larger radius makes it weaker.' },
    { id: 'k', title: 'The reduction factor', body: 'K = I ÷ tan θ = 2 r Bₕ ÷ μ₀ n. It is the current that turns the needle by 45°. It depends on the coil and on the place, not on the current you choose.' },
    { id: 'meridian', title: 'Why the coil is set in the meridian', body: 'With the plane of the coil along the resting needle, its field is at right angles to Bₕ. If it is a little off, reversing the current gives two unequal angles, and their mean cancels most of the error.' },
    { id: 'range', title: 'Why 30° to 60°', body: 'A fixed error in θ changes tan θ by the smallest share at 45°. Near 0° or 90° the same slip of one degree makes a much larger error in K.' },
    { id: 'iron', title: 'Why iron is kept away', body: 'Iron becomes magnetised and bends the field near the needle. Phones have small magnets too, so keep the phone still and at least 25 cm above.' },
  ],
  apparatus: () => (['coil', 'compass', 'supply', 'meter'] as const).map((k) => ({ name: ui[`kit.${k}`], home: ui[`kit.${k}Home`] })),
};
