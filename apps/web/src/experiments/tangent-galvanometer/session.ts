// One run of the tangent galvanometer, from the needle's tip in each frame: set zero,
// then for each current a reading one way and one with the current reversed, each taken
// when the needle has settled. Pure: the camera and the demo both feed it.
import type { TgReading } from '@airlab/physics/experiments/tangent-galvanometer';
import { TG_RANGE_DEG } from '@airlab/physics/experiments/tangent-galvanometer';
import { SETTLE, angleFrom, fitPivot, settled } from '../../tracking/needle';
import type { Point } from '../../tracking/tracker';

/** `current` waits for the student to set and type the next current. */
export type Phase = 'zero' | 'current' | 'forward' | 'reverse' | 'end' | 'done';
type Pair = { i: number; forward: Point; reverse: Point };

export type Session = {
  phase: Phase;
  /** Where the student tapped the pivot. */
  tap: Point;
  /** The pivot as the needle's own circle shows it. */
  pivot: Point;
  zero: Point | null;
  i: number | null;
  forward: Point | null;
  pairs: Pair[];
  /** The no-current tip at the end. */
  end: Point | null;
  /** Take the next steady angle even outside 30 to 60 degrees. */
  force: boolean;
  /** The last second or so of tips. */
  seen: Array<{ t: number; tip: Point | null }>;
  frames: number;
  lost: number;
  /** Live angle from zero, null when the tip is not seen. */
  deg: number | null;
  steady: boolean;
};

export type Action = { type: 'zero' } | { type: 'current'; i: number } | { type: 'take' } | { type: 'remove' } | { type: 'end' } | { type: 'finish' };

/** Under this the current is off, or far too small to read. */
const MIN_TURN_DEG = 10; // tune
/** Above this at the end, a current is still flowing. */
const END_MAX_DEG = 15; // tune

export const begin = (tap: Point): Session => ({
  phase: 'zero', tap, pivot: tap, zero: null, i: null, forward: null, pairs: [], end: null, force: false, seen: [], frames: 0, lost: 0, deg: null, steady: false,
});

const bearing = (s: Session, tip: Point) => angleFrom(s.pivot, tip, s.zero ? angleFrom(s.pivot, s.zero, 0) : 0);

/** The mean tip over the last second, once the needle is still. */
function steadyTip(s: Session): Point | null {
  if (!settled(s.seen.map(({ t, tip }) => ({ t, deg: tip && angleFrom(s.pivot, tip, 0) })))) return null;
  const from = s.seen[s.seen.length - 1]!.t - SETTLE.windowS;
  const tips = s.seen.flatMap(({ t, tip }) => (tip && t >= from ? [tip] : []));
  return { x: tips.reduce((a, p) => a + p.x, 0) / tips.length, y: tips.reduce((a, p) => a + p.y, 0) / tips.length };
}

/** A new steady tip is one more point on the needle's circle. */
function refit(s: Session): Session {
  const tips = [s.zero, s.forward, ...s.pairs.flatMap((p) => [p.forward, p.reverse])].filter((p): p is Point => p !== null);
  return { ...s, pivot: fitPivot(tips, s.tap) };
}

export function act(s: Session, a: Action): Session {
  const fresh = { ...s, seen: [], force: false, steady: false };
  switch (a.type) {
    case 'zero': {
      const zero = steadyTip(s);
      return zero ? { ...begin(s.tap), zero, phase: 'current', deg: 0 } : s;
    }
    case 'current':
      return s.zero ? { ...fresh, phase: 'forward', i: a.i, forward: null } : s;
    case 'take':
      return { ...s, force: true };
    case 'remove':
      return refit({ ...fresh, phase: 'current', forward: null, pairs: s.pairs.slice(0, -1) });
    case 'end':
      return { ...fresh, phase: 'end', forward: null };
    case 'finish':
      return { ...fresh, phase: 'done' };
  }
}

/** One frame: the needle's tip, or null if it was not found. */
export function tick(s: Session, t: number, tip: Point | null): Session {
  const counts = s.phase === 'forward' || s.phase === 'reverse' || s.phase === 'end';
  const seen = [...s.seen.filter((x) => x.t > t - SETTLE.windowS - 0.2), { t, tip }];
  const now: Session = { ...s, seen, deg: tip && bearing(s, tip), frames: s.frames + (counts ? 1 : 0), lost: s.lost + (counts && !tip ? 1 : 0) };
  const still = steadyTip(now);
  now.steady = still !== null;
  if (!still) return now;
  const deg = bearing(now, still);
  const next = { seen: [], steady: false, force: false };
  if (s.phase === 'forward') {
    const size = Math.abs(deg);
    if (size < MIN_TURN_DEG || (!s.force && (size < TG_RANGE_DEG.min || size > TG_RANGE_DEG.max))) return now;
    return refit({ ...now, ...next, forward: still, phase: 'reverse' });
  }
  if (s.phase === 'reverse' && s.forward && s.i !== null) {
    const first = bearing(now, s.forward);
    if (Math.abs(deg) < MIN_TURN_DEG || deg * first > 0) return now;
    return refit({ ...now, ...next, pairs: [...s.pairs, { i: s.i, forward: s.forward, reverse: still }], forward: null, phase: 'current' });
  }
  if (s.phase === 'end' && Math.abs(deg) <= END_MAX_DEG) return { ...now, ...next, end: still, phase: 'done' };
  return now;
}

/** The size of the forward reading just taken. */
export const forwardDeg = (s: Session) => (s.forward ? Math.abs(bearing(s, s.forward)) : null);

/** Everything the physics needs, worked out again from the tips with the best pivot. */
export function measured(s: Session): { readings: TgReading[]; zeroDriftDeg: number; lostFraction: number } {
  return {
    readings: s.pairs.map((p) => ({ i: p.i, forwardDeg: bearing(s, p.forward), reverseDeg: bearing(s, p.reverse) })),
    zeroDriftDeg: s.end ? bearing(s, s.end) : 0,
    lostFraction: s.frames === 0 ? 0 : s.lost / s.frames,
  };
}
