import type { StringKey } from '@airlab/contracts';
import type { VivaTexts } from './viva';

// Every piece of English text in the app. The Record type makes a missing key
// a type error. Copy rules are in AGENTS.md: plain words for Class 11, short
// sentences, numbers with units. Language names stay in their own script so a
// student can find theirs.
export const EN: Record<StringKey, string> = {
  'app.name': 'AirLab',
  'app.tagline': 'Your phone watches, measures and teaches.',

  'common.back': 'Back',
  'common.next': 'Next',
  'common.retry': 'Try again',
  'common.loading': 'Loading',
  'common.error': 'Something went wrong. Try again.',

  'lang.en': 'English',
  'lang.hi': 'हिन्दी',
  'lang.te': 'తెలుగు',
  'lang.ta': 'தமிழ்',

  'setup.title': 'Set up your pendulum',
  'setup.lengthLabel': 'String length',
  'setup.lengthHint': 'In metres, from the hanging point to the centre of the bob.',
  'setup.lengthError': 'Enter a length from 0.2 m to 3.0 m.',
  'setup.languageLabel': 'Viva language',
  'setup.placementHint': 'Prop the phone about 1.5 m away, so the bob swings left and right across the screen.',
  'setup.continue': 'Open the camera',

  'camera.starting': 'Starting the camera',
  'camera.denied': 'AirLab cannot use the camera. Allow the camera in your settings, then try again.',
  'camera.notFound': 'No camera was found on this device.',
  'camera.unsupported': 'This browser cannot time camera frames. Use Chrome on Android.',
  'camera.inUse': 'Another app is using the camera. Close it, then try again.',

  'cameraTest.title': 'Camera test',
  'cameraTest.start': 'Start the camera',
  'cameraTest.stop': 'Stop',
  'cameraTest.fps': 'Frames per second',
  'cameraTest.dropped': 'Dropped frames',
  'cameraTest.msPerFrame': 'Time to process one frame',
  'cameraTest.resolution': 'Camera size',
  'cameraTest.frames': 'Frames',

  'live.tapPivot': 'Tap the point the string hangs from.',
  'live.tapBob': 'Now tap the bob.',
  'live.ready': 'Press Start, then release the bob.',
  'live.start': 'Start',
  'live.stop': 'Stop',
  'live.recording': 'Recording',
  'live.swings': 'Full swings',
  'live.period': 'Period',
  // Shown after a tap that found no colour and also when the bob goes missing mid-run.
  'live.bobNotFound': 'Bob not found. Use brighter light and keep the bob in view.',
  'live.incomplete': 'The run stopped because you left the app. Start again.',
  'live.recalibrate': 'Set pivot and bob again',
  'live.useVideo': 'Use a video',
  'live.videoReady': 'Press Start to play the video.',
  'live.videoError': 'This video cannot be opened. Choose an .mp4 file.',

  'result.title': 'Your result',
  'result.gMeasured': 'Measured g',
  'result.gCorrected': 'Corrected g',
  'result.period': 'Period',
  // Labels theta0Deg, the mean peak angle, which is a little below the release angle.
  'result.releaseAngle': 'Average swing angle',
  'result.cycles': 'Full swings',
  'result.mainMistake': 'Main mistake',
  'result.noMistake': 'No mistakes found',
  'result.explanation': 'What happened',
  'result.tryAgain': 'Swing again',
  'result.toViva': 'Start the viva',
  'result.toRecord': 'Open practical record',
  'result.saveSamples': 'Save run data',

  'mistake.bob_lost.title': 'Bob lost',
  'mistake.bob_lost.advice': 'Use brighter light and put a plain wall behind the bob.',
  'mistake.too_few.title': 'Too few full swings',
  'mistake.too_few.advice': 'Let it swing for 10 full swings before you stop.',
  'mistake.out_of_plane.title': 'Bob circling or phone turned',
  'mistake.out_of_plane.advice': 'Let the bob go without a push, and point the phone straight at the swing.',
  'mistake.wide_release.title': 'Wide release',
  'mistake.wide_release.advice': 'Release the bob below 10° next time.',
  'mistake.length_suspect.title': 'Check the string length',
  'mistake.length_suspect.advice': 'Measure from the hanging point to the centre of the bob, then swing again.',

  'ai.chipFull': 'AI: Full',
  'ai.chipLite': 'AI: Lite',
  'ai.chipBasic': 'AI: Basic',
  'ai.thinking': 'Writing the explanation',
  'ai.notLoaded': 'The AI model did not load, so this is the standard explanation.',
  'ai.downloadAsk': 'The AI model is a large download, up to about 2 GB. Use Wi-Fi. Download it now?',
  'ai.downloadYes': 'Download the model',
  'ai.downloadNo': 'Continue without it',

  'viva.title': 'Viva',
  'viva.correct': 'Correct',
  'viva.wrong': 'Not quite',
  'viva.next': 'Next question',
  'viva.speak': 'Read it aloud',
  'feedback.noVoice': 'This phone has no voice for this language. Read the feedback on the screen.',
  'viva.noVoice': 'This phone has no voice for this language. Read the question on the screen.',
  'viva.done': 'Open practical record',

  'settings.open': 'Settings',
  'settings.title': 'Settings',
  'settings.aiLabel': 'AI level',
  'settings.aiHint': 'AI only rewords the explanation. Your numbers and mistakes always come from the physics.',
  'settings.aiAuto': 'Automatic',
  'settings.aiTier': 'AI level',
  'settings.language': 'Viva language',

  'record.title': 'Practical record',
  'record.aim': 'Aim',
  'record.aimText': 'To find the acceleration due to gravity, g, using a simple pendulum.',
  'record.apparatus': 'Apparatus',
  'record.apparatusText': 'String, bob, firm support, metre scale, and a phone running AirLab to time the swings.',
  'record.observations': 'Observations',
  'record.result': 'Result',
  'record.print': 'Print or save as PDF',
  'record.name': 'Name',
  'record.date': 'Date',
  'record.interpretation': 'Interpretation',
  'record.interpretationHint': 'In your own words, why did your g come out this way? What would you change next time?',

  'demo.heading': 'No pendulum? Try the demo',
  'demo.hint': 'A simulated 1.00 m pendulum stands in for the camera. You still tap the pivot and the bob, and AirLab measures it like a real one.',
  'demo.wide': 'Demo: wide release, 45°',
  'demo.careful': 'Demo: careful release, 8°',
  'demo.banner': 'Demo: this is a simulated 1.00 m pendulum, not your camera.',
  'gauge.label': 'Release angle',
  'gauge.good': 'Good. Below 10°, you can let go.',
  'gauge.wide': 'A bit wide. Below 10° gives a truer g.',
  'gauge.tooWide': 'Too wide. Bring the bob closer to vertical.',
  'compare.title': 'Last run and this run',
  'compare.last': 'Last run',
  'compare.this': 'This run',
  'compare.correction': 'Correction to g',
  'compare.note': 'A smaller swing needs a smaller correction, so measured g lands closer to the true value.',
  'result.uncertainty': 'Uncertainty in g',
  'result.uncertaintyHint': 'From 1 mm on the string length and how much your swings differ in time.',
  'ai.download.title': 'Add the AI helper?',
  'ai.download.body': 'It explains your result in plain words. It is a 700 MB download, only once, and then it works offline. Use Wi-Fi.',
  'ai.download.yes': 'Download 700 MB',
  'ai.download.bodyFull': 'Your phone can run the larger AI helper, which explains more clearly. It is a 2 GB download, only once, and then it works offline. Use Wi-Fi.',
  'ai.download.yesFull': 'Download 2 GB',
  'ai.download.smaller': 'Smaller one, 700 MB',
  'device.title': 'Your phone',
  'device.ram': 'Memory (RAM)',
  'device.orMore': 'or more',
  'device.cores': 'Processor cores',
  'device.gpu': 'Graphics',
  'device.noGpu': 'No WebGPU in this browser',
  'device.unknown': 'Not reported',
  'device.suggested': 'Suggested AI model',
  'device.modelFull': 'Full, 2 GB',
  'device.modelLite': 'Lite, 700 MB',
  'device.modelNone': 'Basic, no download',
  'device.note': 'Browsers report at most 8 GB of memory. After a download, a short speed test makes the final choice.',
  'ai.download.no': 'Not now',
  'ai.download.progress': 'Downloading the AI helper',
  'ai.download.failed': 'The download stopped. Check your connection and try again.',
  'ai.download.done': 'The AI helper is ready.',
};

