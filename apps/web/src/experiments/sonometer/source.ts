// Where the sound comes from: the phone's microphone, or the demo's wire. Both
// give the same analyser, so everything after this is the same code.
import { openMic } from '../../sensors/audioInput';
import type { Mic } from '../../sensors/audioInput';

export type Source = Mic & {
  /** Demo only: sounds the wire, into the analyser and the speaker. */
  play?(sound: Float32Array<ArrayBuffer>): void;
};

const FFT = 8192;
/** How long the finger rests on the wire, so the next pluck starts from quiet. */
const FINGER_S = 0.12;

export async function openSource(demo: boolean): Promise<Source> {
  if (!demo) {
    const mic = await openMic(FFT);
    // Not awaited: if it never starts, listen() says so, and the microphone can still be closed.
    mic.context.resume().catch(() => undefined);
    return mic;
  }
  const context = new AudioContext();
  await context.resume();
  const analyser = context.createAnalyser();
  analyser.fftSize = FFT;
  analyser.smoothingTimeConstant = 0;
  analyser.connect(context.destination);
  let playing: AudioBufferSourceNode | null = null;
  return {
    context,
    analyser,
    sampleRate: context.sampleRate,
    read: (out) => analyser.getFloatTimeDomainData(out),
    play(sound) {
      playing?.stop(); // a finger stops the wire before the next pluck
      const buffer = context.createBuffer(1, sound.length, context.sampleRate);
      buffer.copyToChannel(sound, 0);
      playing = context.createBufferSource();
      playing.buffer = buffer;
      playing.connect(analyser);
      playing.start(context.currentTime + FINGER_S);
    },
    close: () => void context.close(),
  };
}
