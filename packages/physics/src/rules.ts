// Mistake rules (CONTEXT.md section 8), in order: the first is the main mistake.
// Only MAX_LOST_FRACTION, MAX_RADIUS_VARIATION and WIDE_RELEASE_DEG are ever
// tuned, on labelled clips, together with analysis/run_clips.py.
import type { Mistake, MistakeId } from '@airlab/contracts';

export const MAX_LOST_FRACTION = 0.1;
export const MIN_CYCLES = 5;
export const MAX_RADIUS_VARIATION = 0.05;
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
  gCorrected: number | null;
};

export function findMistakes(r: RuleInput): Mistake[] {
  const out: Mistake[] = [];
  const add = (id: MistakeId, value: number, severity: Mistake['severity'] = 'warn') =>
    out.push({ id, severity, value });

  if (r.lostFraction > MAX_LOST_FRACTION) add('bob_lost', r.lostFraction);
  if (r.cycles < MIN_CYCLES) add('too_few', r.cycles);
  if (r.radiusVariation !== null && r.radiusVariation > MAX_RADIUS_VARIATION) {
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
