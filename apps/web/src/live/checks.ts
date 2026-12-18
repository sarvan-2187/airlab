import { WIDE_RELEASE_DEG } from '@airlab/physics';

// The checks before Start. Each one rests on something measured in the frame
// or by the phone's motion sensor; a check with no reading is left out rather
// than guessed.

export type CheckId = 'light' | 'bob' | 'background' | 'steady' | 'angle';
export type Check = { id: CheckId; ok: boolean };

/** Mean brightness below this, out of 255, is too dark to track reliably. */
export const MIN_LUMA = 55;
/** More stray pixels of the bob's colour than this, away from the bob, is a busy background. */
export const MAX_STRAY_PX = 48;

export type CheckInput = {
  luma: number | null;
  strayPx: number | null;
  bobFound: boolean;
  /** null: no motion sensor, or not used for this source. */
  steady: boolean | null;
  /** null for the spring, which has no release angle. */
  angleDeg: number | null;
};

export function setupChecks(i: CheckInput): Check[] {
  const out: Check[] = [];
  if (i.luma !== null) out.push({ id: 'light', ok: i.luma >= MIN_LUMA });
  out.push({ id: 'bob', ok: i.bobFound });
  if (i.strayPx !== null) out.push({ id: 'background', ok: i.strayPx <= MAX_STRAY_PX });
  if (i.steady !== null) out.push({ id: 'steady', ok: i.steady });
  if (i.angleDeg !== null) out.push({ id: 'angle', ok: i.angleDeg <= WIDE_RELEASE_DEG });
  return out;
}
