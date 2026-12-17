// Mistake rules (CONTEXT.md section 8), in order: the first is the main mistake.
// Only MAX_LOST_FRACTION, MAX_RADIUS_VARIATION, RADIUS_ALLOWANCE_PER_COS and
// WIDE_RELEASE_DEG are ever tuned, on labelled clips, together with
// analysis/run_clips.py.
import type { Mistake, MistakeId } from '@airlab/contracts';

export const MAX_LOST_FRACTION = 0.1;
export const MIN_CYCLES = 5;
export const MAX_RADIUS_VARIATION = 0.05;
/**
 * Extra radius spread allowed on wide swings. Real in-plane swings spread more
 * as they get wider (a pivot tap a few pixels off, lens distortion): on 80 IRIS
 * runs up to 9.4% at 50°, while the circling clips sit at 6.3% at 8°. With
 * 0.4, no IRIS run fires and both circling clips still do (decided Dec 17).
 */
export const RADIUS_ALLOWANCE_PER_COS = 0.4;

/** The out_of_plane limit for a swing of this size: 5% near vertical, 5.4% at 8°, 7.4% at 20°, 19% at 50°. */
export function radiusLimit(theta0Deg: number): number {
  return MAX_RADIUS_VARIATION + RADIUS_ALLOWANCE_PER_COS * (1 - Math.cos((theta0Deg * Math.PI) / 180));
}
export const WIDE_RELEASE_DEG = 10;
export const STRONG_RELEASE_DEG = 20;
export const G_RANGE: readonly [number, number] = [9.4, 10.2];

export const RULE_ORDER: readonly MistakeId[] = [
  'bob_lost', 'too_few', 'out_of_plane', 'wide_release', 'length_suspect',
];

export type RuleInput = {
  lostFraction: number;
  cycles: number;
  radiusVariation: number | null;
  releaseDeg: number | null;
  /** Mean swing angle; sets the out_of_plane limit. Release angle when there is no full swing. */
  theta0Deg: number | null;
  gCorrected: number | null;
};

export function findMistakes(r: RuleInput): Mistake[] {
  const out: Mistake[] = [];
  const add = (id: MistakeId, value: number, severity: Mistake['severity'] = 'warn') =>
    out.push({ id, severity, value });

  if (r.lostFraction > MAX_LOST_FRACTION) add('bob_lost', r.lostFraction);
  if (r.cycles < MIN_CYCLES) add('too_few', r.cycles);
  if (r.radiusVariation !== null && r.radiusVariation > radiusLimit(r.theta0Deg ?? r.releaseDeg ?? 0)) {
    add('out_of_plane', r.radiusVariation);
  }
  if (r.releaseDeg !== null && r.releaseDeg > WIDE_RELEASE_DEG) {
    add('wide_release', r.releaseDeg, r.releaseDeg > STRONG_RELEASE_DEG ? 'strong' : 'warn');
  }
  if (out.length === 0 && r.gCorrected !== null &&
      (r.gCorrected < G_RANGE[0] || r.gCorrected > G_RANGE[1])) {
    add('length_suspect', r.gCorrected);
  }
  return out;
}
