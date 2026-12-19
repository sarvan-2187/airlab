// Turns the physics result into the lines a student reads. No sums here: every
// number comes from analyseSonometer.
import type { Lang } from '@airlab/contracts';
import { sonometerT as T } from '@airlab/content/experiments/sonometer';
import type { SonometerLocalKey } from '@airlab/content/experiments/sonometer';
import { LOCAL_G } from '@airlab/physics';
import type { SonometerMistake, SonometerResult } from '@airlab/physics/experiments/sonometer';
import type { WorkingLine } from '../../components/exp/WorkingSteps';
import { typed } from './wire';

export type Wire = { massKg: number; massPerM: number };

/** n l scatters this much before we stop saying it stayed the same. */
const SAME = 0.03;

const minus = (s: string) => s.replace('-', '−');
export const fixed = (x: number, digits = 1) => minus(x.toFixed(digits));
/** With + or −, and neither on something that rounds to zero. */
export function signed(x: number, digits: number): string {
  if (Number(x.toFixed(digits)) === 0) return (0).toFixed(digits);
  return (x > 0 ? '+' : '') + fixed(x, digits);
}
/** 25, or 25.5 when the student typed it so. */
export const cm = (lengthM: number) => String(Number((lengthM * 100).toFixed(1)));
const metres = (lengthM: number) => lengthM.toFixed(Math.abs(lengthM * 100 - Math.round(lengthM * 100)) < 0.01 ? 2 : 3);

export const readingNo = (m: SonometerMistake) => ({ r: (m.reading ?? 0) + 1 });
export const mistakeTitle = (m: SonometerMistake, lang: Lang) => T(`${m.id}.title`, lang, readingNo(m));
export const mistakeAdvice = (m: SonometerMistake, lang: Lang) => T(`${m.id}.advice`, lang);

/** The number behind a mistake, in words. */
export function figure(m: SonometerMistake): string {
  switch (m.id) {
    case 'pitch_unclear':
      // Under 2 it counts clear plucks; a spread always shows over 2%.
      return m.value < 2 ? T('fig.clear', 'en', { x: m.value }) : T('fig.spread', 'en', { x: fixed(m.value) });
    case 'too_few_lengths':
      return T('fig.lengths', 'en', { x: m.value });
    case 'octave_jump':
      return T('fig.times', 'en', { x: fixed(m.value) });
    case 'outlier_length':
      return T('fig.percent', 'en', { x: signed(m.value, 0) });
    case 'narrow_range':
      return T('fig.range', 'en', { x: fixed(m.value) });
    case 'tension_drift':
      return T('fig.percent', 'en', { x: signed(m.value, 1) });
  }
}

/** What to look at first: the main mistake, or a line that misses zero, or nothing after a clean run. */
export function mainPoint(r: SonometerResult, lang: Lang): { title: string; advice: string; severity: 'warn' | 'strong'; figure?: string } | null {
  const main = r.mistakes[0];
  if (main) return { title: mistakeTitle(main, lang), advice: mistakeAdvice(main, lang), severity: main.severity, figure: figure(main) };
  return r.missesOrigin ? { title: T('origin.title', lang), advice: T('origin.advice', lang), severity: 'warn' } : null;
}

export const headline = (r: SonometerResult) => (r.nl === null ? T('res.none') : `n × ℓ = ${fixed(r.nl)} Hz m`);

/** The working in the lab manual's order. */
export function working(r: SonometerResult, wire: Wire | undefined, lang: Lang): WorkingLine[] {
  const line = (key: SonometerLocalKey, text: string): WorkingLine => ({ label: T(key, lang), line: text });
  const out = [line('w.formula', T('w.formulaLine', lang))];
  const theory = wire && r.tensionN !== null && r.theoryNl !== null;
  if (theory) out.push(line('w.tension', `T = M g = ${typed(wire.massKg)} × ${LOCAL_G} = ${typed(r.tensionN!)} N`));
  const used = r.rows.filter((x) => !x.mark);
  if (used.length) out.push(line('w.each', `${used.map((x) => fixed(x.nl)).join(', ')} Hz\u00a0m`));
  if (r.nl !== null && r.nlSd !== null) out.push(line('w.mean', `n × ℓ = ${fixed(r.nl)} ± ${fixed(r.nlSd)} Hz m`));
  if (theory) out.push(line('w.theory', `½ √(${typed(r.tensionN!)} ÷ ${typed(wire.massPerM)}) = ${fixed(r.theoryNl!)} Hz m`));
  if (r.diffPercent !== null) out.push(line('w.diff', `${signed(r.diffPercent, 1)}%`));
  return out;
}

export function recordResult(r: SonometerResult, lang: Lang): string {
  if (r.nl === null || r.nlSd === null) return T('resultNone', lang);
  const nums = { nl: fixed(r.nl), sd: fixed(r.nlSd) };
  const main = mainPoint(r, lang);
  if (!main) return T('resultGood', lang, nums);
  return T('resultMean', lang, { ...nums, used: r.used, count: r.rows.length, mistake: main.title });
}

/** The professor's five scenes and the seated last one. Only for a run with a mean. */
export function reel(r: SonometerResult, lang: Lang): { steps: WorkingLine[]; narration: string[]; poses: number[]; meaning: string } {
  const used = r.rows.filter((x) => !x.mark);
  const byLength = [...used].sort((a, b) => a.lengthM - b.lengthM);
  const shortest = byLength[0];
  const longest = byLength[byLength.length - 1];
  const same = r.nl !== null && r.nlSd !== null && r.nlSd / r.nl <= SAME;
  // The first reading and the shortest wire: the clearest pair to compare.
  const pair = [...new Set([used[0], shortest === used[0] ? longest : shortest])].filter((x) => x !== undefined);
  const nl = r.nl === null ? '' : fixed(r.nl);
  return {
    poses: [1, 3, 2, 5, 7],
    steps: [
      { label: T('step.1'), line: T('step.1line', 'en', { count: r.lengths, from: cm(Math.min(...r.rows.map((x) => x.lengthM))), to: cm(Math.max(...r.rows.map((x) => x.lengthM))) }) },
      { label: T('step.2'), line: pair.map((x) => `${fixed(x.nHz)} × ${metres(x.lengthM)} = ${fixed(x.nl)}`).join('\n') },
      { label: T(same ? 'step.3' : 'step.3far'), line: `${nl} ± ${fixed(r.nlSd ?? 0)} Hz m` },
      { label: T('step.4'), line: T('step.4line') },
      { label: T('step.5'), line: T('step.5line') },
    ],
    narration: [T('reel.1', lang, { count: r.lengths }), T('reel.2', lang), T(same ? 'reel.3' : 'reel.3far', lang, { nl }), T('reel.4', lang), T('reel.5', lang)],
    meaning: T('reel.meaning', lang),
  };
}
