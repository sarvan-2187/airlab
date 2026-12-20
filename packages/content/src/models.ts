// Copy for the Mini model and voice questions, kept as its own key set (like
// SpringKey and AskKey) so adding them needs no change to packages/contracts.
// English, like the rest of the UI (CONTEXT.md section 10).

const EN = {
  'mini.label': 'Mini, 280 MB',
  'mini.body': 'Explains your result in plain words. A small model that fits your phone: 280 MB, once, then offline. Use Wi-Fi.',
  'mini.yes': 'Download 280 MB',
  'voice.button': 'Ask by voice',
  'voice.stop': 'Stop and send',
  'voice.offerTitle': 'Ask by voice?',
  'voice.offerBody': 'AirLab needs a 50 MB speech model, once, then voice works offline. Your voice is turned into text on this phone and never leaves it. Works best in English and Hindi. Use Wi-Fi.',
  'voice.offerYes': 'Download 50 MB',
  'voice.offerNo': 'Not now',
  'voice.loading': 'Getting the speech model ready',
  'voice.progress': '{done} of {total} MB',
  'voice.ready': 'Speech model ready. Tap the microphone and ask.',
  'voice.listening': 'Listening. Ask your question, then tap Stop. It stops by itself after {seconds} s.',
  'voice.working': 'Turning your voice into text',
  'voice.nothing': 'I did not catch that. Try again closer to the phone, or type it.',
  'voice.noMic': 'The microphone is blocked. Allow it in the browser, or type your question.',
  'voice.failed': 'Voice did not work on this phone. Type your question instead.',
  'voices.title': 'Professor voices',
  'voices.hint': 'Each language speaks as its professor. Phones do not say which voices are male, so play each voice and mark it. Only voices stored on this phone are used.',
  'voices.uses': '{prof} speaks with {voice}, a {sex}.',
  'voices.usesUnknown': '{prof} speaks with {voice}.',
  'voices.deeper': 'No male voice is marked for this language, so this one plays a little deeper.',
  'voices.none': 'This phone has no {lang} voice, so answers show as text. Add one in Android settings, under Text-to-speech.',
  'voices.male': 'Male',
  'voices.female': 'Female',
  'voices.unsure': 'Not sure',
  'voices.sex.male': 'male voice',
  'voices.sex.female': 'female voice',
  'voices.play': 'Play',
  'voices.playProf': 'Hear {prof}',
  'voices.mark': 'Mark the voices on this phone',
  'voices.copy': 'Copy the marks',
  'voices.copied': 'Copied. Send them to the team so every phone gets them.',
  'voices.loading': 'Looking for voices',
} as const;

export type ModelKey = keyof typeof EN;

export function modelT(key: ModelKey, fill: Record<string, string> = {}): string {
  return EN[key].replace(/\{(\w+)\}/g, (_, name: string) => fill[name] ?? '');
}
