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
  'voice.offerBody': 'AirLab needs a 41 MB speech model, once. Your voice is turned into text on this phone and never leaves it. Best in English and Hindi.',
  'voice.offerYes': 'Download 41 MB',
  'voice.offerNo': 'Not now',
  'voice.loading': 'Getting the speech model ready',
  'voice.listening': 'Listening. Ask your question, then tap Stop.',
  'voice.working': 'Turning your voice into text',
  'voice.heard': 'Heard: {text}',
  'voice.nothing': 'I did not catch that. Try again closer to the phone, or type it.',
  'voice.noMic': 'The microphone is blocked. Allow it in the browser, or type your question.',
  'voice.failed': 'Voice did not work on this phone. Type your question instead.',
} as const;

export type ModelKey = keyof typeof EN;

export function modelT(key: ModelKey, fill: Record<string, string> = {}): string {
  return EN[key].replace(/\{(\w+)\}/g, (_, name: string) => fill[name] ?? '');
}
