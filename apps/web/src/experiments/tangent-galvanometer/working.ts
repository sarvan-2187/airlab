// Turns the physics result into the lines a student reads. No physics here: every
// number comes from analyseTangent.
import type { Lang } from '@airlab/contracts';
import { tangentGalvanometerT as T } from '@airlab/content/experiments/tangent-galvanometer';
import { TG_INDIA_T } from '@airlab/physics/experiments/tangent-galvanometer';
import type { TgCoil, TgMistake, TgPlace, TgResult } from '@airlab/physics/experiments/tangent-galvanometer';
import type { WorkingLine } from '../../components/exp/WorkingSteps';

const minus = (s: string) => s.replace('-', '−');
export const fixed = (x: number, digits: number) => minus(x.toFixed(digits));
const signed = (x: number, digits: number) => (Number(x.toFixed(digits)) === 0 ? (0).toFixed(digits) : (x > 0 ? '+' : '') + fixed(x, digits));
/** Currents and K: three figures. */
export const amps = (x: number) => (x >= 10 ? x.toFixed(1) : x >= 1 ? x.toFixed(2) : x >= 0.1 ? x.toFixed(3) : x.toPrecision(3));
/** A current as typed: to the milliampere, finer only when it is very small. */
const reading = (i: number) => (i < 0.01 ? i.toPrecision(2) : i.toFixed(3));
/** ' ± 0.3', or nothing when it rounds to zero. */
export const plusMinus = (err: number | null, digits: number) => (err === null || Number(err.toFixed(digits)) === 0 ? '' : `± ${err.toFixed(digits)}`);
export const micro = (t: number) => (t * 1e6).toFixed(1);
const cm = (coil: TgCoil) => String(Number((coil.radiusM * 100).toPrecision(6)));
const metres = (coil: TgCoil) => String(Number(coil.radiusM.toPrecision(6)));
/** Keeps a number and its unit on one line. */
const whole = (s: string) => s.replace(/ (×) (10)| (A|μT|T|cm|m)(?= |$|,|\.|\))/g, (x) => x.replace(/ /g, '\u00a0'));

export const HEAD = ['#', 'I (A)', 'θ₁ (°)', 'θ₂ (°)', 'θ (°)', 'tan θ', 'K (A)'];
export const cells = (r: TgResult): string[][] =>
  r.rows.map((x, k) => [String(k + 1), reading(x.i), x.forwardDeg.toFixed(1), x.reverseDeg.toFixed(1), x.meanDeg.toFixed(1), x.k === null ? '–' : x.tan.toFixed(3), x.k === null ? '–' : amps(x.k)]);

export function figure(m: TgMistake): string {
  switch (m.id) {
    case 'needle_lost':
      return T('fig.percent', 'en', { x: m.value.toFixed(0) });
    case 'not_in_meridian':
      return T('fig.apart', 'en', { x: m.value.toFixed(1) });
    case 'angle_out_of_range':
    case 'zero_drift':
      return T('fig.deg', 'en', { x: m.value.toFixed(1) });
    case 'too_few':
      return T('fig.count', 'en', { x: m.value });
    case 'bh_suspect':
      return T('fig.field', 'en', { x: m.value.toFixed(1) });
  }
}

export type Point = { title: string; advice: string; severity: 'warn' | 'strong'; figure: string };
/** Every mistake, the main one first. */
export const points = (r: TgResult, lang: Lang): Point[] =>
  r.mistakes.map((m) => ({ title: T(`${m.id}.title`, lang, { r: (m.reading ?? 0) + 1 }), advice: T(`${m.id}.advice`, lang), severity: m.severity, figure: figure(m) }));

export const headline = (r: TgResult) => (r.bhT === null ? T('res.none') : `Bₕ = ${micro(r.bhT)} μT`);

