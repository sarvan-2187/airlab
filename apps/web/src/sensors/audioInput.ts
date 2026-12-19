// The microphone as a measuring instrument (sonometer, resonance tube).
// Phone voice processing would bend the readings, so it is all switched off.
// Audio is analysed in memory and never stored or sent anywhere.

export const MIC_CONSTRAINTS: MediaStreamConstraints = {
  video: false,
  audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 },
};

export type Mic = {
  context: AudioContext;
  analyser: AnalyserNode;
  sampleRate: number;
  /** Fills `out` with the latest time-domain samples, -1 to 1. */
  read(out: Float32Array<ArrayBuffer>): void;
  close(): void;
};

/** Opens the microphone with processing off. Throws the browser's DOMException on refusal, like the camera. */
export async function openMic(fftSize = 8192): Promise<Mic> {
  if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('no getUserMedia', 'NotFoundError');
  const stream = await navigator.mediaDevices.getUserMedia(MIC_CONSTRAINTS);
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = fftSize;
  analyser.smoothingTimeConstant = 0;
  context.createMediaStreamSource(stream).connect(analyser);
  return {
    context,
    analyser,
    sampleRate: context.sampleRate,
    read: (out) => analyser.getFloatTimeDomainData(out),
    close() {
      stream.getTracks().forEach((tr) => tr.stop());
      void context.close();
    },
  };
}

/** Loudness of a block in dB relative to full scale; -Infinity for silence. */
export function levelDb(samples: ArrayLike<number>): number {
  if (samples.length === 0) return -Infinity;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = samples[i] ?? 0;
    sum += v * v;
  }
  const rms = Math.sqrt(sum / samples.length);
  return rms === 0 ? -Infinity : 20 * Math.log10(rms);
}
