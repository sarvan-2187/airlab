// The level of one frequency in a block of sound, and how loud to play it. Pure.

export const BLOCK = 4096; // 85 ms at 48 kHz: about 23 Hz wide, so a fan or a voice hardly counts
const HANN = Float64Array.from({ length: BLOCK }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / BLOCK));

/** Level of `hz` in dB of full scale, by Goertzel's method. A full-scale sine reads 0. Uses the last BLOCK samples. */
export function toneDb(x: Float32Array, hz: number, sampleRate: number): number {
  const from = x.length - BLOCK;
  const c = 2 * Math.cos((2 * Math.PI * hz) / sampleRate);
  let a = 0;
  let b = 0;
  for (let i = 0; i < BLOCK; i++) {
    const s = x[from + i]! * HANN[i]! + c * a - b;
    b = a;
    a = s;
  }
  const power = a * a + b * b - c * a * b;
  return power > 0 ? 10 * Math.log10(power) - 20 * Math.log10(BLOCK / 4) : -Infinity;
}

const AIM_DB = -32; // tune: a loud point can be 19 dB higher and still not overload the microphone
const MIN_GAIN = 0.005;

/** The next loudness of the tone (0.005 to 1), from the present one and the level it gave. */
export const toneGain = (gain: number, db: number): number => Math.max(MIN_GAIN, Math.min(1, gain * 10 ** ((AIM_DB - db) / 20)));
