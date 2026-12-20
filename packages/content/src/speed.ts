// Copy for the AI speed test screen (Settings). English like the rest of the
// UI (CONTEXT.md section 10). Numbers come from @airlab/ai's speed check.

const EN = {
  'speed.open': 'AI speed test',
  'speed.title': 'AI speed test',
  'speed.intro': 'AirLab times each AI model already on this phone with a short count from 1 to 20. A model needs 8 tokens a second or more to be used.',
  'speed.nothingDownloads': 'Nothing is downloaded. Each model takes a few seconds to load, so the test can take up to a minute.',
  'speed.run': 'Run the speed test',
  'speed.again': 'Run it again',
  'speed.running': 'Testing',
  'speed.webgpu': 'WebGPU',
  'speed.yes': 'Yes',
  'speed.no': 'No',
  'speed.memory': 'Memory',
  'speed.memoryUnknown': 'Not reported',
  'speed.model': 'Model',
  'speed.firstToken': 'First word',
  'speed.speed': 'Speed',
  'speed.verdict': 'Result',
  'speed.pass': 'Fast enough',
  'speed.fail': 'Too slow',
  'speed.notDownloaded': 'Not on this phone',
  'speed.error': 'Could not run',
  'speed.tier': 'AI level from now on',
  'speed.noWebgpu': 'This browser has no WebGPU, so AirLab uses written explanations. Every number and mistake still works.',
  'speed.noModel': 'No AI model is on this phone yet. Download one from the AI level setting, then run the test.',
  'speed.saved': 'AirLab uses this level from now on. You can still change it in Settings.',
  'speed.full': 'Full (Gemma 4 E2B)',
  'speed.lite': 'Lite (Gemma 3 1B)',
  'speed.mini': 'Mini (Gemma 3 270M)',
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
