// What the sonometer tells the chat and the lab agent. Every number comes from
// the physics result. English for now, like the pendulum and spring.
import type { AgentHooks, Fact } from '@airlab/contracts';
import { local, ui } from './en';

/** The parts of the physics SonometerResult the agent reads (content does not depend on physics). */
export type SonometerAgentResult = {
  nl: number | null;
  nlSd: number | null;
  lengths: number;
  used: number;
  theoryNl: number | null;
  diffPercent: number | null;
  mistakes: ReadonlyArray<{ id: string; reading?: number }>;
};

export const sonometerAgent: AgentHooks<SonometerAgentResult> = {
  facts(r) {
    const all: Array<Omit<Fact, 'value'> & { value: number | null }> = [
      { key: 'nl', label: 'Frequency times length', value: r.nl, unit: 'Hz m', digits: 1 },
      { key: 'nlSd', label: 'Spread of n × l', value: r.nlSd, unit: 'Hz m', digits: 1 },
      { key: 'theoryNl', label: 'n × l from theory', value: r.theoryNl, unit: 'Hz m', digits: 1 },
      { key: 'diffPercent', label: 'Difference from theory', value: r.diffPercent, unit: '%', digits: 1 },
      { key: 'lengths', label: 'Different lengths measured', value: r.lengths, unit: '', digits: 0 },
      { key: 'used', label: 'Readings used in the mean', value: r.used, unit: '', digits: 0 },
    ];
    return all.filter((f): f is Fact => f.value !== null);
  },
  nextSteps(r) {
    const main = r.mistakes[0];
    if (main) return [{ id: main.id, text: local[`${main.id}.advice` as keyof typeof local] }];
    return [
      { id: 'new_weight', text: 'Hang a different weight and repeat. n × l stays constant again, at a new value.' },
      { id: 'viva', text: 'Take the viva to check you can explain the result.' },
    ];
  },
  theory: () => [
    { id: 'formula', title: 'Why n × l is constant', body: 'A wire plucked at its middle moves in one loop, so the wave is 2l long. The wave speed is √(T/m), which depends only on the tension and the wire. So n = (1/2l) √(T/m), and n × l does not change.' },
    { id: 'overtone', title: 'Why an overtone spoils a reading', body: 'A wire can also move in two or three loops. Then its frequency is 2 or 3 times the lowest one. Touching the middle of the wire makes it move in two loops.' },
    { id: 'tension', title: 'Why the weight must hang still', body: 'The hung mass M sets the tension, T = M g. If the weight moves or the wire slips, T changes and so does every note after it.' },
    { id: 'bridges', title: 'Why we measure between the bridges', body: 'Only the wire between the two bridges vibrates to give the note. Measure from the edge of one bridge to the edge of the other.' },
    { id: 'rubber', title: 'Why a rubber band does not work', body: 'A rubber band stretches a lot when its length changes, so its tension changes too. The law needs constant tension.' },
  ],
  apparatus: () => ([1, 2, 3, 4, 5] as const).map((i) => ({ name: ui[`need.${i}`], home: ui[`need.${i}home`] })),
};