/** The viva questions. Which option is right is set once for all languages, in viva.ts. */
export const EN_VIVA: VivaTexts = {
  'wide-period': {
    question: 'You release the bob from 45° instead of 5°. What happens to the period?',
    options: ['It gets shorter', 'It gets longer', 'It stays exactly the same'],
    reason: 'The pull back to the centre does not grow as fast as the angle, so a wide swing takes longer.',
  },
  'wide-low-g': {
    question: 'Why does a wide release make the measured g come out low?',
    options: [
      'The string gets shorter during the swing',
      'Gravity is weaker when the bob is higher up',
      'The period gets longer, and a longer period gives a smaller g',
    ],
    reason: 'g = 4π²L/T². When T goes up and L stays the same, g comes out smaller.',
  },
  'wide-best-angle': {
    question: 'Which release angle suits the formula T = 2π√(L/g) best?',
    options: ['5°', '30°', '60°'],
    reason: 'The formula assumes a small angle. At 5°, g comes out only about 0.1% low.',
  },
  'wide-sine': {
    question: 'The simple formula uses something easier in place of sin θ. What is it?',
    options: ['cos θ', 'θ in degrees', 'θ in radians'],
    reason: 'For small angles, sin θ is almost equal to θ in radians. At 45°, θ is about 11% bigger than sin θ.',
  },
  'wide-gradual': {
    question: 'You try release angles of 5°, 15°, 30° and 45°. How does the error in g change?',
    options: ['It appears suddenly after 10°', 'It grows little by little', 'It is the same at every angle'],
    reason: 'There is no sudden cutoff. g comes out about 1% low at 15° and about 7.5% low at 45°.',
  },

  'lost-timing': {
    question: 'The camera loses the bob for part of the run. What can happen to the measured period?',
    options: [
      'Nothing, because timing does not need the camera',
      'It can be wrong, because a centre crossing was missed',
      'It is always exactly half the real period',
    ],
    reason: 'AirLab times the bob each time it crosses the centre. A missed crossing can spoil that timing.',
  },
  'lost-background': {
    question: 'Why does a plain wall behind the bob help?',
    options: ['The bob swings faster', 'The string looks longer', 'The bob stands out from the background'],
    reason: 'The camera finds the bob by its colour. A busy background can hide that colour.',
  },

  'few-why-ten': {
    question: 'Why do we time 10 full swings instead of 1?',
    options: [
      'Gravity gets stronger in a longer run',
      'The period gets shorter with every swing',
      'The timing error is shared over all the swings',
    ],
    reason: 'A timing error of 0.2 s over 10 swings adds only 0.02 s to each period.',
  },
  'few-calculate': {
    question: '10 full swings take 20 s. What is the period?',
    options: ['0.5 s', '2 s', '20 s'],
    reason: 'Divide the total time by the number of full swings: 20 s ÷ 10 = 2 s.',
  },

  'plane-circle': {
    question: 'A bob moves in a steady circle instead of a small swing. The string is the same. How does its period compare?',
    options: ['It is shorter', 'It is longer', 'It is exactly the same'],
    reason: 'A circling bob has period 2π√(L cos θ/g). cos θ is less than 1, so the period is shorter.',
  },
  'plane-release': {
    question: 'How do you make the bob swing in one flat plane?',
    options: [
      'Give it a firm push sideways',
      'Pull it to one side and let go without a push',
      'Twist the string before you let go',
    ],
    reason: 'A sideways push makes the bob circle. Released from rest, it swings back along the same line.',
  },

  'length-where': {
    question: 'Where do you measure the pendulum length from and to?',
    options: [
      'From the hanging point to the centre of the bob',
      'From the hanging point to the top of the bob',
      'From the hanging point to the bottom of the bob',
    ],
    reason: 'The length goes to the centre of mass of the bob. For an even, round bob that is its centre.',
  },
  'length-effect': {
    question: 'You type a length that is 10% too long. What happens to the g you calculate?',
    options: ['It comes out 10% too low', 'It does not change', 'It comes out 10% too high'],
    reason: 'g = 4π²L/T², so if T is the same, g goes up by the same share as L.',
  },

  'none-length': {
    question: 'You make the string four times longer. What happens to the period?',
    options: ['It becomes two times as long', 'It becomes four times as long', 'It becomes half as long'],
    reason: 'The period grows with the square root of the length, and the square root of 4 is 2.',
  },
  'none-mass': {
    question: 'You use a heavier bob of the same size. What happens to the period?',
    options: ['It gets longer', 'It gets shorter', 'It stays the same'],
    reason: 'Gravity pulls a heavier bob harder, but it is also harder to move. The mass cancels out.',
  },
};
