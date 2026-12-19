// What the pendulum tells the chat and the lab agent (Prompt 1). Every number
// is read from the physics result; nothing here is generated. English for now;
// the other languages come with the chat.
import type { AgentHooks, ApparatusItem, Fact, Lang, NextStep, RunResult, StringKey, TheoryCard } from '@airlab/contracts';
import { t } from '../../index';

export const pendulumAgent: AgentHooks<RunResult> = {
  facts(r: RunResult, _lang: Lang): Fact[] {
    if (r.cycles === 0) return [];
    return [
      { key: 'periodS', label: 'Period', value: r.periodS, unit: 's', digits: 3 },
      { key: 'cycles', label: 'Full swings timed', value: r.cycles, unit: '', digits: 0 },
      { key: 'theta0Deg', label: 'Release angle', value: r.theta0Deg, unit: '°', digits: 1 },
      { key: 'gMeasured', label: 'g from T alone', value: r.gMeasured, unit: 'm/s²', digits: 2 },
      { key: 'gCorrected', label: 'g after the angle correction', value: r.gCorrected, unit: 'm/s²', digits: 2 },
      { key: 'gUncertainty', label: 'Uncertainty in g', value: r.gUncertainty, unit: 'm/s²', digits: 2 },
      { key: 'biasPercent', label: 'Low g caused by the angle', value: r.biasPercent, unit: '%', digits: 1 },
    ];
  },
  nextSteps(r: RunResult, _lang: Lang): NextStep[] {
    const main = r.mistakes[0];
    if (main) return [{ id: main.id, text: t(`mistake.${main.id}.advice` as StringKey) }];
    return [
      { id: 'second_length', text: 'Swing it again at a different length, then open the L–T² graph.' },
      { id: 'viva', text: 'Take the viva to check you can explain the result.' },
    ];
  },
  theory(_lang: Lang): TheoryCard[] {
    return [
      { id: 'formula', title: 'Why T gives g', body: 'For small swings T = 2π√(L/g), so g = 4π²L / T². Only the length and the period matter, not the mass.' },
      { id: 'angle', title: 'Why a wide release gives low g', body: 'Wide swings take a little longer than the formula says. At 45° the period is about 4% longer, so g comes out about 7.5% low. The correction divides by AGM(1, cos(θ₀/2))².' },
      { id: 'swings', title: 'Why time 10 swings', body: 'The error in starting and stopping is shared over all the swings, so timing 10 makes the period ten times more precise than timing one.' },
    ];
  },
  apparatus(_lang: Lang): ApparatusItem[] {
    return [
      { name: 'Thread, about 1 m', home: 'Any strong thread or string' },
      { name: 'Bob', home: 'A lemon, small ball or padlock wrapped in bright tape' },
      { name: 'Clamp stand', home: 'A door frame or curtain rod' },
      { name: 'Metre scale', home: 'A measuring tape' },
      { name: 'Stopwatch', home: 'AirLab times the swings' },
    ];
  },
};
