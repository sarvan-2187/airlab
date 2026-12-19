import { describe, expect, it } from 'vitest';
import { handPushed } from './handPush';

// String of 200 px: touching is within 12 px, and a touch counts once the bob has moved 18 px.
const L = 200;

describe('handPushed', () => {
  it('stays quiet when the hand lets go and stays behind', () => {
    const marks = [0, 5, 20, 40, 60].map((moved, i) => ({ t: i / 10, dPx: 3 + moved, movedPx: moved }));
    expect(handPushed(marks, L)).toBe(false);
  });

  it('calls a push when the fingers travel with the bob', () => {
    const marks = [0, 10, 25, 40].map((moved, i) => ({ t: i / 10, dPx: 6, movedPx: moved }));
    expect(handPushed(marks, L)).toBe(true);
  });

  it('needs more than one touching frame', () => {
    const marks = [{ t: 0.2, dPx: 5, movedPx: 30 }, { t: 0.3, dPx: Infinity, movedPx: 45 }];
    expect(handPushed(marks, L)).toBe(false);
  });

  it('ignores a hand on the bob while it is still held', () => {
    const marks = [0, 1, 2, 3].map((moved, i) => ({ t: i / 10, dPx: 4, movedPx: moved }));
    expect(handPushed(marks, L)).toBe(false);
  });

  it('says nothing without a string length', () => {
    expect(handPushed([{ t: 0, dPx: 1, movedPx: 99 }, { t: 0.1, dPx: 1, movedPx: 99 }], 0)).toBe(false);
  });
});