/** The working in the lab manual's order. */
export function working(r: TgResult, coil: TgCoil, place: TgPlace | '', lang: Lang): WorkingLine[] {
  if (r.k === null || r.bhT === null) return [];
  const first = r.rows.find((x) => x.k !== null)!;
  const out: WorkingLine[] = [
    { label: T('w.given', lang), line: T('given', lang, { n: coil.turns, r: cm(coil) }) },
    { label: T('w.mean', lang), line: `θ = (θ₁ + θ₂) ÷ 2 = (${first.forwardDeg.toFixed(1)}° + ${first.reverseDeg.toFixed(1)}°) ÷ 2 = ${first.meanDeg.toFixed(1)}°` },
    { label: T('w.each', lang), line: r.rows.map((x) => (x.k === null ? `${reading(x.i)} A: –` : `${reading(x.i)} ÷ ${x.tan.toFixed(3)} = ${amps(x.k)} A`)).join('; ') },
    { label: T('w.k', lang), line: `K = ${[amps(r.k), plusMinus(r.kErr, amps(r.k).split('.')[1]?.length ?? 0)].filter(Boolean).join(' ')} A` },
    { label: T('w.sub', lang), line: `Bₕ = μ₀ n K ÷ 2r = (4π × 10⁻⁷ × ${coil.turns} × ${amps(r.k)}) ÷ (2 × ${metres(coil)})` },
    { label: T('w.result', lang), line: `Bₕ = ${micro(r.bhT)} × 10⁻⁶ T = ${micro(r.bhT)} μT` },
  ];
  if (place && r.expectedT !== null && r.diffPercent !== null) {
    out.push({ label: T('w.place', lang, { place: T(`place.${place}`) }), line: T('w.placeLine', lang, { bh: micro(r.expectedT), diff: signed(r.diffPercent, 1) }) });
  }
  return out.map((w) => ({ ...w, line: whole(w.line) }));
}
export const difference = (r: TgResult) => (r.diffPercent === null ? null : `${signed(r.diffPercent, 1)}%`);

export function recordResult(r: TgResult, lang: Lang): string {
  if (r.k === null || r.bhT === null) return T('resultNone', lang);
  const nums = { k: amps(r.k), bh: micro(r.bhT) };
  const main = points(r, lang)[0];
  return main ? T('resultMistake', lang, { ...nums, mistake: main.title }) : T('resultGood', lang, nums);
}

/** The professor's six scenes and the seated last one. */
export function reel(r: TgResult, coil: TgCoil, lang: Lang): { steps: WorkingLine[]; narration: string[]; poses: number[]; meaning: string } | null {
  if (r.k === null || r.bhT === null) return null;
  const x = r.rows.find((row) => row.k !== null)!;
  const usual = r.bhT >= TG_INDIA_T.min && r.bhT <= TG_INDIA_T.max;
  const nums = { deg: x.meanDeg.toFixed(0), k: amps(r.k), bh: micro(r.bhT) };
  return {
    poses: [1, 6, 3, 5, 5, 7],
    steps: [
      { label: T('step.1'), line: `I = ${reading(x.i)} A, θ = ${x.meanDeg.toFixed(1)}°` },
      { label: T('step.2'), line: `θ = (${x.forwardDeg.toFixed(1)}° + ${x.reverseDeg.toFixed(1)}°) ÷ 2` },
      { label: T('step.3'), line: 'tan θ = B ÷ Bₕ' },
      { label: T('step.4'), line: `K = I ÷ tan θ\nK = ${nums.k} A` },
      { label: T('step.5'), line: `Bₕ = μ₀ n K ÷ 2r\nn = ${coil.turns}, r = ${metres(coil)} m` },
      { label: T('step.6'), line: `Bₕ = ${nums.bh} μT` },
    ],
    narration: [T('reel.1', lang, nums), T('reel.2', lang), T('reel.3', lang), T('reel.4', lang, nums), T('reel.5', lang), T(usual ? 'reel.6' : 'reel.6far', lang, nums)],
    meaning: T('reel.meaning', lang),
  };
}
