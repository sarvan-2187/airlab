// Copy for the AI speed test screen (Settings). English like the rest of the
// UI (CONTEXT.md section 10). Numbers come from @airlab/ai's speed check.

const EN = {
  'speed.open': 'AI speed test',
  'speed.title': 'AI speed test',
  'speed.go': 'GO',
  'speed.goLabel': 'Start the AI speed test',
  'speed.intro': 'Times each AI model on this phone with a count from 1 to 20. A model needs 8 tok/s to be used. Nothing is downloaded.',
  'speed.loading': 'Loading',
  'speed.timing': 'Timing',
  'speed.unit': 'tok/s',
  'speed.needed': '8 tok/s needed',
  'speed.firstWord': 'First word',
  'speed.model': 'Model',
  'speed.webgpu': 'WebGPU',
  'speed.memory': 'Memory',
  'speed.yes': 'Yes',
  'speed.no': 'No',
  'speed.memoryUnknown': 'Not reported',
  'speed.pass': 'Fast enough',
  'speed.fail': 'Too slow',
  'speed.notDownloaded': 'Not on this phone',
  'speed.error': 'Could not run',
  'speed.tier': 'AI level from now on',
  'speed.again': 'Test again',
  'speed.noWebgpu': 'This browser has no WebGPU, so AirLab uses written explanations. Every number and mistake still works.',
  'speed.noModel': 'No AI model is on this phone yet. Download one from the AI level setting, then run the test.',
  'speed.saved': 'AirLab uses this level from now on. You can still change it in Settings.',
  'speed.full': 'Full',
  'speed.lite': 'Lite',
  'speed.mini': 'Mini',
  'speed.fullModel': 'Gemma 4 E2B',
  'speed.liteModel': 'Gemma 3 1B',
  'speed.miniModel': 'Gemma 3 270M',
  'speed.tierFull': 'Full',
  'speed.tierLite': 'Lite',
  'speed.tierBasic': 'Basic',
  'speed.back': 'Back',
} as const;

export type SpeedKey = keyof typeof EN;

/** Text for the AI speed test screen. */
export function speedT(key: SpeedKey): string {
  return EN[key];
}
