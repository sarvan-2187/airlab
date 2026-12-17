import type { Lang } from './ai';
import type { MistakeId } from './run';

export type VivaQuestion = {
  id: string;
  mistake: MistakeId | 'none';
  lang: Lang;
  question: string;
  options: [string, string, string];
  correct: 0 | 1 | 2;
  reason: string;           // one line, shown after answering
};

/**
 * Every piece of text the app shows. apps/web uses only these keys; the
 * words live in packages/content. Adding a key is a contracts change both
 * humans agree on (one line, named in the commit).
 */
export type StringKey =
  // app
  | 'app.name'
  | 'app.tagline'
  // common
  | 'common.back'
  | 'common.next'
  | 'common.retry'
  | 'common.loading'
  | 'common.error'
  // languages
  | 'lang.en'
  | 'lang.hi'
  | 'lang.te'
  | 'lang.ta'
  // setup
  | 'setup.title'
  | 'setup.lengthLabel'
  | 'setup.lengthHint'
  | 'setup.lengthError'
  | 'setup.languageLabel'
  | 'setup.placementHint'
  | 'setup.continue'
  // camera
  | 'camera.starting'
  | 'camera.denied'
  | 'camera.notFound'
  | 'camera.unsupported'
  | 'camera.inUse'
  // camera test page
  | 'cameraTest.title'
  | 'cameraTest.start'
  | 'cameraTest.stop'
  | 'cameraTest.fps'
  | 'cameraTest.dropped'
  | 'cameraTest.msPerFrame'
  | 'cameraTest.resolution'
  | 'cameraTest.frames'
  // live
  | 'live.tapPivot'
  | 'live.tapBob'
  | 'live.ready'
  | 'live.start'
  | 'live.stop'
  | 'live.recording'
  | 'live.swings'
  | 'live.period'
  | 'live.bobNotFound'
  | 'live.incomplete'
  | 'live.recalibrate'
  | 'live.useVideo'
  | 'live.videoReady'
  | 'live.videoError'
  // result
  | 'result.title'
  | 'result.gMeasured'
  | 'result.gCorrected'
  | 'result.period'
  | 'result.releaseAngle'
  | 'result.cycles'
  | 'result.mainMistake'
  | 'result.noMistake'
  | 'result.explanation'
  | 'result.tryAgain'
  | 'result.toViva'
  | 'result.toRecord'
  | 'result.saveSamples'
  // mistakes: short title and what to do
  | 'mistake.bob_lost.title'
  | 'mistake.bob_lost.advice'
  | 'mistake.too_few.title'
  | 'mistake.too_few.advice'
  | 'mistake.out_of_plane.title'
  | 'mistake.out_of_plane.advice'
  | 'mistake.wide_release.title'
  | 'mistake.wide_release.advice'
  | 'mistake.length_suspect.title'
  | 'mistake.length_suspect.advice'
  // ai
  | 'ai.chipFull'
  | 'ai.chipLite'
  | 'ai.chipBasic'
  | 'ai.thinking'
  | 'ai.notLoaded'
  | 'ai.downloadAsk'
  | 'ai.downloadYes'
  | 'ai.downloadNo'
  // viva
  | 'viva.title'
  | 'viva.correct'
  | 'viva.wrong'
  | 'viva.next'
  | 'viva.speak'
  | 'viva.noVoice'
  | 'viva.done'
  // settings
  | 'settings.open'
  | 'settings.title'
  | 'settings.aiLabel'
  | 'settings.aiHint'
  | 'settings.aiAuto'
  // practical record
  | 'record.title'
  | 'record.aim'
  | 'record.aimText'
  | 'record.apparatus'
  | 'record.apparatusText'
  | 'record.observations'
  | 'record.result'
  | 'record.interpretation'
  | 'record.interpretationHint'
  // settings
  | 'settings.title'
  | 'settings.aiTier'
  | 'settings.language'
  // demo mode: a simulated pendulum instead of the camera
  | 'demo.heading'
  | 'demo.hint'
  | 'demo.wide'
  | 'demo.careful'
  | 'demo.banner'
  | 'gauge.label'
  | 'gauge.good'
  | 'gauge.wide'
  | 'gauge.tooWide'
  | 'compare.title'
  | 'compare.last'
  | 'compare.this'
  | 'compare.correction'
  | 'compare.note'
  | 'result.uncertainty'
  | 'result.uncertaintyHint'
  | 'ai.download.title'
  | 'ai.download.body'
  | 'ai.download.yes'
  | 'ai.download.no'
  | 'ai.download.progress'
  | 'ai.download.failed'
  | 'ai.download.done'
  | 'record.print'
  | 'record.name'
  | 'record.date'
  | 'feedback.noVoice'
  | 'ai.download.bodyFull'
  | 'ai.download.yesFull'
  | 'ai.download.smaller'
  | 'device.title'
  | 'device.ram'
  | 'device.orMore'
  | 'device.cores'
  | 'device.gpu'
  | 'device.noGpu'
  | 'device.unknown'
  | 'device.suggested'
  | 'device.modelFull'
  | 'device.modelLite'
  | 'device.modelNone'
  | 'device.note';
