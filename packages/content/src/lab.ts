import type { ExperimentId, Lang } from '@airlab/contracts';

// Lab home copy: the experiment names and one-line aims. The UI stays in
// English (CONTEXT.md section 10), so labT ignores the language like t() does.

const EN = {
  'lab.title': 'Pick an experiment',
  'lab.sub': 'Every one has a demo, so you can try it without apparatus.',
  'lab.class11': 'Class 11',
  'lab.class12': 'Class 12',
  'lab.more': 'More experiments arrive in future updates.',
  'lab.demo': 'Demo',
  'lab.soon': 'Coming soon',
  'lab.dev': 'In progress',
  'lab.devBanner': 'Developer view (?dev=1): experiments still in progress are shown.',
  'lab.lastRun': 'Last run',
  'lab.mistake': 'Mistake found',
  'lab.back': 'Back to the Lab',
  'lab.loading': 'Opening the experiment…',
  'lab.loadError': 'This experiment did not open. Go back and try again.',
  'exp.pendulum.title': 'Pendulum',
  'exp.pendulum.line': 'Find g · camera',
  'exp.pendulum.setup': 'Find g from the swing · Class 11',
  'exp.spring.title': 'Spring',
  'exp.spring.line': 'Find k · camera',
  'exp.spring.setup': 'Find k from the bobbing mass · Class 11',
  'exp.sonometer.title': 'Sonometer',
  'exp.sonometer.line': 'Frequency and length · mic',
  'exp.ohms-law.title': "Ohm's law",
  'exp.ohms-law.line': 'V–I graph, rheostat · readings',
  'exp.resonance-tube.title': 'Resonance tube',
  'exp.resonance-tube.line': 'Speed of sound · mic',
  'exp.viscosity.title': 'Viscosity',
  'exp.viscosity.line': 'Falling bead · camera',
  'exp.tangent-galvanometer.title': 'Tangent galvanometer',
  'exp.tangent-galvanometer.line': "Earth's field · camera",
  'exp.emi.title': 'Induction',
  'exp.emi.line': 'Faraday and Lenz · camera',
  'exp.vernier.title': 'Vernier calipers',
  'exp.vernier.line': 'Read and check · practice',
  'exp.screw-gauge.title': 'Screw gauge',
  'exp.screw-gauge.line': 'Read and check · practice',
} as const;

export type LabKey = keyof typeof EN;

export function labT(key: LabKey, _lang: Lang = 'en'): string {
  return EN[key];
}

/** The card name and one-line aim of an experiment. */
export function experimentTitle(id: ExperimentId): string {
  return EN[`exp.${id}.title`];
}
export function experimentLine(id: ExperimentId): string {
  return EN[`exp.${id}.line`];
}
