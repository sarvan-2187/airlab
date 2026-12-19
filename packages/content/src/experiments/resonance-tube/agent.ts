// What the resonance tube tells the chat and the lab agent. Every number comes
// from the physics result. English for now, like the other experiments.
import type { AgentHooks, Fact } from '@airlab/contracts';
import { local, ui } from './en';

/** The parts of the physics TubeResult the agent reads (content does not depend on physics). */
export type TubeAgentResult = {
  l1: number | null;
  l2: number | null;
  v: number | null;
  vErr: number | null;
  rough: boolean;
  expectedV: number;
  diffPercent: number | null;
  endM: number | null;
  mistakes: ReadonlyArray<{ id: string; skipped?: 'first' | 'second' }>;
};

const cm = (m: number | null) => (m === null ? null : m * 100);

export const tubeAgent: AgentHooks<TubeAgentResult> = {
  facts(r) {
    const all: Array<Omit<Fact, 'value'> & { value: number | null }> = [
      { key: 'v', label: r.rough ? 'Speed of sound, rough' : 'Speed of sound', value: r.v, unit: 'm/s', digits: 0 },
      { key: 'vErr', label: 'Uncertainty in the speed', value: r.vErr, unit: 'm/s', digits: 0 },
      { key: 'expectedV', label: 'Expected speed at this temperature', value: r.expectedV, unit: 'm/s', digits: 0 },
      { key: 'diffPercent', label: 'Difference from expected', value: r.diffPercent, unit: '%', digits: 1 },
      { key: 'l1', label: 'Length at the first loud point', value: cm(r.l1), unit: 'cm', digits: 1 },
      { key: 'l2', label: 'Length at the second loud point', value: cm(r.l2), unit: 'cm', digits: 1 },
      { key: 'end', label: 'End correction', value: cm(r.endM), unit: 'cm', digits: 2 },
    ];
    return all.filter((f): f is Fact => f.value !== null);
  },
  nextSteps(r) {
    const main = r.mistakes[0];
    if (main) return [{ id: main.id, text: local[(main.skipped === 'first' ? `${main.id}.first.advice` : `${main.id}.advice`) as keyof typeof local] }];
    return [
      { id: 'new_tone', text: 'Repeat with another frequency. The lengths change, but the speed should stay the same.' },
      { id: 'viva', text: 'Take the viva to check you can explain the result.' },
    ];
  },
  theory: () => [
    { id: 'resonance', title: 'What resonance is', body: 'Every air column has frequencies it shakes at most easily. When the tone has one of those frequencies, each push adds to the motion and the sound gets loud. That is resonance.' },
    { id: 'quarters', title: 'Why the second length is about three times the first', body: 'The air cannot move at the water, so there is a node there. It moves most just above the mouth, so there is an antinode there. That fits a quarter of a wave, then three quarters, then five quarters.' },
    { id: 'end', title: 'What the end correction is', body: 'The antinode is a little above the mouth, by about 0.3 times the width of the tube. This adds the same bit to both lengths. Subtracting them removes it.' },
    { id: 'temperature', title: 'Why the temperature matters', body: 'Sound travels faster in warm air, by about 0.6 m/s for each °C. So the expected speed is 331 + 0.6 t, with t in °C.' },
    { id: 'meniscus', title: 'Where to read the water', body: 'Water curves up where it touches the tube. Read the bottom of the curve with your eye at the same height.' },
  ],
  apparatus: () => ([1, 2, 3, 4, 5] as const).map((i) => ({ name: ui[`need.${i}`], home: ui[`need.${i}home`] })),
};
