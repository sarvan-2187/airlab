// How loud the tone is at the microphone for a length of air, for the demo and
// the tests. Speaker and microphone are small sources beside a closed tube with
// the phone 1 cm above its mouth; docs/design/resonance-tube/research.md.

type C = [re: number, im: number];
const mul = ([a, b]: C, [c, d]: C): C => [a * c - b * d, a * d + b * c];
const div = ([a, b]: C, [c, d]: C): C => {
  const m = c * c + d * d;
  return [(a * c + b * d) / m, (b * c - a * d) / m];
};

const AIR = 1.16; // kg/m^3
const SPEAKER_TO_MIC = 0.03; // m
const SPEAKER_TO_MOUTH = 0.012;
const MOUTH_TO_MIC = 0.015;
const WALL_LOSS = 4.5e-5; // a real tube loses more than a perfectly smooth one

/** dB above the tone heard straight from the speaker. */
export function tubeLevel(hz: number, lengthM: number, s: { tempC: number; diameterM: number }): number {
  const c = 331 + 0.6 * s.tempC;
  const k = (2 * Math.PI * hz) / c;
  const radius = s.diameterM / 2;
  const z0 = (AIR * c) / (Math.PI * radius * radius);
  const x = ((WALL_LOSS * Math.sqrt(hz)) / radius) * lengthM;
  const y = k * lengthM;
  // Closed tube: z0 coth(x + iy), plus what the open mouth radiates.
  const [re, im] = div([Math.cosh(x) * Math.cos(y), Math.sinh(x) * Math.sin(y)], [Math.sinh(x) * Math.cos(y), Math.cosh(x) * Math.sin(y)]);
  const total: C = [re * z0 + (z0 * (k * radius) ** 2) / 4, im * z0 + z0 * k * 0.6 * radius];
  const from = (r: number): C => [(Math.sin(k * r) * hz * AIR) / (2 * r), (Math.cos(k * r) * hz * AIR) / (2 * r)];
  const direct = from(SPEAKER_TO_MIC);
  const [u, w] = div(from(SPEAKER_TO_MOUTH), total);
  const tube = mul([-u, -w], from(MOUTH_TO_MIC));
  return 20 * Math.log10(Math.hypot(direct[0] + tube[0], direct[1] + tube[1]) / Math.hypot(...direct));
}
