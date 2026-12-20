// Ask AirLab: the words the chat matches and the words it answers with.
// The router reads ASK_PHRASES; packages/ai/src/agent builds the answer from
// the physics result and the experiment's agent hooks, never from a model.
// Phrases in hi, te, ta and kn: NEEDS NATIVE REVIEW (drafted Dec 19).
import type { ExperimentId, Lang } from '@airlab/contracts';

export type AskIntent = 'why' | 'next' | 'result' | 'theory' | 'apparatus' | 'viva' | 'record' | 'demo';

/**
 * Words and short phrases that point to each intent, matched inside the
 * student's message after lower-casing. When two intents match equally,
 * ASK_ORDER decides. Keep phrases short: Indian languages join words, so a
 * stem like "కనుగొ" matches more forms than a whole word.
 */
export const ASK_PHRASES: Record<AskIntent, Record<Lang, string[]>> = {
  why: {
    en: ['why', 'low', 'high', 'wrong', 'mistake', 'error', 'went off', 'is off', 'bad', 'not right', 'too small', 'too big'],
    hi: ['क्यों', 'कम', 'ज़्यादा', 'ज्यादा', 'गलत', 'ग़लत', 'गलती'],
    te: ['ఎందుకు', 'తప్పు', 'తక్కువ', 'ఎక్కువ', 'పొరపాటు'],
    ta: ['ஏன்', 'தவறு', 'குறைவ', 'அதிக', 'பிழை'],
    kn: ['ಏಕೆ', 'ಯಾಕೆ', 'ತಪ್ಪು', 'ಕಡಿಮೆ', 'ಹೆಚ್ಚು', 'ದೋಷ'],
  },
  next: {
    en: ['next', 'what should i do', 'what do i do', 'what now', 'improve', 'fix it', 'how to fix', 'better', 'do now', 'advice', 'tip'],
    hi: ['आगे', 'अब क्या', 'सुधार', 'क्या करूँ', 'क्या करूं'],
    te: ['తర్వాత', 'ఇప్పుడు ఏమి', 'మెరుగు', 'ఏమి చేయాలి'],
    ta: ['அடுத்து', 'இப்போது என்ன', 'மேம்ப', 'என்ன செய்ய'],
    kn: ['ಮುಂದೆ', 'ಈಗ ಏನು', 'ಸುಧಾರ', 'ಏನು ಮಾಡಬೇಕು'],
  },
  result: {
    en: ['my g', 'my k', 'result', 'value', 'what did i get', 'how did i do', 'last run', 'my run', 'my period', 'compare', 'numbers', 'reading'],
    hi: ['परिणाम', 'नतीजा', 'मान', 'रीडिंग'],
    te: ['ఫలితం', 'విలువ', 'రీడింగ్'],
    ta: ['முடிவு', 'மதிப்பு', 'அளவீடு'],
    kn: ['ಫಲಿತಾಂಶ', 'ಮೌಲ್ಯ', 'ರೀಡಿಂಗ್'],
  },
  theory: {
    en: ['explain', 'theory', 'formula', 'time period', 'what is', 'how does', 'meaning', 'correction', 'agm', 'derive', 'why does', 'concept'],
    hi: ['समझा', 'सूत्र', 'आवर्तकाल', 'सिद्धांत', 'क्या है'],
    te: ['వివరించు', 'వివరించండి', 'సూత్రం', 'ఆవర్తన', 'సిద్ధాంతం', 'అంటే ఏమిటి'],
    ta: ['விளக்கு', 'விளக்கவும்', 'சூத்திரம்', 'அலைவு நேரம்', 'கோட்பாடு', 'என்றால் என்ன'],
    kn: ['ವಿವರಿಸ', 'ಸೂತ್ರ', 'ಆವರ್ತ', 'ಸಿದ್ಧಾಂತ', 'ಎಂದರೇನು'],
  },
  apparatus: {
    en: ['apparatus', 'equipment', 'what do i need', 'need for', 'materials', 'things needed', 'at home', 'instruments'],
    hi: ['उपकरण', 'सामग्री', 'क्या चाहिए'],
    te: ['పరికరాలు', 'ఏమి కావాలి', 'సామగ్రి'],
    ta: ['கருவிகள்', 'என்ன வேண்டும்', 'பொருட்கள்'],
    kn: ['ಉಪಕರಣ', 'ಏನು ಬೇಕು', 'ಸಾಮಗ್ರಿ'],
  },
  viva: {
    en: ['viva', 'quiz', 'test me', 'ask me'],
    hi: ['मौखिक', 'वाइवा', 'प्रश्न पूछो'],
    te: ['వైవా', 'ప్రశ్నలు అడుగు'],
    ta: ['வைவா', 'கேள்வி கேள்'],
    kn: ['ವೈವಾ', 'ಪ್ರಶ್ನೆ ಕೇಳು'],
  },
  record: {
    en: ['record', 'write up', 'write-up', 'notebook', 'observation table', 'journal'],
    hi: ['रिकॉर्ड', 'अभिलेख'],
    te: ['రికార్డు', 'రికార్డ్'],
    ta: ['பதிவேடு', 'ரெக்கார்டு'],
    kn: ['ದಾಖಲೆ', 'ರೆಕಾರ್ಡ್'],
  },
  demo: {
    en: ['demo', 'try without', 'simulate', 'simulation', 'practice run', 'no apparatus'],
    hi: ['डेमो'],
    te: ['డెమో'],
    ta: ['டெமோ'],
    kn: ['ಡೆಮೊ', 'ಡೆಮೋ'],
  },
};

