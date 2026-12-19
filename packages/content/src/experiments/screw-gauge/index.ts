// screw-gauge: every word the student reads or hears. English first; the other
// languages need a native speaker's check before ready: true.
// NEEDS NATIVE REVIEW (hi, te, ta, kn).
import type { AgentHooks, Lang, VivaQuestion } from '@airlab/contracts';

const en = {
  title: 'Screw Gauge',
  aim: 'TODO: the aim, worded as the lab manual words it.',
  apparatus: 'TODO: apparatus, comma separated',
  inputLabel: 'Reading',
  inputUnit: 'SI unit',
  inputHint: 'Type a number from 0 to 1000',
  addRow: 'Add a reading',
  demo: 'Try with demo readings',
  analyse: 'Work it out',
  resultLabel: 'Result',
  unit: 'SI unit',
  clean: 'No mistakes found',
  'too_few.title': 'Too few readings',
  'too_few.advice': 'Take at least 3 readings before working it out.',
  formula: 'TODO: the formula in the textbook form',
  'working.mean': 'Mean of the readings',
  'working.error': 'Standard error',
  result: 'TODO: the result sentence, as the board words it',
  precaution1: 'TODO: a precaution from the lab manual',
  error1: 'TODO: a source of error from the lab manual',
  interpretationHint: 'Why did the result come out this way? What would you change?',
  homeSwap: 'TODO',
};

export type ScrewGaugeKey = keyof typeof en;
const tables: Record<Lang, Partial<Record<ScrewGaugeKey, string>>> = { en, hi: {}, te: {}, ta: {}, kn: {} };

/** A string in the student's language, English where it is not written yet. */
export function screwGaugeT(key: ScrewGaugeKey, lang: Lang = 'en'): string {
  return tables[lang][key] ?? en[key];
}

type Q = Omit<VivaQuestion, 'id' | 'lang'>;
const viva: Record<Lang, Q[]> = {
  en: [
    {
      mistake: 'too_few',
      question: 'Why take several readings, not one?',
      options: ['The mean of several readings is more reliable', 'The teacher asks for it', 'One reading is always wrong'],
      correct: 0,
      reason: 'Random errors partly cancel in the mean.',
    },
    {
      mistake: 'none',
      question: 'TODO: a viva question from research.md',
      options: ['TODO right answer', 'TODO', 'TODO'],
      correct: 0,
      reason: 'TODO',
    },
  ],
  hi: [],
  te: [],
  ta: [],
  kn: [],
};

/** Questions for the main mistake (or 'none'), in the student's language, English if none are written yet. */
export function screwGaugeVivaFor(mistake: string, lang: Lang): VivaQuestion[] {
  const bank = viva[lang].length ? viva[lang] : viva.en;
  const used = bank.length === viva[lang].length ? lang : 'en';
  const pick = bank.filter((q) => q.mistake === mistake);
  return (pick.length ? pick : bank).map((q, i) => ({ ...q, id: `screw-gauge-${q.mistake}-${i}`, lang: used }));
}

/** The parts of the result the agent reads (content does not depend on physics). */
type AgentResult = { value: number; error: number; readings: number; mistakes: ReadonlyArray<{ id: string }> };

export const screwGaugeAgent: AgentHooks<AgentResult> = {
  facts: (r) => [
    { key: 'value', label: en.resultLabel, value: r.value, unit: en.unit, digits: 3 },
    { key: 'error', label: 'Uncertainty', value: r.error, unit: en.unit, digits: 3 },
    { key: 'readings', label: 'Readings', value: r.readings, unit: '', digits: 0 },
  ],
  nextSteps: (r) => (r.mistakes[0]?.id === 'too_few' ? [{ id: 'too_few', text: en['too_few.advice'] }] : []),
  theory: () => [],
  apparatus: () => en.apparatus.split(',').map((name) => ({ name: name.trim(), home: en.homeSwap })),
};
