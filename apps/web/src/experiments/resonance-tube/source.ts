// Where the sound comes from and goes to: the phone's speaker and microphone,
// or the demo's tube. Both give the same analyser, so everything after is the
// same code.
import { openMic } from '../../sensors/audioInput';
import type { Mic } from '../../sensors/audioInput';
import { BLOCK } from './level';

export type Source = Mic & {
  /** Plays the tone, or changes its loudness (0 to 1). */
  tone(hz: number, gain: number): void;
};
/** The demo's water: how much of the tone reaches the microphone, and the room's noise. */
export type Water = { factor: number; noise: number };

const FFT = 8192; // holds the last BLOCK samples
const GLIDE_S = 0.02; // no clicks
const DEMO_SPEAKER = 4; // the modelled sound is too soft to hear as it is

function player(context: AudioContext, out: AudioNode): Source['tone'] {
  let osc: OscillatorNode | null = null;
  const level = context.createGain();
  level.gain.value = 0;
  level.connect(out);
  return (hz, gain) => {
    if (!osc) {
      osc = context.createOscillator();
      osc.connect(level);
      osc.start();
    }
    osc.frequency.value = hz;
    level.gain.setTargetAtTime(gain, context.currentTime, GLIDE_S);
  };
}

export async function openPhone(): Promise<Source> {
  const mic = await openMic(Math.max(FFT, BLOCK));
  // Not awaited: if it never starts, hear() says so, and the microphone can still be closed.
  mic.context.resume().catch(() => undefined);
  return { ...mic, tone: player(mic.context, mic.context.destination) };
}

export async function openDemo(first: Water): Promise<Source & { water(w: Water): void }> {
  const context = new AudioContext();
  await context.resume();
  const analyser = context.createAnalyser();
  analyser.fftSize = FFT;
  analyser.smoothingTimeConstant = 0;
  const tube = context.createGain();
  tube.connect(analyser);
  const speaker = context.createGain();
  speaker.gain.value = DEMO_SPEAKER;
  tube.connect(speaker).connect(context.destination);

  const hiss = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const x = hiss.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
  const noise = context.createBufferSource();
  noise.buffer = hiss;
  noise.loop = true;
  const loud = context.createGain();
  noise.connect(loud).connect(analyser);
  noise.start();

  const water = (w: Water) => {
    tube.gain.setTargetAtTime(w.factor, context.currentTime, GLIDE_S);
    loud.gain.setTargetAtTime(w.noise, context.currentTime, GLIDE_S);
  };
  water(first);
  return {
    context,
    analyser,
    sampleRate: context.sampleRate,
    read: (out) => analyser.getFloatTimeDomainData(out),
    close: () => void context.close(),
    tone: player(context, tube),
    water,
  };
}
