// What Ohm's law tells the chat and the lab agent. Every number comes from the
// physics result. English for now, like the other experiments.
import type { AgentHooks, Fact } from '@airlab/contracts';
import { local } from './en';

/** The parts of the physics OhmsResult the agent reads (content does not depend on physics). */
export type OhmsLawAgentResult = {
  ohms: number | null;
  ohmsErr: number | null;
  ohmsPerM: number | null;
  rho: number | null;
  diffPercent: number | null;
  bookRho: number | null;
  scattered: boolean;
  used: number;
  mistakes: ReadonlyArray<{ id: string; reading?: number }>;
};

/** Copper is far below this, the three resistance alloys far above. */
const ALLOY_RHO = 1e-7;

export const ohmsLawAgent: AgentHooks<OhmsLawAgentResult> = {
  facts(r) {
    const all: Array<Omit<Fact, 'value'> & { value: number | null }> = [
      // Shown in units of 10⁻⁷ ohm metre, so it reads as a short number.
      { key: 'rho', label: 'Resistivity', value: r.rho === null ? null : r.rho * 1e7, unit: '× 10⁻⁷ Ω m', digits: 1 },
      { key: 'ohms', label: 'Resistance, the slope of the graph', value: r.ohms, unit: 'Ω', digits: 2 },
      { key: 'ohmsErr', label: 'Uncertainty in the resistance', value: r.ohmsErr, unit: 'Ω', digits: 2 },
      { key: 'ohmsPerM', label: 'Resistance per metre', value: r.ohmsPerM, unit: 'Ω/m', digits: 2 },
      { key: 'diffPercent', label: 'Difference from the book value', value: r.diffPercent, unit: '%', digits: 1 },
      { key: 'used', label: 'Readings used in the line', value: r.used, unit: '', digits: 0 },
    ];
    return all.filter((f): f is Fact => f.value !== null);
  },
  nextSteps(r) {
    const main = r.mistakes[0];
    if (main?.id === 'heating' && r.bookRho !== null && r.bookRho > ALLOY_RHO) return [{ id: 'heating', text: local['heating.adviceAlloy'] }];
    if (main) return [{ id: main.id, text: local[`${main.id}.advice` as keyof typeof local] }];
    if (r.ohms === null) return [{ id: 'noline', text: local['noline.advice'] }];
    if (r.scattered) return [{ id: 'scattered', text: local['scattered.advice'] }];
    return [
      { id: 'next_wire', text: 'Measure a second wire of another material and compare the two resistivities.' },
      { id: 'viva', text: 'Take the viva to check you can explain the result.' },
    ];
  },
  theory: () => [
    { id: 'ohm', title: "What Ohm's law says", body: 'At a steady temperature, the current through a metal wire is proportional to the voltage across it. So V ÷ I is constant, and we call it the resistance R.' },
    { id: 'slope', title: 'Why we use the slope', body: 'The slope of V against I is R. It comes from all the readings together, and it does not change if a meter reads the same amount high every time.' },
    { id: 'resistivity', title: 'Resistance and resistivity', body: 'Resistance depends on the length and thickness of one wire. Resistivity, ρ = R A ÷ ℓ, depends only on the material and its temperature.' },
    { id: 'meters', title: 'Why the meters are connected that way', body: 'The ammeter is in series so the same current passes through it and the wire. The voltmeter is in parallel so it reads the voltage across the wire alone.' },
    { id: 'cool', title: 'Why the key stays open between readings', body: 'A current warms the wire, and a warm metal has more resistance. Copper shows this clearly. Constantan and manganin hardly change.' },
    { id: 'diameter', title: 'Why the diameter matters most', body: 'The area is π d² ÷ 4. The diameter is squared, so a 5% slip in it puts about 10% on the resistivity.' },
  ],
  apparatus: () => local.apparatus.split(', ').map((name) => ({ name })),
};
