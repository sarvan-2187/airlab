// Ohm's law: every word the student reads or hears.
import type { Lang, VivaQuestion } from '@airlab/contracts';
import { local, ui } from './en';
import * as hi from './hi';
import * as kn from './kn';
import type { OhmsLawLocal, VivaText } from './local';
import * as ta from './ta';
import * as te from './te';
import { viva } from './viva.en';

export { ohmsLawAgent } from './agent';
export type { OhmsLawAgentResult } from './agent';

export const OHMS_LAW_EN = { ...ui, ...local };
export type OhmsLawKey = keyof typeof OHMS_LAW_EN;
export type OhmsLawLocalKey = keyof typeof local;
export const OHMS_LAW_LOCAL_KEYS = Object.keys(local) as OhmsLawLocalKey[];
export const OHMS_LAW_RULES = ['too_few', 'narrow_range', 'outlier', 'not_through_origin', 'heating', 'rho_suspect'] as const;

const LOCAL: Partial<Record<Lang, { local: OhmsLawLocal; viva: VivaText }>> = { hi, te, ta, kn };

/** A string in the student's language (the screens' own words are English only), with {name} gaps filled from `values`. */
export function ohmsLawT(key: OhmsLawKey, lang: Lang = 'en', values: Record<string, string | number> = {}): string {
  const text: string = LOCAL[lang]?.local[key as OhmsLawLocalKey] || OHMS_LAW_EN[key];
  return text.replace(/\{(\w+)\}/g, (gap, name: string) => (name in values ? String(values[name]) : gap));
}

/** Questions for the main mistake, or 'none' after a clean run. */
export function ohmsLawVivaFor(mistake: string, lang: Lang): VivaQuestion[] {
  return viva
    .map((q, i) => {
      const text = LOCAL[lang]?.viva[i];
      return text ? { ...q, question: text[0], options: text[1], reason: text[2] } : q;
    })
    .filter((q) => q.mistake === mistake)
    .map((q, i) => ({ ...q, id: `ohms-law-${mistake}-${i}`, lang }));
}
