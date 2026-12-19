// The sonometer: every word the student reads or hears.
import type { Lang, VivaQuestion } from '@airlab/contracts';
import { local, ui } from './en';
import { viva as en } from './viva.en';
import type { SonometerQ } from './viva.en';

export { sonometerAgent } from './agent';
export type { SonometerAgentResult } from './agent';

export const SONOMETER_EN = { ...ui, ...local };
export type SonometerKey = keyof typeof SONOMETER_EN;
export type SonometerLocalKey = keyof typeof local;
export const SONOMETER_LOCAL_KEYS = Object.keys(local) as SonometerLocalKey[];
export const SONOMETER_RULES = ['pitch_unclear', 'too_few_lengths', 'octave_jump', 'outlier_length', 'narrow_range', 'tension_drift'] as const;

const LOCAL: Record<Exclude<Lang, 'en'>, Partial<Record<SonometerLocalKey, string>>> = { hi: {}, te: {}, ta: {}, kn: {} };
const VIVA: Record<Lang, SonometerQ[]> = { en, hi: [], te: [], ta: [], kn: [] };

/** A string in the student's language where it has one, else English, with {name} gaps filled from `values`. */
export function sonometerT(key: SonometerKey, lang: Lang = 'en', values: Record<string, string | number> = {}): string {
  const text: string = (lang !== 'en' && LOCAL[lang][key as SonometerLocalKey]) || SONOMETER_EN[key];
  return text.replace(/\{(\w+)\}/g, (gap, name: string) => (name in values ? String(values[name]) : gap));
}

/** Questions for the main mistake, or 'none' after a clean run. */
export function sonometerVivaFor(mistake: string, lang: Lang): VivaQuestion[] {
  const used = VIVA[lang].length ? lang : 'en';
  return VIVA[used].filter((q) => q.mistake === mistake).map((q, i) => ({ ...q, id: `sonometer-${mistake}-${i}`, lang: used }));
}
