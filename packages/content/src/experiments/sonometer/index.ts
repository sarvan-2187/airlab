// The sonometer: every word the student reads or hears.
import type { Lang, VivaQuestion } from '@airlab/contracts';
import { local, ui } from './en';
import * as hi from './hi';
import * as kn from './kn';
import * as ta from './ta';
import * as te from './te';
import { viva } from './viva.en';

export { sonometerAgent } from './agent';
export type { SonometerAgentResult } from './agent';

export const SONOMETER_EN = { ...ui, ...local };
export type SonometerKey = keyof typeof SONOMETER_EN;
export type SonometerLocalKey = keyof typeof local;
export const SONOMETER_LOCAL_KEYS = Object.keys(local) as SonometerLocalKey[];
export const SONOMETER_RULES = ['pitch_unclear', 'too_few_lengths', 'octave_jump', 'outlier_length', 'narrow_range', 'tension_drift'] as const;

const LOCAL = { hi, te, ta, kn };

/** A string in the student's language (the screens' own words are English only), with {name} gaps filled from `values`. */
export function sonometerT(key: SonometerKey, lang: Lang = 'en', values: Record<string, string | number> = {}): string {
  const text: string = (lang !== 'en' && LOCAL[lang].local[key as SonometerLocalKey]) || SONOMETER_EN[key];
  return text.replace(/\{(\w+)\}/g, (gap, name: string) => (name in values ? String(values[name]) : gap));
}

/** Questions for the main mistake, or 'none' after a clean run. */
export function sonometerVivaFor(mistake: string, lang: Lang): VivaQuestion[] {
  return viva
    .map((q, i) => {
      const text = lang === 'en' ? undefined : LOCAL[lang].viva[i];
      return text ? { ...q, question: text[0], options: text[1], reason: text[2] } : q;
    })
    .filter((q) => q.mistake === mistake)
    .map((q, i) => ({ ...q, id: `sonometer-${mistake}-${i}`, lang }));
}
