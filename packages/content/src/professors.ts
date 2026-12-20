import type { Lang } from '@airlab/contracts';

/** A professor's voice: male or female, from the character prompts in docs/prompts-professor-assets.md. */
export type VoiceSex = 'male' | 'female';

/** The professor who presents "Play the working" in each language. Art: apps/web/public/professors. */
const PROFESSORS: Record<Lang, { name: string; voice: VoiceSex }> = {
  en: { name: 'Prof. Ira', voice: 'female' },
  hi: { name: 'Prof. Arjun', voice: 'male' },
  te: { name: 'Prof. Lasya', voice: 'female' },
  ta: { name: 'Prof. Kathir', voice: 'male' },
  kn: { name: 'Prof. Nila', voice: 'female' },
};

export function professorName(lang: Lang): string {
  return (PROFESSORS[lang] ?? PROFESSORS.en).name;
}

/** The voice the phone should use for this language's professor (and for Ask AirLab in it). */
export function professorVoice(lang: Lang): VoiceSex {
  return (PROFESSORS[lang] ?? PROFESSORS.en).voice;
}
