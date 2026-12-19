// The pitch of one block of sound, by YIN (de Cheveigné and Kawahara, 2002):
// find the shortest delay at which the sound repeats itself. Pure; shared by
// the sonometer and the resonance tube.

/** hz and clarity are 0 when nothing was found; clarity near 1 means one clear note. */
export type Pitch = { hz: number; clarity: number };

const REPEATS = 0.15; // YIN's usual threshold for "this repeats"

/** Needs at least 2 * sampleRate / minHz samples; 4096 covers 70 Hz at phone rates. */
export function pitch(x: Float32Array, sampleRate: number, { minHz = 70, maxHz = 2200 }: { minHz?: number; maxHz?: number } = {}): Pitch {
  const window = x.length >> 1;
  const minLag = Math.max(2, Math.floor(sampleRate / maxHz));
  const maxLag = Math.min(window - 2, Math.ceil(sampleRate / minHz));
  const diff = new Float64Array(maxLag + 2);
  const norm = new Float64Array(maxLag + 2);
  let sum = 0;
  for (let lag = 1; lag <= maxLag + 1; lag++) {
    let d = 0;
    for (let i = 0; i < window; i++) {
      const e = x[i]! - x[i + lag]!;
      d += e * e;
    }
    diff[lag] = d;
    sum += d;
    norm[lag] = sum > 0 ? (d * lag) / sum : 1;
  }
  if (sum === 0) return { hz: 0, clarity: 0 };

  let lag = minLag;
  for (let i = minLag; i <= maxLag; i++) {
    if (norm[i]! < REPEATS) {
      // Noise can dip under the threshold just before the true lag, so take the
      // lowest point a little way on, well short of the next repeat.
      lag = i;
      for (let j = i; j <= Math.min(maxLag, i * 1.25); j++) if (norm[j]! < norm[lag]!) lag = j;
      break;
    }
    if (norm[i]! < norm[lag]!) lag = i;
  }
  const [a, b, c] = [diff[lag - 1]!, diff[lag]!, diff[lag + 1]!];
  const bend = a - 2 * b + c;
  const shift = bend > 0 ? Math.max(-1, Math.min(1, (a - c) / (2 * bend))) : 0;
  return { hz: sampleRate / (lag + shift), clarity: Math.max(0, 1 - norm[lag]!) };
}
