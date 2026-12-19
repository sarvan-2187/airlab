// The resonance tube: every word the student reads or hears.
import type { Lang, VivaQuestion } from '@airlab/contracts';
import { local, ui } from './en';
import { viva } from './viva.en';
import * as hi from './hi';
import * as kn from './kn';
import * as ta from './ta';
import * as te from './te';
import type { TubeLocal, VivaText } from './local';

export { tubeAgent } from './agent';
export type { TubeAgentResult } from './agent';

export const TUBE_EN = { ...ui, ...local };
export type TubeKey = keyof typeof TUBE_EN;
export type TubeLocalKey = keyof typeof local;
export const TUBE_LOCAL_KEYS = Object.keys(local) as TubeLocalKey[];
export const TUBE_RULES = ['tone_not_heard', 'one_resonance', 'wrong_harmonic', 'end_correction_odd', 'v_off'] as const;

const LOCAL: Partial<Record<Lang, { local: TubeLocal; viva: VivaText }>> = { hi, te, ta, kn };

/** A string in the student's language (the screens' own words are English only), with {name} gaps filled from `values`. */
export function tubeT(key: TubeKey, lang: Lang = 'en', values: Record<string, string | number> = {}): string {
  const text: string = LOCAL[lang]?.local[key as TubeLocalKey] ?? TUBE_EN[key];
  return text.replace(/\{(\w+)\}/g, (gap, name: string) => (name in values ? String(values[name]) : gap));
}

/** Questions for the main mistake, or 'none' after a clean run. */
export function tubeVivaFor(mistake: string, lang: Lang): VivaQuestion[] {
  return viva
    .map((q, i) => {
      const text = LOCAL[lang]?.viva[i];
      return text ? { ...q, question: text[0], options: text[1], reason: text[2] } : q;
    })
    .filter((q) => q.mistake === mistake)
    .map((q, i) => ({ ...q, id: `resonance-tube-${mistake}-${i}`, lang }));
}
