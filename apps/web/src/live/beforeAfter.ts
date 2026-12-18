import type { MistakeId, RunResult } from '@airlab/contracts';

// The headline of the before and after card. Only the mistake rules decide it:
// a g that moved closer to 9.78 m/s² is never called better on its own.

export type Comparison =
  /** The last run had a mistake and this one has none. */
  | { kind: 'fixed'; mistake: MistakeId }
  /** The same main mistake again. */
  | { kind: 'still'; mistake: MistakeId }
  /** A different main mistake now, also after a clean run. */
  | { kind: 'other'; mistake: MistakeId }
  /** Neither run had a mistake. */
  | { kind: 'clean' }
  /** No mistake now, but the last run had no full swing to compare with, so it is not "fixed". */
  | { kind: 'nowClean' };

export function compareRuns(last: RunResult, now: RunResult): Comparison {
  const before = last.mistakes[0]?.id ?? null;
  const after = now.mistakes[0]?.id ?? null;
  if (after) return { kind: after === before ? 'still' : 'other', mistake: after };
  if (!before) return { kind: 'clean' };
  if (last.cycles === 0 || now.cycles === 0) return { kind: 'nowClean' };
  return { kind: 'fixed', mistake: before };
}
