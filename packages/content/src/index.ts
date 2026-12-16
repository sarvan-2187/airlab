import { mockVivaQuestions } from '@airlab/contracts';
import type { Lang, MistakeId, RunResult, StringKey, VivaQuestion } from '@airlab/contracts';

// Day-zero stub. Track B writes the real copy (en, hi, te, ta) with the
// humanizer and antislop-copywriting skills. Until then t() returns a few
// placeholder English strings and falls back to the key itself.
const STUB_EN: Partial<Record<StringKey, string>> = {
  'app.name': 'AirLab',
  'common.retry': 'Try again',
  'camera.starting': 'Starting camera',
  'camera.denied': 'Camera permission was refused. Allow the camera in your browser settings, then try again.',
  'camera.notFound': 'No camera was found on this device.',
  'camera.unsupported': 'This browser cannot time camera frames. Use Chrome on Android.',
  'camera.inUse': 'Another app is using the camera. Close it, then try again.',
  'cameraTest.title': 'Camera test',
  'cameraTest.start': 'Start camera',
  'cameraTest.stop': 'Stop',
  'cameraTest.fps': 'Frames per second',
  'cameraTest.dropped': 'Dropped frames',
  'cameraTest.msPerFrame': 'Processing per frame',
  'cameraTest.resolution': 'Camera size',
  'cameraTest.frames': 'Frames processed',
};

export function t(key: StringKey, _lang: Lang = 'en'): string {
  return STUB_EN[key] ?? key;
}

export function explanationTemplate(result: RunResult, _lang: Lang): string {
  return (
    `Your ${Math.round(result.theta0Deg)}° release explains a ${result.biasPercent.toFixed(1)}% low g. ` +
    `Corrected g is ${result.gCorrected.toFixed(2)} m/s².`
  );
}

export function vivaFor(mistake: MistakeId | 'none', lang: Lang): VivaQuestion[] {
  return mockVivaQuestions(mistake, lang);
}
