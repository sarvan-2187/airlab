// NEEDS NATIVE REVIEW (hi, te, ta)
// What the phone says while the student holds the bob, before Start. Short
// enough to hear and act on with one hand busy. "Start" stays as the button
// on the screen writes it.
import type { Lang } from '@airlab/contracts';

const LINES: Record<Lang, { lower: string; ready: string }> = {
  en: { lower: 'Bring it lower.', ready: 'Good. Press Start, then let go.' },
  hi: { lower: 'गोलक को थोड़ा नीचे लाएँ।', ready: 'ठीक है। Start दबाएँ, फिर छोड़ें।' },
  te: { lower: 'గుండును కొంచెం కిందికి తీసుకురండి.', ready: 'బాగుంది. Start నొక్కి, గుండును వదలండి.' },
  ta: { lower: 'குண்டைக் கொஞ்சம் கீழே கொண்டு வாருங்கள்.', ready: 'சரி. Start அழுத்தி, குண்டை விடுங்கள்.' },
};

/** lower: the bob is held too wide. ready: it is back inside the limit. */
export function coachLine(line: 'lower' | 'ready', lang: Lang): string {
  return LINES[lang][line];
}
