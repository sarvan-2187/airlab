import type { ExperimentId, Lang } from '@airlab/contracts';

// Lab home copy: the experiment names and one-line aims. The UI stays in
// English (CONTEXT.md section 10), so labT ignores the language like t() does.

const EN = {
  'lab.title': 'Pick an experiment',
  'lab.sub': 'Your pocket physics lab, powered by offline AI.',
  'welcome.replay': 'Set up AirLab again',
  'welcome.pendulum': 'Show the pendulum tour next time',
  'welcome.language': 'Choose your language',
  'welcome.languageHint': 'Your professor, viva and record will use this language. The menus stay in English.',
  'welcome.teacher': 'Your professor',
  'welcome.look': 'Make the lab yours',
  'welcome.lookHint': 'Pick a theme and how much detail you want to see.',
  'welcome.auto': 'System',
  'welcome.simple': 'See the essentials. Tap for more.',
  'welcome.detailed': 'Show extra checks and calculations.',
  'welcome.feedback': 'Choose your feedback',
  'welcome.feedbackHint': 'Change these anytime in Settings. Your choices stay on this device.',
  'welcome.coachVoice': 'Spoken hints before you release the bob.',
  'welcome.tickSound': 'A click for each swing.',
  'welcome.tickBuzz': 'A light tap on swings and scale marks.',
  'welcome.voice': 'Voice coaching',
  'welcome.sound': 'Sound',
  'welcome.vibration': 'Vibration',
  'welcome.offline': 'Try a demo without apparatus. After your first visit, you can use the lab offline.',
  'welcome.save': 'Save settings',
  'welcome.start': 'Open the lab',
  'welcome.cancel': 'Cancel',
  'welcome.continue': 'Continue',
  // NEEDS NATIVE REVIEW: greetings and language labels.
  'welcome.hello.en': 'Hello!',
  'welcome.hello.hi': 'नमस्ते!',
  'welcome.hello.te': 'నమస్కారం!',
  'welcome.hello.ta': 'வணக்கம்!',
  'welcome.hello.kn': 'ನಮಸ್ಕಾರ!',
  'welcome.name.hi': 'Hindi',
  'welcome.name.te': 'Telugu',
  'welcome.name.ta': 'Tamil',
  'welcome.name.kn': 'Kannada',
  'kit.length': 'String length (m)',
  'kit.title': 'What you need',
  'kit.lab': 'In the lab',
  'kit.home': 'At home',
  'kit.demo': 'Try the demo',
  'kit.start': 'Start readings',
  'kit.runDemo': 'Start demo',
  'kit.camera': 'Use camera',
  'kit.useDemo': 'Use the model in the demo.',
  'kit.vernier': 'Measure the diameter of a small sphere or cylinder',
  'kit.screw': 'Measure the diameter of a wire or the thickness of a sheet',
  'kit.before': 'Before you measure',
  'kit.ratchet': 'Check the zero with the gauge closed. Use the ratchet gently so the wire stays round.',
  'kit.screwDemo': 'Try the model in 2D or 3D. For practice with the scales, read the drawing and check each step.',
  'kit.source': 'Battery eliminator, key and leads',
  'kit.sourceHome': 'Use the circuit in the demo.',
  'kit.current': 'Rheostat',
  'kit.currentHome': 'Move the slider in the demo.',
  'kit.meters': 'Ammeter and voltmeter',
  'kit.metersHome': 'Read the two dials in the demo.',
  'kit.wire': 'Resistance wire, screw gauge and metre scale',
  'kit.wireHome': 'Use the wire dimensions in the demo.',
  'lab.ready': 'Ready now',
  'lab.class11': 'Class 11',
  'lab.class12': 'Class 12',
  'lab.extra': 'Additional experiments',
  'lab.more': 'More experiments arrive in future updates.',
  'lab.demo': 'Demo',
  'lab.soon': 'Coming soon',
  'lab.dev': 'In progress',
  'lab.devBanner': 'Developer view (?dev=1): experiments still in progress are shown.',
  'lab.lastRun': 'Last run',
  'lab.mistake': 'Mistake found',
  'lab.again': 'Try again',
  'lab.back': 'Back to the Lab',
  'lab.loading': 'Opening the experiment…',
  'lab.loadError': 'This experiment did not open. Go back and try again.',
  'exp.pendulum.title': 'Pendulum',
  'exp.pendulum.line': 'Find g · camera',
  'exp.pendulum.setup': 'Find the acceleration due to gravity from the swing',
  'exp.spring.title': 'Spring',
  'exp.spring.line': 'Find k · camera',
  'exp.spring.setup': 'Find the spring constant from the motion of a hanging mass',
  'exp.sonometer.title': 'Sonometer',
  'exp.sonometer.line': 'Frequency and length · mic',
  'exp.ohms-law.title': "Ohm's law",
  'exp.ohms-law.line': 'V–I graph, rheostat · readings',
  'exp.resonance-tube.title': 'Resonance tube',
  'exp.resonance-tube.line': 'Speed of sound · mic',
  'exp.viscosity.title': 'Viscosity',
  'exp.viscosity.line': 'Falling bead · camera',
  'exp.tangent-galvanometer.title': 'Tangent galvanometer',
  'exp.tangent-galvanometer.line': "Earth's field · camera",
  'exp.emi.title': 'Induction',
  'exp.emi.line': 'Faraday and Lenz · camera',
  'exp.vernier.title': 'Vernier calipers',
  'exp.vernier.line': 'Read and check · practice',
  'exp.screw-gauge.title': 'Screw gauge',
  'exp.screw-gauge.line': 'Read and check · practice',
} as const;

export type LabKey = keyof typeof EN;

export function labT(key: LabKey, _lang: Lang = 'en'): string {
  return EN[key];
}

/** The card name and one-line aim of an experiment. */
export function experimentTitle(id: ExperimentId): string {
  return EN[`exp.${id}.title`];
}
export function experimentLine(id: ExperimentId): string {
  return EN[`exp.${id}.line`];
}

// Record headings the pendulum's record does not have. The record follows the
// student's language. NEEDS NATIVE REVIEW (hi, te, ta, kn drafted Dec 19).
const RECORD_HEADINGS = {
  formula: { en: 'Formula', hi: 'सूत्र', te: 'సూత్రం', ta: 'சூத்திரம்', kn: 'ಸೂತ್ರ' },
  working: { en: 'Working', hi: 'गणना', te: 'గణన', ta: 'கணக்கீடு', kn: 'ಲೆಕ್ಕಾಚಾರ' },
  precautions: { en: 'Precautions', hi: 'सावधानियाँ', te: 'జాగ్రత్తలు', ta: 'முன்னெச்சரிக்கைகள்', kn: 'ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು' },
  errors: { en: 'Sources of error', hi: 'त्रुटि के स्रोत', te: 'దోష కారణాలు', ta: 'பிழையின் காரணங்கள்', kn: 'ದೋಷದ ಮೂಲಗಳು' },
} as const satisfies Record<string, Record<Lang, string>>;

export type RecordHeading = keyof typeof RECORD_HEADINGS;

export function recordHeading(key: RecordHeading, lang: Lang): string {
  return RECORD_HEADINGS[key][lang];
}
