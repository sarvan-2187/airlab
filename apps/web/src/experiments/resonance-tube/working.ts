// The words and numbers of a result: the working, the mistake, the reel. Every
// number comes from the physics; every word from packages/content.
import { tubeT as T } from '@airlab/content/experiments/resonance-tube';
import type { TubeKey, TubeLocalKey } from '@airlab/content/experiments/resonance-tube';
import type { Lang } from '@airlab/contracts';
import type { TubeMark, TubeMistake, TubeResult, TubeRun, TubeSetup } from '@airlab/physics/experiments/resonance-tube';
import type { WorkingLine } from '../../components/exp/WorkingSteps';

const minus = (s: string) => s.replace('-', '−');
/** At least `min` decimals, and up to `max` when they are not zeros. */
function trim(x: number, min: number, max: number): string {
  const s = x.toFixed(max).replace(new RegExp(`0{1,${max - min}}$`), '');
  return minus(s);
}
export const cm = (m: number) => trim(m * 100, 1, 2);
const metres = (m: number) => trim(m, 3, 4);
export const whole = (x: number) => minus(x.toFixed(0));
export const plain = (x: number) => String(Number(x.toFixed(1)));
/** With + or −, and neither on something that rounds to zero. */
export function signed(x: number, digits: number): string {
  if (Number(x.toFixed(digits)) === 0) return (0).toFixed(digits);
  return (x > 0 ? '+' : '') + minus(x.toFixed(digits));
}
/** Never claims better than 1 m/s. */
export const errText = (r: TubeResult) => whole(Math.max(1, r.vErr ?? 0));

function figure(m: TubeMistake): string {
  switch (m.id) {
    case 'tone_not_heard':
      return T('fig.rise', 'en', { x: Math.max(0, m.value).toFixed(0) });
    case 'one_resonance':
      return T('fig.one');
    case 'wrong_harmonic':
      return T('fig.times', 'en', { x: m.value.toFixed(1) });
    case 'end_correction_odd':
      return T('fig.end', 'en', { x: minus(m.value.toFixed(2)) });
    case 'v_off':
      return T('fig.percent', 'en', { x: signed(m.value, 1) });
  }
}

export type Point = { title: string; advice: string; figure: string; severity: 'warn' | 'strong' };

export function mistakePoint(m: TubeMistake, lang: Lang): Point {
  const key = m.skipped === 'first' ? 'wrong_harmonic.first' : m.id;
  return { title: T(`${key}.title` as TubeLocalKey, lang), advice: T(`${key}.advice` as TubeLocalKey, lang), figure: figure(m), severity: m.severity };
}
/** The main mistake, or null after a clean run. */
export const mainPoint = (r: TubeResult, lang: Lang): Point | null => (r.mistakes[0] ? mistakePoint(r.mistakes[0], lang) : null);

export function headline(r: TubeResult): string {
  if (r.v === null) return T('res.none');
  return `v ${r.rough ? '≈' : '='} ${whole(r.v)} m/s`;
}

const meanLine = (symbol: string, marks: TubeMark[], mean: number) =>
  marks.length > 1 ? `${symbol} = (${marks.map((m) => cm(m.lengthM)).join(' + ')}) ÷ ${marks.length} = ${cm(mean)} cm` : `${symbol} = ${cm(mean)} cm`;

