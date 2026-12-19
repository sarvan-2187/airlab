// The sound of a plucked wire, by Karplus and Strong: a short loop of samples
// shaped like the wire at the moment of release, going round and losing a
// little each time. Used by the demo, through the same analyser as the mic.

const KEEP = 0.996; // how much of the sound survives one trip round the loop

/** `seconds` of a wire plucked at its middle, sounding at `hz`. */
export function pluckSound(hz: number, sampleRate: number, seconds = 1.5, rnd: () => number = Math.random): Float32Array<ArrayBuffer> {
  // The loop must last one period. The averaging filter adds half a sample and
  // an all-pass filter adds the fraction that whole samples cannot.
  const period = sampleRate / hz - 0.5;
  const n = Math.floor(period - 0.3);
  const fraction = period - n;
  const g = (1 - fraction) / (1 + fraction);
  const loop = Float32Array.from({ length: n }, (_, i) => 1 - Math.abs((2 * i) / n - 1) - 0.5 + 0.05 * (rnd() - 0.5));
  const out = new Float32Array(Math.round(sampleRate * seconds));
  let last = 0;
  let xPrev = 0;
  let yPrev = 0;
  for (let i = 0; i < out.length; i++) {
    const v = loop[i % n]!;
    out[i] = v;
    const x = KEEP * 0.5 * (v + last);
    last = v;
    const y = g * x + xPrev - g * yPrev;
    xPrev = x;
    yPrev = y;
    loop[i % n] = y;
  }
  return out;
}
