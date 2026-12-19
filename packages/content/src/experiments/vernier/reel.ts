// NEEDS NATIVE REVIEW (hi, te, ta, kn)
import type { Lang } from '@airlab/contracts';
import { word } from './viva';
import type { Words } from './viva';

export const vernierPoses = [3, 6, 4, 2, 5, 7];

const lines = {
  lc: ['Divide one millimetre by {n}. The least count is {lc}.',
    'एक मिलीमीटर को {n} से भाग दें। अल्पतमांक {lc} है।',
    'ఒక మిల్లీమీటరును {n} తో భాగించండి. కనిష్ఠ కొలత {lc}.',
    'ஒரு மில்லிமீட்டரை {n} ஆல் வகுக்கவும். மீச்சிற்றளவு {lc}.',
    'ಒಂದು ಮಿಲಿಮೀಟರನ್ನು {n} ರಿಂದ ಭಾಗಿಸಿ. ಕನಿಷ್ಠ ಅಳತೆ {lc}.'],
  right: ['The vernier zero is to the right. The error is positive, {e}.',
    'वर्नियर शून्य दाईं ओर है। धनात्मक त्रुटि {e} है।',
    'వెర్నియర్ సున్నా కుడివైపు ఉంది. ధన దోషం {e}.',
    'வெர்னியர் பூஜ்ஜியம் வலப்புறம் உள்ளது. நேர்மப் பிழை {e}.',
    'ವರ್ನಿಯರ್ ಸೊನ್ನೆ ಬಲಕ್ಕಿದೆ. ಧನ ದೋಷ {e}.'],
  left: ['The vernier zero is to the left. The error is negative, {e}.',
    'वर्नियर शून्य बाईं ओर है। ऋणात्मक त्रुटि {e} है।',
    'వెర్నియర్ సున్నా ఎడమవైపు ఉంది. ఋణ దోషం {e}.',
    'வெர்னியர் பூஜ்ஜியம் இடப்புறம் உள்ளது. எதிர்மப் பிழை {e}.',
    'ವರ್ನಿಯರ್ ಸೊನ್ನೆ ಎಡಕ್ಕಿದೆ. ಋಣ ದೋಷ {e}.'],
  aligned: ['The zeros line up. There is no zero error.',
    'दोनों शून्य मिलते हैं। शून्य त्रुटि नहीं है।',
    'రెండు సున్నాలు కలిశాయి. సున్నా దోషం లేదు.',
    'இரு பூஜ்ஜியங்களும் பொருந்துகின்றன. பூஜ்ஜியப் பிழை இல்லை.',
    'ಎರಡೂ ಸೊನ್ನೆಗಳು ಹೊಂದಿವೆ. ಸೊನ್ನೆ ದೋಷ ಇಲ್ಲ.'],
  msr: ['In the first reading, the last whole mark is {msr}.',
    'पहले पाठ्यांक में आखिरी पूरा निशान {msr} है।',
    'మొదటి రీడింగులో చివరి పూర్తి గీత {msr}.',
    'முதல் அளவில் கடைசி முழுக் கோடு {msr}.',
    'ಮೊದಲ ಓದಿನಲ್ಲಿ ಕೊನೆಯ ಪೂರ್ಣ ಗೆರೆ {msr}.'],
  vsc: ['Line {vsc} matches. It adds {fraction}, giving {observed}.',
    'रेखा {vsc} मिलती है। {fraction} जोड़ने पर {observed} मिलता है।',
    'గీత {vsc} కలిసింది. {fraction} కలిపితే {observed} వస్తుంది.',
    'கோடு {vsc} பொருந்துகிறது. {fraction} கூட்டினால் {observed} கிடைக்கும்.',
    'ಗೆರೆ {vsc} ಹೊಂದಿದೆ. {fraction} ಸೇರಿಸಿದರೆ {observed} ಸಿಗುತ್ತದೆ.'],
  correction: ['Subtract the signed error. The corrected diameter is {corrected}.',
    'चिह्न सहित त्रुटि घटाएँ। शोधित व्यास {corrected} है।',
    'గుర్తుతో సహా దోషం తీసేయండి. సవరించిన వ్యాసం {corrected}.',
    'குறியுடன் பிழையைக் கழிக்கவும். திருத்திய விட்டம் {corrected}.',
    'ಚಿಹ್ನೆಯೊಂದಿಗೆ ದೋಷ ಕಳೆಯಿರಿ. ತಿದ್ದಿದ ವ್ಯಾಸ {corrected}.'],
  result: ['The mean diameter is {mean}, plus or minus {error}.',
    'औसत व्यास {mean} है। अनिश्चितता {error} है।',
    'సగటు వ్యాసం {mean}. అనిశ్చితి {error}.',
    'சராசரி விட்டம் {mean}. ஐய அளவு {error}.',
    'ಸರಾಸರಿ ವ್ಯಾಸ {mean}. ಅನಿಶ್ಚಿತತೆ {error}.'],
} satisfies Record<string, Words>;

type Figures = {
  divisions: number; digits: number; lcMm: number; zeroErrorMm: number; meanMm: number; errorMm: number;
  rows: readonly { msrMm: number; vsc: number; vernierMm: number; observedMm: number; correctedMm: number }[];
};

export function vernierNarration(r: Figures, lang: Lang): string[] {
  const row = r.rows[0];
  if (!row) return [];
  const unit = word(['millimetres', 'मिलीमीटर', 'మిల్లీమీటర్లు', 'மில்லிமீட்டர்', 'ಮಿಲಿಮೀಟರ್'], lang);
  const length = (valueMm: number, digits = r.digits) => {
    const text = Number(valueMm.toPrecision(13)).toLocaleString('en-IN', {
      minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false,
    });
    return `${text} ${unit}`;
  };
  const values: Record<string, string> = {
    n: String(r.divisions), lc: length(r.lcMm), e: length(Math.abs(r.zeroErrorMm)),
    msr: length(row.msrMm, 0), vsc: String(row.vsc), fraction: length(row.vernierMm),
    observed: length(row.observedMm), corrected: length(row.correctedMm),
    mean: length(r.meanMm), error: length(r.errorMm),
  };
  const zeroLine = r.zeroErrorMm > 0 ? lines.right : r.zeroErrorMm < 0 ? lines.left : lines.aligned;
  return [lines.lc, zeroLine, lines.msr, lines.vsc, lines.correction, lines.result]
    .map(line => word(line, lang).replace(/\{(\w+)\}/g, (_, k: string) => values[k]!));
}
