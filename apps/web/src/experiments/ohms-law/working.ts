// Turns the physics result into the lines a student reads. No physics here:
// every number comes from analyseOhms.
import type { Lang } from '@airlab/contracts';
import { ohmsLawT as T } from '@airlab/content/experiments/ohms-law';
import type { OhmsLawLocalKey } from '@airlab/content/experiments/ohms-law';
import { BOOK_RHO, OHMS_MIN_READINGS } from '@airlab/physics/experiments/ohms-law';
import type { Material, OhmsMistake, OhmsResult, OhmsWire } from '@airlab/physics/experiments/ohms-law';
import type { WorkingLine } from '../../components/exp/WorkingSteps';
import type { Unit } from './table';

const UP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const minus = (s: string) => s.replace('-', '−');
export const fixed = (x: number, digits = 2) => minus(x.toFixed(digits));
/** With + or −, and neither on something that rounds to zero. */
export function signed(x: number, digits: number): string {
  if (Number(x.toFixed(digits)) === 0) return (0).toFixed(digits);
  return (x > 0 ? '+' : '') + fixed(x, digits);
}

const decimals = (x: number) => (String(Number(x.toPrecision(6))).split('.')[1] ?? '').length;

/** x as value × power, rounded where its uncertainty begins. */
export function sci(x: number, err?: number): { value: string; error?: string; power: string } {
  const split = (p: number) => {
    const e = err === undefined ? undefined : err / 10 ** p;
    const digits = e === undefined || e <= 0 ? Math.max(1, Math.min(2, decimals(x / 10 ** p))) : Math.max(1, Math.min(3, Math.ceil(-Math.log10(e * 1.06))));
    return { value: (x / 10 ** p).toFixed(digits), error: e?.toFixed(digits) };
  };
  let p = Math.floor(Math.log10(x));
  // 9.97 rounds to 10.0: go up a power instead.
  if (Number(split(p).value) >= 10) p++;
  return { ...split(p), power: `10${[...String(p)].map((c) => UP[c]).join('')}` };
}
const short = (x: number) => {
  const s = sci(x);
  return `${s.value} × ${s.power}`;
};
/** ρ as the screens show it. */
export const rhoText = (r: OhmsResult) => (r.rho === null ? '–' : `${sci(r.rho, r.rhoErr ?? undefined).value} × ${sci(r.rho, r.rhoErr ?? undefined).power}`);

/** Every number with the same decimals, as many as the finest one needs. */
export function column(values: number[], least = 1): string[] {
  const digits = Math.max(least, Math.min(4, ...[Math.max(0, ...values.map(decimals))]));
  return values.map((v) => fixed(v, digits));
}
/** A current in the unit of the student's ammeter. */
export const inUnit = (i: number, unit: Unit) => (unit === 'mA' ? i * 1000 : i);

/** "Not sure" answers the question in Setup. Anywhere else it is just a wire. */
export const wireName = (m: Material) => (m === 'unknown' ? T('wires.wire') : T(`pick.${m}`));

export function size(w: Pick<OhmsWire, 'lengthM' | 'diameterM'>): { l: string; d: string } {
  const mm = w.diameterM * 1000;
  return { l: String(Number((w.lengthM * 100).toPrecision(6))), d: mm.toFixed(Math.max(2, Math.min(3, decimals(mm)))) };
}

/** Header and cells of the manual's table. A star marks a reading left out of the line. */
export const head = (unit: Unit) => ['#', 'V (V)', `I (${unit})`, 'V ÷ I (Ω)'];
export function cells(r: OhmsResult, unit: Unit): string[][] {
  const v = column(r.rows.map((x) => x.v));
  const i = column(r.rows.map((x) => inUnit(x.i, unit)), unit === 'mA' ? 0 : 1);
  return r.rows.map((x, k) => [`${k + 1}${x.odd ? '*' : ''}`, v[k]!, i[k]!, x.i === 0 ? '–' : fixed(x.ratio)]);
}

