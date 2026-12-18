import { describe, expect, it } from 'vitest';
import { curveLayout } from './curve';

const BOX = { w: 640, h: 112, windowS: 8, spring: false };
const at = (t: number, v: number) => ({ t, v });

describe('curveLayout', () => {
  it('draws nothing with fewer than two found points', () => {
    expect(curveLayout([], BOX).segments).toEqual([]);
    expect(curveLayout([at(0, 5), at(0.1, Number.NaN)], BOX).segments).toEqual([]);
  });

  it('puts the newest point at the right edge and a point one window old at the left', () => {
    const { segments } = curveLayout([at(2, 0), at(10, 0)], BOX);
    expect(segments[0]![0]!.x).toBeCloseTo(0);
    expect(segments[0]![1]!.x).toBeCloseTo(640);
  });

  it('puts zero degrees on the middle line, positive above and negative below', () => {
    const { segments, zeroY } = curveLayout([at(0, 0), at(1, 15), at(2, -15)], BOX);
    const [zero, up, down] = segments[0]!;
    expect(zero!.y).toBeCloseTo(56);
    expect(zeroY).toBeCloseTo(56);
    expect(up!.y).toBeLessThan(56);
    expect(down!.y).toBeGreaterThan(56);
    expect(up!.y + down!.y).toBeCloseTo(112);
  });

  it('keeps small swings readable: the scale never shrinks below 15 degrees', () => {
    const small = curveLayout([at(0, 2), at(1, -2)], BOX);
    const wide = curveLayout([at(0, 2), at(1, -2), at(2, 40)], BOX);
    expect(small.y(15)).toBeCloseTo(6);
    expect(wide.y(40)).toBeCloseTo(6);
    expect(wide.y(2)).toBeGreaterThan(small.y(2));
  });

  it('leaves a gap where the bob was lost', () => {
    const { segments } = curveLayout([at(0, 1), at(0.1, 2), at(0.2, Number.NaN), at(0.3, 3), at(0.4, 4)], BOX);
    expect(segments.map((s) => s.length)).toEqual([2, 2]);
  });

  it('drops a lone found frame between two gaps, since one point draws no line', () => {
    const { segments } = curveLayout([at(0, 1), at(0.1, 2), at(0.2, Number.NaN), at(0.3, 3), at(0.4, Number.NaN)], BOX);
    expect(segments.map((s) => s.length)).toEqual([2]);
  });

  it('centres the spring on its mean stretch', () => {
    const { zeroY, y } = curveLayout([at(0, 100), at(1, 110), at(2, 120)], { ...BOX, spring: true });
    expect(y(110)).toBeCloseTo(zeroY);
  });
});
