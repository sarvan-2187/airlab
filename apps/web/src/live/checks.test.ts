import { describe, expect, it } from 'vitest';
import { MAX_STRAY_PX, MIN_LUMA, setupChecks } from './checks';
import { sceneCheck } from '../tracking/tracker';

const good = { luma: 120, strayPx: 0, bobFound: true, steady: true, angleDeg: 6 };

describe('setupChecks', () => {
  it('passes a good setup', () => expect(setupChecks(good).every((c) => c.ok)).toBe(true));
  it('flags each problem on its own', () => {
    const bad = (k: Partial<typeof good>) => setupChecks({ ...good, ...k }).filter((c) => !c.ok).map((c) => c.id);
    expect(bad({ luma: MIN_LUMA - 1 })).toEqual(['light']);
    expect(bad({ bobFound: false })).toEqual(['bob']);
    expect(bad({ strayPx: MAX_STRAY_PX + 1 })).toEqual(['background']);
    expect(bad({ steady: false })).toEqual(['steady']);
    expect(bad({ angleDeg: 25 })).toEqual(['angle']);
  });
  it('leaves out a check with no reading', () => {
    const ids = setupChecks({ ...good, steady: null, angleDeg: null }).map((c) => c.id);
    expect(ids).toEqual(['light', 'bob', 'background']);
  });
});

/** A plain grey frame with orange squares where asked. */
function frame(w: number, h: number, grey: number, squares: Array<[number, number, number]>) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set([grey, grey, grey, 255], i * 4);
  for (const [cx, cy, s] of squares)
    for (let y = cy - s; y <= cy + s; y++) for (let x = cx - s; x <= cx + s; x++) data.set([255, 120, 20, 255], (y * w + x) * 4);
  return { data, width: w, height: h };
}
const orange = { h: 25, s: 0.92, v: 1 };

describe('sceneCheck', () => {
  it('reads a dark frame as dark', () => expect(sceneCheck(frame(320, 240, 20, []), null, null).luma).toBeLessThan(MIN_LUMA));
  it('does not count the bob itself as background', () => {
    const f = frame(320, 240, 140, [[160, 120, 6]]);
    expect(sceneCheck(f, orange, { x: 160, y: 120 }).strayPx).toBe(0);
  });
  it('counts a second orange patch away from the bob', () => {
    const f = frame(320, 240, 140, [[160, 120, 6], [40, 40, 8]]);
    expect(sceneCheck(f, orange, { x: 160, y: 120 }).strayPx).toBeGreaterThan(MAX_STRAY_PX);
  });
});
