import type { Lang } from './ai';

/**
 * Every experiment AirLab knows about (Dec 19 mentor plan). The pendulum and
 * spring are built; the rest register themselves when their folders land.
 * See docs/experiment-platform.md.
 */
export type ExperimentId =
  | 'pendulum'
  | 'spring'
  | 'sonometer'
  | 'ohms-law'
  | 'resonance-tube'
  | 'viscosity'
  | 'tangent-galvanometer'
  | 'emi'
  | 'vernier'
  | 'screw-gauge';

/** Any experiment's mistake. Each experiment exports its own id union and narrows Id. */
export type ExpMistake<Id extends string = string> = {
  id: Id;
  severity: 'warn' | 'strong';
  value: number; // the figure behind it, in the unit the rule names
};

/** One saved run of a registered experiment. The pendulum keeps its own store. */
export type ExpRun<R = unknown> = {
  id: string;
  experiment: ExperimentId;
  savedAt: string; // ISO date, for the student's records only
  demo: boolean;
  lang: Lang;
  headline: string; // shown in Runs, e.g. "f × l = 98.6 Hz m"
  mainMistake?: string; // id of the first rule that fired
  inputs: Record<string, number | string>;
  result: R; // the experiment's own result object
  interpretation: string;
};

/** A number the chat and agent may quote. Every value comes from physics. */
export type Fact = { key: string; label: string; value: number; unit: string; digits: number };
export type NextStep = { id: string; text: string };
export type TheoryCard = { id: string; title: string; body: string };
export type ApparatusItem = { name: string; home?: string };

/** What an experiment tells the chat and the lab agent. Pure data, no model. */
export interface AgentHooks<R> {
  facts(result: R, lang: Lang): Fact[];
  nextSteps(result: R, lang: Lang): NextStep[];
  theory(lang: Lang): TheoryCard[];
  apparatus(lang: Lang): ApparatusItem[];
}
