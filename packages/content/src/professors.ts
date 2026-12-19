import type { Lang } from '@airlab/contracts';

/** The professor who presents "Play the working" in each language. Art: apps/web/public/professors. */
const PROFESSORS: Record<Lang, string> = {
  en: 'Prof. Ira',
  hi: 'Prof. Arjun',
  te: 'Prof. Lasya',
  ta: 'Prof. Kathir',
  kn: 'Prof. Nila',
};

export function professorName(lang: Lang): string {
  return PROFESSORS[lang] ?? PROFESSORS.en;
}
