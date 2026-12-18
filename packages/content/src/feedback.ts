// NEEDS NATIVE REVIEW (hi, te, ta, kn)
// Spoken feedback after a run: the main mistake, what to do next, and the
// corrected g, in the student's language. Built only from RunResult numbers.
// Units are written as words so the phone's voice reads them properly.
import type { Lang, MistakeId, RunResult } from '@airlab/contracts';

type Texts = {
  mistake: Record<MistakeId, (value: string) => string>;
  none: string;
  g: (value: string) => string;
};

const TEXTS: Record<Lang, Texts> = {
  en: {
    mistake: {
      wide_release: (deg) => `You released the bob at ${deg} degrees. Release it below 10 degrees next time.`,
      out_of_plane: () =>
        'The bob was circling, or the phone was not square to the swing. Let it go without a push, and point the phone straight at the swing.',
      too_few: (n) => `Only ${n} full swings were counted. Let it swing 10 full swings before you stop.`,
      bob_lost: () => 'The camera lost the bob. Use brighter light, and put a plain wall behind the bob.',
      length_suspect: () => 'Check the string length. Measure from the hanging point to the centre of the bob.',
    },
    none: 'No mistakes found. Well done.',
    g: (v) => `Corrected g is ${v} metres per second squared.`,
  },
  hi: {
    mistake: {
      wide_release: (deg) => `आपने गोलक को ${deg} डिग्री से छोड़ा। अगली बार 10 डिग्री से कम पर छोड़ें।`,
      out_of_plane: () =>
        'गोलक घूम रहा था, या फ़ोन झूले के ठीक सामने नहीं था। गोलक को बिना धक्का दिए छोड़ें, और फ़ोन को सीधा झूले की ओर रखें।',
      too_few: (n) => `केवल ${n} पूरे दोलन गिने गए। रोकने से पहले 10 पूरे दोलन होने दें।`,
      bob_lost: () => 'कैमरा गोलक को देख नहीं पाया। रोशनी तेज़ करें, और गोलक के पीछे सादी दीवार रखें।',
      length_suspect: () => 'धागे की लंबाई जाँचें। लटकने के बिंदु से गोलक के केंद्र तक नापें।',
    },
    none: 'कोई गलती नहीं मिली। बहुत अच्छा।',
    g: (v) => `संशोधित g का मान ${v} मीटर प्रति सेकंड वर्ग है।`,
  },
  te: {
    mistake: {
      wide_release: (deg) => `మీరు గుండును ${deg} డిగ్రీల నుండి వదిలారు. తదుపరిసారి 10 డిగ్రీల కంటే తక్కువ కోణం నుండి వదలండి.`,
      out_of_plane: () =>
        'గుండు గుండ్రంగా తిరుగుతోంది, లేదా ఫోన్ డోలనానికి నేరుగా లేదు. గుండును నెట్టకుండా వదలండి, ఫోన్‌ను డోలనం వైపు నేరుగా ఉంచండి.',
      too_few: (n) => `కేవలం ${n} పూర్తి డోలనాలు మాత్రమే లెక్కించబడ్డాయి. ఆపే ముందు 10 పూర్తి డోలనాలు జరగనివ్వండి.`,
      bob_lost: () => 'కెమెరా గుండును కోల్పోయింది. ఎక్కువ వెలుతురు ఉంచండి, గుండు వెనుక సాదా గోడ ఉండేలా చూడండి.',
      length_suspect: () => 'దారం పొడవును సరిచూడండి. వేలాడే బిందువు నుండి గుండు కేంద్రం వరకు కొలవండి.',
    },
    none: 'ఏ తప్పులూ కనిపించలేదు. చాలా బాగుంది.',
    g: (v) => `సరిచేసిన g విలువ ${v} మీటర్స్ పర్ సెకండ్ స్క్వేర్.`,
  },
  ta: {
    mistake: {
      wide_release: (deg) =>
        `நீங்கள் குண்டை ${deg} டிகிரியிலிருந்து விட்டீர்கள். அடுத்த முறை 10 டிகிரிக்குக் குறைவான கோணத்திலிருந்து விடுங்கள்.`,
      out_of_plane: () =>
        'குண்டு சுற்றிக்கொண்டிருந்தது, அல்லது கைபேசி அலைவுக்கு நேராக இல்லை. குண்டைத் தள்ளாமல் விடுங்கள், கைபேசியை அலைவை நோக்கி நேராக வையுங்கள்.',
      too_few: (n) => `${n} முழு அலைவுகள் மட்டுமே எண்ணப்பட்டன. நிறுத்துவதற்கு முன் 10 முழு அலைவுகள் நடக்கட்டும்.`,
      bob_lost: () => 'கேமரா குண்டைத் தவறவிட்டது. அதிக வெளிச்சம் வையுங்கள், குண்டுக்குப் பின்னால் வெற்றுச் சுவர் இருக்கட்டும்.',
      length_suspect: () => 'நூலின் நீளத்தைச் சரிபாருங்கள். தொங்கும் புள்ளியிலிருந்து குண்டின் மையம் வரை அளவிடுங்கள்.',
    },
    none: 'எந்தத் தவறும் இல்லை. மிகவும் நன்று.',
    g: (v) => `திருத்திய g மதிப்பு ${v} மீட்டர் பெர் செகண்ட் ஸ்கொயர்.`,
  },
  kn: {
    mistake: {
      wide_release: (deg) => `ನೀವು ಗುಂಡನ್ನು ${deg} ಡಿಗ್ರಿಯಿಂದ ಬಿಟ್ಟಿರಿ. ಮುಂದಿನ ಬಾರಿ 10 ಡಿಗ್ರಿಗಿಂತ ಕಡಿಮೆ ಕೋನದಿಂದ ಬಿಡಿ.`,
      out_of_plane: () =>
        'ಗುಂಡು ಸುತ್ತುತ್ತಿತ್ತು, ಅಥವಾ ಫೋನ್ ತೂಗಾಟಕ್ಕೆ ನೇರವಾಗಿರಲಿಲ್ಲ. ಗುಂಡನ್ನು ತಳ್ಳದೆ ಬಿಡಿ, ಮತ್ತು ಫೋನನ್ನು ತೂಗಾಟದ ಕಡೆಗೆ ನೇರವಾಗಿ ಇಡಿ.',
      too_few: (n) => `ಕೇವಲ ${n} ಪೂರ್ಣ ತೂಗಾಟಗಳನ್ನು ಎಣಿಸಲಾಯಿತು. ನಿಲ್ಲಿಸುವ ಮೊದಲು 10 ಪೂರ್ಣ ತೂಗಾಟಗಳು ಆಗಲಿ.`,
      bob_lost: () => 'ಕ್ಯಾಮೆರಾ ಗುಂಡನ್ನು ಕಳೆದುಕೊಂಡಿತು. ಹೆಚ್ಚು ಬೆಳಕು ಇಡಿ, ಮತ್ತು ಗುಂಡಿನ ಹಿಂದೆ ಸಾದಾ ಗೋಡೆ ಇರಲಿ.',
      length_suspect: () => 'ದಾರದ ಉದ್ದವನ್ನು ಪರಿಶೀಲಿಸಿ. ತೂಗುಹಾಕಿದ ಬಿಂದುವಿನಿಂದ ಗುಂಡಿನ ಕೇಂದ್ರದವರೆಗೆ ಅಳೆಯಿರಿ.',
    },
    none: 'ಯಾವ ತಪ್ಪೂ ಕಂಡುಬಂದಿಲ್ಲ. ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ.',
    g: (v) => `ಸರಿಪಡಿಸಿದ g ಮೌಲ್ಯ ${v} ಮೀಟರ್ ಪರ್ ಸೆಕೆಂಡ್ ಸ್ಕ್ವೇರ್.`,
  },
};

/** The figure in the spoken line: a whole number, but never "10" for a release just over 10°. */
function figure(id: MistakeId, value: number): string {
  if (id === 'too_few') return String(Math.floor(value));
  if (id === 'wide_release') return Math.round(value) === 10 ? value.toFixed(1) : String(Math.round(value));
  return '';
}

/** What the phone says after a run, in the student's language. */
export function spokenFeedback(result: RunResult, lang: Lang): string {
  const texts = TEXTS[lang];
  const main = result.mistakes[0];
  const first = main ? texts.mistake[main.id](figure(main.id, main.value)) : texts.none;
  return result.cycles > 0 ? `${first} ${texts.g(result.gCorrected.toFixed(2))}` : first;
}