const isAlloy = (m: Material) => m === 'nichrome' || m === 'constantan' || m === 'manganin';

/** The number behind a mistake, in words. */
export function figure(m: OhmsMistake): string {
  switch (m.id) {
    case 'too_few':
      return T('fig.readings', 'en', { x: m.value });
    case 'narrow_range':
      return T('fig.range', 'en', { x: fixed(m.value, 1) });
    case 'outlier':
      return T('fig.offV', 'en', { x: signed(m.value, 2) });
    case 'not_through_origin':
      return T('fig.by', 'en', { x: fixed(m.value) });
    case 'heating':
      return T('fig.rise', 'en', { x: fixed(m.value, 0) });
    case 'rho_suspect':
      return T('fig.percent', 'en', { x: signed(m.value, 0) });
  }
}

type Point = { title: string; advice: string; severity: 'warn' | 'strong'; figure?: string };

/** Everything to look at, the main thing first: the mistakes, then no line at all, or points too scattered to be one. Empty after a clean run. */
export function points(r: OhmsResult, wire: OhmsWire, lang: Lang): Point[] {
  const out = r.mistakes.map((m): Point => {
    const advice = m.id === 'heating' && isAlloy(wire.material) ? 'heating.adviceAlloy' : (`${m.id}.advice` as const);
    return { title: T(`${m.id}.title`, lang, { r: (m.reading ?? 0) + 1 }), advice: T(advice, lang), severity: m.severity, figure: figure(m) };
  });
  if (r.ohms === null && out.length === 0) out.push({ title: T('noline.title', lang), advice: T('noline.advice', lang), severity: 'strong' });
  if (r.scattered) out.push({ title: T('scattered.title', lang), advice: T('scattered.advice', lang), severity: 'strong' });
  return out;
}
export const mainPoint = (r: OhmsResult, wire: OhmsWire, lang: Lang): Point | null => points(r, wire, lang)[0] ?? null;

export const headline = (r: OhmsResult) => (r.rho === null ? T('res.none') : `ρ = ${rhoText(r)} Ω m`);

/** Two decimals, or three figures below 1 Ω, so the printed sum still works out. */
export const ohmsText = (x: number) => (x > 0 && x < 1 ? x.toPrecision(3) : fixed(x));

const pm = (r: OhmsResult) => {
  const s = sci(r.rho!, r.rhoErr ?? undefined);
  return `${s.error === undefined ? s.value : `(${s.value} ± ${s.error})`} × ${s.power} Ω m`;
};
const area = (r: OhmsResult) => {
  const p = Math.floor(Math.log10(r.areaM2));
  return `${(r.areaM2 / 10 ** p).toFixed(2)} × 10${[...String(p)].map((c) => UP[c]).join('')}`;
};

/** Keeps a number, its power of ten and its unit on one line. */
const whole = (s: string) => s.replace(/ (×) (10)| (Ω|m²|m)(?= |$|\.)/g, (x) => x.replace(/ /g, '\u00a0'));

/** The working in the lab manual's order. */
export function working(r: OhmsResult, wire: OhmsWire, lang: Lang): WorkingLine[] {
  if (r.ohms === null) return [];
  const line = (key: OhmsLawLocalKey, text: string): WorkingLine => ({ label: T(key, lang), line: whole(text) });
  const out = [
    line('w.slope', T('w.slopeLine', lang, { ohms: ohmsText(r.ohms) })),
    line('w.area', `A = π d² ÷ 4 = π × (${size(wire).d} × 10⁻³)² ÷ 4 = ${area(r)} m²`),
    line('w.rho', `ρ = R A ÷ ℓ = ${ohmsText(r.ohms)} × ${area(r)} ÷ ${wire.lengthM.toFixed(3)}`),
    line('w.result', `ρ = ${pm(r)}`),
  ];
  if (wire.material !== 'unknown' && r.diffPercent !== null) {
    out.push({
      label: T('w.book', lang, { material: T(`mat.${wire.material}`, lang) }),
      line: T('w.bookLine', lang, { book: short(BOOK_RHO[wire.material]), diff: signed(r.diffPercent, 1) }),
    });
  }
  return out;
}