/** The working in the lab manual's order. */
export function working(r: TubeResult, run: TubeRun, s: TubeSetup, lang: Lang): WorkingLine[] {
  const t = plain(s.tempC);
  const f = plain(s.hz);
  const line = (key: TubeLocalKey, text: string, values = {}): WorkingLine => ({ label: T(key, lang, values), line: text });
  const out: WorkingLine[] = [];
  if (r.l1 !== null) out.push(line('w.first', meanLine('ℓ₁', run.first, r.l1)));
  if (r.l2 !== null) out.push(line('w.second', meanLine('ℓ₂', run.second, r.l2)));
  if (r.v === null || r.l1 === null || r.diffPercent === null) return out;
  if (r.l2 === null) {
    out.push(line('w.speed', `v = 4 f (ℓ₁ + 0.3 d) = 4 × ${f} × (${metres(r.l1)} + ${metres(r.expectedEndM)})`));
    out.push(line('w.result', headline(r)));
  } else {
    out.push(line('w.speed', `v = 2 f (ℓ₂ − ℓ₁) = 2 × ${f} × (${metres(r.l2)} − ${metres(r.l1)})`));
    out.push(line('w.result', `v = ${whole(r.v)} ± ${errText(r)} m/s`));
  }
  out.push(line('w.expected', `331 + 0.6 × ${t} = ${whole(r.expectedV)} m/s. ${T('w.diff', lang)}\u00a0${signed(r.diffPercent, 1)}%`, { t }));
  if (r.endM !== null) out.push(line('w.end', `e = (ℓ₂ − 3 ℓ₁) ÷ 2 = ${minus((r.endM * 100).toFixed(2))} cm, ${T('w.endExpected', lang, { e: cm(r.expectedEndM) })}`));
  return out;
}

export function recordResult(r: TubeResult, s: TubeSetup, lang: Lang): string {
  if (r.v === null) return T('resultNone', lang);
  const values = { t: plain(s.tempC), v: whole(r.v), u: errText(r) };
  if (r.rough) return T('resultRough', lang, values);
  const main = mainPoint(r, lang);
  return main ? T('resultMistake', lang, { ...values, mistake: main.title }) : T('resultGood', lang, values);
}

const CLOSE_PERCENT = 5; // the same limit as v_off

/** The professor's five scenes and the seated last one. Null when there is no speed, or the two points are not the first and second. */
export function reel(r: TubeResult, s: TubeSetup, lang: Lang): { steps: WorkingLine[]; narration: string[]; poses: number[]; meaning: string } | null {
  if (r.v === null || r.l1 === null || r.diffPercent === null || r.mistakes.some((m) => m.id === 'wrong_harmonic')) return null;
  const scene = (key: TubeKey, line: string): WorkingLine => ({ label: T(key), line });
  const f = plain(s.hz);
  const poses = [1, 3, 4, 5, 7];
  const meaning = T('reel.meaning', lang);
  const result = scene('play.5', T('play.5line', 'en', { v: whole(r.v), v0: whole(r.expectedV) }));
  if (r.l2 === null) {
    const quarter = r.l1 + r.expectedEndM;
    return {
      poses,
      meaning,
      steps: [
        scene('play.1one', `ℓ₁ = ${cm(r.l1)} cm`),
        scene('play.2', T('play.2oneLine', 'en', { q: cm(quarter) })),
        scene('play.3one', T('play.3oneLine', 'en', { q: cm(quarter), w: cm(quarter * 4) })),
        scene('play.4', `v = ${f} × ${metres(quarter * 4)}`),
        result,
      ],
      narration: (['reel.1one', 'reel.2one', 'reel.3one', 'reel.4one', 'reel.5one'] as const).map((k) => T(k, lang)),
    };
  }
  const gap = r.l2 - r.l1;
  const close = Math.abs(r.diffPercent) <= CLOSE_PERCENT;
  return {
    poses,
    meaning,
    steps: [
      scene('play.1', `ℓ₁ = ${cm(r.l1)} cm\nℓ₂ = ${cm(r.l2)} cm`),
      scene('play.2', T('play.2line')),
      scene('play.3', T('play.3line', 'en', { d: cm(gap) })),
      scene('play.4', `v = 2 f (ℓ₂ − ℓ₁)\n= 2 × ${f} × ${metres(gap)}`),
      result,
    ],
    narration: [T('reel.1', lang), T('reel.2', lang), T('reel.3', lang), T('reel.4', lang), T(close ? 'reel.5' : 'reel.5far', lang, { t: plain(s.tempC), v0: whole(r.expectedV) })],
  };
}
