// What the student types in Setup.
import { TG_PLACES } from '@airlab/physics/experiments/tangent-galvanometer';
import type { TgCoil, TgPlace } from '@airlab/physics/experiments/tangent-galvanometer';
import { parseReading } from '../../components/exp/readings';

export type CoilText = { turns: string; radiusCm: string; place: TgPlace | '' };
export type CoilBox = 'turns' | 'radiusCm';
export const BLANK: CoilText = { turns: '50', radiusCm: '', place: '' };
export const LIMITS = { turns: { min: 1, max: 1000 }, radiusCm: { min: 2, max: 30 }, amps: { min: 0.001, max: 10 } } as const;
export const PLACES = Object.keys(TG_PLACES) as TgPlace[];

const number = (text: string, box: keyof typeof LIMITS) => {
  const r = parseReading(text, LIMITS[box]);
  return r.ok ? r.value : null;
};

export function readCoil(t: CoilText): { ok: true; coil: TgCoil } | { ok: false; bad: CoilBox[] } {
  const turns = number(t.turns, 'turns');
  const radius = number(t.radiusCm, 'radiusCm');
  const bad: CoilBox[] = [];
  if (turns === null || !Number.isInteger(turns)) bad.push('turns');
  if (radius === null) bad.push('radiusCm');
  return bad.length === 0 ? { ok: true, coil: { turns: turns!, radiusM: radius! / 100 } } : { ok: false, bad };
}
export const readAmps = (text: string) => number(text, 'amps');

const KEY = 'airlab.tg.coil';
export function loadCoil(): CoilText {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return isCoil(x) ? x : BLANK;
  } catch {
    return BLANK;
  }
}
export function saveCoil(t: CoilText): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(t));
  } catch {
    // Storage blocked: the student types it again next time.
  }
}
export function isCoil(x: unknown): x is CoilText {
  if (typeof x !== 'object' || x === null) return false;
  const c = x as Record<string, unknown>;
  return typeof c.turns === 'string' && typeof c.radiusCm === 'string' && (c.place === '' || PLACES.includes(c.place as TgPlace));
}