export function recordResult(r: OhmsResult, wire: OhmsWire, lang: Lang): string {
  const [main, ...others] = points(r, wire, lang);
  const enough = r.rows.length >= OHMS_MIN_READINGS;
  if (r.rho === null || r.ohmsPerM === null) return enough && main ? `${main.title}${lang === 'hi' ? '।' : '.'}` : T('resultNone', lang);
  const s = sci(r.rho, r.rhoErr ?? undefined);
  const nums = { perM: ohmsText(r.ohmsPerM), rho: s.value, pow: s.power };
  if (!main && s.error !== undefined) return T('resultGood', lang, { ...nums, err: s.error });
  const first = T('resultMistake', lang, { ...nums, used: r.used, count: r.rows.length, mistake: main?.title ?? '' });
  return others.length === 0 ? first : `${first} ${T('resultOthers', lang, { mistakes: others.map((p) => p.title).join(', ') })}`;
}

/** How near the book value the professor calls close. */
const CLOSE_PERCENT = 10;

/** The professor's six scenes and the seated last one. Only for a run with a line. */
export function reel(r: OhmsResult, wire: OhmsWire, lang: Lang): { steps: WorkingLine[]; narration: string[]; poses: number[]; meaning: string } {
  const ohms = ohmsText(r.ohms ?? 0);
  const i = column(r.rows.map((x) => x.i));
  const order = r.rows.map((_, k) => k).sort((a, b) => r.rows[a]!.i - r.rows[b]!.i);
  const far = r.mistakes.some((m) => m.id === 'rho_suspect');
  const misses = r.mistakes.some((m) => m.id === 'not_through_origin');
  // Between the two, neither praise nor blame.
  const close = r.diffPercent !== null && Math.abs(r.diffPercent) <= CLOSE_PERCENT;
  return {
    poses: [1, 5, 3, 4, 5, 7],
    steps: [
      { label: T('step.1'), line: T('step.1line', 'en', { count: r.rows.length, from: i[order[0]!]!, to: i[order[order.length - 1]!]! }) },
      { label: T('step.2'), line: misses ? T('step.2missed', 'en', { c: fixed(r.offsetV ?? 0) }) : T('step.2line') },
      { label: T('step.3'), line: `R = ${ohms} Ω` },
      { label: T('step.4'), line: `A = π d² ÷ 4\n= ${area(r)} m²` },
      { label: T('step.5'), line: `ρ = R A ÷ ℓ\n= ${ohms} × ${area(r)} ÷ ${wire.lengthM.toFixed(3)}` },
      { label: T('step.6'), line: `ρ = ${rhoText(r)} Ω m` },
    ],
    narration: [
      T('reel.1', lang, { count: r.rows.length }),
      T('reel.2', lang),
      T('reel.3', lang, { ohms }),
      T('reel.4', lang),
      T('reel.5', lang),
      T(far ? 'reel.6far' : close ? 'reel.6' : 'reel.6alone', lang),
    ],
    meaning: T('reel.meaning', lang),
  };
}

/** Enough for a line and one point to check it. */
export const MIN_TO_SEE = 3;

export const countTitle = (n: number) => (n === 0 ? T('top.first') : n === 1 ? T('top.one') : T('top.many', 'en', { n }));

/** What to do next, from how many readings there are. */
export function coach(n: number): string {
  if (n === 0) return T('say.first');
  if (n === 2) return T('say.two');
  if (n < OHMS_MIN_READINGS) return T('say.more', 'en', { n: OHMS_MIN_READINGS - n });
  return T(n === OHMS_MIN_READINGS ? 'say.enough' : 'say.good');
}