/** Ties go to the earlier intent: an action asked for by name beats a question word. */
export const ASK_ORDER: readonly AskIntent[] = ['viva', 'record', 'demo', 'apparatus', 'why', 'next', 'result', 'theory'];

/** Other names a student may use for an experiment, in any of the five languages. English titles come from lab.ts. */
export const EXPERIMENT_ALIASES: Partial<Record<ExperimentId, string[]>> = {
  pendulum: ['pendulum', 'bob', 'swing', 'लोलक', 'पेंडुलम', 'లోలకం', 'పెండ్యులం', 'ஊசல்', 'பெண்டுலம்', 'ಲೋಲಕ', 'ಪೆಂಡುಲಮ್'],
  spring: ['spring', 'स्प्रिंग', 'कमानी', 'స్ప్రింగ్', 'ஸ்பிரிங்', 'சுருள்வில்', 'ಸ್ಪ್ರಿಂಗ್'],
  sonometer: ['sonometer', 'सोनोमीटर', 'సోనోమీటర్', 'சோனோமீட்டர்', 'ಸೋನೋಮೀಟರ್'],
  'resonance-tube': ['resonance', 'speed of sound'],
  viscosity: ['viscosity', 'stokes', 'terminal velocity'],
  vernier: ['vernier', 'caliper', 'calliper'],
  'screw-gauge': ['screw gauge', 'micrometer'],
  'ohms-law': ['ohm', 'rheostat', 'resistivity'],
  'tangent-galvanometer': ['tangent galvanometer', 'galvanometer'],
  emi: ['induction', 'faraday', 'lenz', 'emi'],
};

const EN = {
  'ask.title': 'Ask AirLab',
  'ask.open': 'Ask AirLab',
  'ask.placeholder': 'Ask a question',
  'ask.send': 'Send',
  'ask.close': 'Close',
  'ask.clear': 'Clear',
  'ask.source': 'From the lab rules',
  'ask.intro': 'Ask in English, Hindi, Telugu, Tamil or Kannada. Answers come from your run and the lab rules, so every number is real.',
  'ask.help': 'I can help with your run, the theory or the viva. Try one of these.',
  'ask.noRun': 'There is no {exp} run yet. Try the demo first: it takes about 30 s.',
  'ask.soon': 'The {exp} is not in AirLab yet. It is coming soon.',
  'ask.lastRun': 'Your last {exp} run',
  'ask.demoTag': '(demo)',
  'ask.next': 'Next step',
  'ask.apparatus': 'For the {exp} you need',
  'ask.atHome': 'at home',
  'ask.local': 'In your language',
  'ask.stop': 'Stop',
  'ask.readEnglish': 'Read it aloud in English',
  'ask.noVoice': 'This phone has no {lang} voice. Read the answer above.',
  'ask.opening.viva': 'Opening the viva for your last {exp} run.',
  'ask.opening.record': 'Opening the practical record for your last {exp} run.',
  'ask.opening.demo': 'Starting the {exp} demo.',
  'ask.do.viva': 'Open the viva',
  'ask.do.record': 'Open the record',
  'ask.do.demo': 'Start the {exp} demo',
  'ask.done.viva': 'Opened the viva.',
  'ask.done.record': 'Opened the practical record.',
  'ask.done.demo': 'Started the {exp} demo.',
  'ask.undo': 'Undo',
  'ask.chip.why': 'Why is my result off?',
  'ask.chip.next': 'What should I do next?',
  'ask.chip.result': 'What did I get?',
  'ask.chip.theory': 'Explain the formula',
  'ask.chip.apparatus': 'What do I need?',
  'ask.chip.viva': 'Start the viva',
  'ask.chip.demo': 'Try the demo',
} as const;

export type AskKey = keyof typeof EN;

/** Chat copy. English, like the rest of the UI (CONTEXT.md section 10); the student's language appears in the "In your language" line. */
export function askT(key: AskKey, fill: Record<string, string> = {}): string {
  return EN[key].replace(/\{(\w+)\}/g, (_, name: string) => fill[name] ?? '');
}
