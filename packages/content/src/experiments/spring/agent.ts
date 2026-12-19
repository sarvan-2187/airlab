// What the spring tells the chat and the lab agent. Numbers come from the
// physics result only. English for now.
import type { AgentHooks, ApparatusItem, Fact, Lang, NextStep, TheoryCard } from '@airlab/contracts';
import { springT } from '../../spring';
import type { SpringFigures, SpringKey, SpringVivaKey } from '../../spring';

/** The parts of the physics SpringResult the agent reads (content does not depend on physics). */
export type SpringAgentResult = SpringFigures & { kError: number; mistakes: ReadonlyArray<{ id: Exclude<SpringVivaKey, 'none'> }> };

export const springAgent: AgentHooks<SpringAgentResult> = {
  facts(r: SpringAgentResult, _lang: Lang): Fact[] {
    if (r.cycles === 0) return [];
    return [
      { key: 'periodS', label: 'Period', value: r.periodS, unit: 's', digits: 3 },
      { key: 'cycles', label: 'Full bobs timed', value: r.cycles, unit: '', digits: 0 },
      { key: 'massKg', label: 'Hanging mass', value: r.massKg * 1000, unit: 'g', digits: 0 },
      { key: 'k', label: 'Spring constant', value: r.k, unit: 'N/m', digits: 1 },
      { key: 'kError', label: 'Uncertainty in k', value: r.kError, unit: 'N/m', digits: 1 },
      { key: 'kNoSpringMass', label: 'k with the spring’s mass left out', value: r.kNoSpringMass, unit: 'N/m', digits: 1 },
    ];
  },
  nextSteps(r: SpringAgentResult, _lang: Lang): NextStep[] {
    const main = r.mistakes[0];
    if (main) return [{ id: main.id, text: springT(`spring.${main.id}.advice` as SpringKey) }];
    return [
      { id: 'second_mass', text: 'Hang a second mass and time it again, then open the m–T² graph.' },
      { id: 'viva', text: 'Take the viva to check you can explain the result.' },
    ];
  },
  theory(_lang: Lang): TheoryCard[] {
    return [
      { id: 'formula', title: 'Why T gives k', body: 'A mass on a spring bobs with T = 2π√(m/k), so k = 4π²m / T². A stiffer spring bobs faster.' },
      { id: 'spring_mass', title: 'Why a third of the spring counts', body: 'The top of the spring stays still and the bottom moves with the mass, so on average a third of the spring’s own mass moves too. Adding mₛ/3 to m makes k a little larger.' },
      { id: 'straight', title: 'Why pull straight down', body: 'A sideways swing mixes a pendulum motion into the bobbing and changes the period.' },
    ];
  },
  apparatus(_lang: Lang): ApparatusItem[] {
    return [
      { name: 'Helical spring', home: 'A spring from a pen, toy or door stopper' },
      { name: 'Slotted masses with hanger', home: 'A small bag of coins, weighed' },
      { name: 'Clamp stand', home: 'A shelf edge or door frame' },
      { name: 'Weighing balance', home: 'A kitchen scale' },
      { name: 'Stopwatch', home: 'AirLab times the bobs' },
    ];
  },
};
