// Tangent galvanometer: every word the student reads or hears.
import type { Lang, VivaQuestion } from '@airlab/contracts';
import { local, ui } from './en';
import * as hi from './hi';
import * as kn from './kn';
import type { TgLocal, VivaText } from './local';
import * as ta from './ta';
import * as te from './te';
import { viva } from './viva.en';

export { tangentGalvanometerAgent } from './agent';
export type { TgAgentResult } from './agent';

export const TG_EN = { ...ui, ...local };
export type TgKey = keyof typeof TG_EN;
export type TgLocalKey = keyof typeof local;
export const TG_LOCAL_KEYS = Object.keys(local) as TgLocalKey[];
export const TG_RULES = ['needle_lost', 'not_in_meridian', 'angle_out_of_range', 'zero_drift', 'too_few', 'bh_suspect'] as const;

const LOCAL: Partial<Record<Lang, { local: TgLocal; viva: VivaText }>> = { hi, te, ta, kn };

/** A string in the student's language (the screens' own words are English only), with {name} gaps filled from `values`. */
export function tangentGalvanometerT(key: TgKey, lang: Lang = 'en', values: Record<string, string | number> = {}): string {
  const text: string = LOCAL[lang]?.local[key as TgLocalKey] || TG_EN[key];
  return text.replace(/\{(\w+)\}/g, (gap, name: string) => (name in values ? String(values[name]) : gap));
}

/** Questions for the main mistake, or 'none' after a clean run. */
export function tangentGalvanometerVivaFor(mistake: string, lang: Lang): VivaQuestion[] {
  return viva
    .map((q, i) => {
      const text = LOCAL[lang]?.viva[i];
      return text ? { ...q, question: text[0], options: text[1], reason: text[2] } : q;
    })
    .filter((q) => q.mistake === mistake)
    .map((q, i) => ({ ...q, id: `tangent-galvanometer-${mistake}-${i}`, lang }));
}
