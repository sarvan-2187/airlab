import { describe, expect, it } from 'vitest';
import { detectPoints, findBob } from './autoDetect';
import type { Frame } from './tracker';

const W = 320;
const H = 240;
type Rgb = [number, number, number];

function blank(c: Rgb = [217, 214, 207]): Frame {
  const data = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) data.set([...c, 255], i * 4);
  return { data, width: W, height: H };
}
function paint(f: Frame, x: number, y: number, c: Rgb) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  f.data.set([...c, 255], (Math.round(y) * W + Math.round(x)) * 4);
}
function disc(f: Frame, cx: number, cy: number, r: number, c: Rgb) {
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) paint(f, x, y, c);
}
function line(f: Frame, a: { x: number; y: number }, b: { x: number; y: number }, c: Rgb = [43, 43, 43]) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
  for (let i = 0; i <= n; i++) paint(f, a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, c);
}
const ORANGE: Rgb = [232, 100, 28];

/** A pendulum held at `deg` from vertical: pivot (160, 20), string 150 px. */
function pendulum(deg: number, bg?: Rgb): { f: Frame; bob: { x: number; y: number } } {
  const f = blank(bg);
  const a = (deg * Math.PI) / 180;
  const bob = { x: 160 + 150 * Math.sin(a), y: 20 + 150 * Math.cos(a) };
  line(f, { x: 160, y: 20 }, bob);
  disc(f, bob.x, bob.y, 8, ORANGE);
  return { f, bob };
}

describe('detectPoints', () => {
  for (const deg of [0, 8, -20, 40]) {
    it(`finds the pivot and bob held at ${deg}°`, () => {
      const { f, bob } = pendulum(deg);
      const d = detectPoints(f);
      expect(d).not.toBeNull();
      expect(Math.hypot(d!.bob.x - bob.x, d!.bob.y - bob.y)).toBeLessThan(2);
      expect(Math.hypot(d!.pivot.x - 160, d!.pivot.y - 20)).toBeLessThan(4);
    });
  }

  it('suggests nothing on a plain wall', () => expect(detectPoints(blank())).toBeNull());

  it('suggests nothing when two bobs look the same', () => {
    const f = blank();
    disc(f, 100, 150, 8, ORANGE);
    disc(f, 220, 150, 8, ORANGE);
    expect(findBob(f)).toBeNull();
  });

  it('ignores a big coloured area, like a shirt', () => {
    const { f } = pendulum(0);
    for (let y = 180; y < 240; y++) for (let x = 0; x < 140; x++) paint(f, x, y, [30, 90, 200]);
    expect(findBob(f)).not.toBeNull();
  });

  it('suggests nothing when there is no string to follow', () => {
    const f = blank();
    disc(f, 160, 150, 8, ORANGE);
    expect(detectPoints(f)).toBeNull();
  });
});

/** A mass on a zigzag spring: top (160, 20), mass centre 130 px below. */
function spring(): { f: Frame; top: { x: number; y: number }; bob: { x: number; y: number } } {
  const f = blank();
  const top = { x: 160, y: 20 };
  const bob = { x: 160, y: 150 };
  let prev = { x: 160, y: 25 };
  line(f, top, prev);
  for (let i = 0; i < 14; i++) {
    const next = { x: 160 + (i % 2 ? -6 : 6), y: 25 + 7 * (i + 0.5) };
    line(f, prev, next);
    prev = next;
  }
  line(f, prev, { x: 160, y: bob.y });
  disc(f, bob.x, bob.y, 9, ORANGE);
  return { f, top, bob };
}

describe('detectPoints for a spring', () => {
  it('finds the top of the coil and the mass', () => {
    const { f, top, bob } = spring();
    const d = detectPoints(f, 'spring');
    expect(d).not.toBeNull();
    expect(Math.hypot(d!.pivot.x - top.x, d!.pivot.y - top.y)).toBeLessThan(4);
    expect(Math.hypot(d!.bob.x - bob.x, d!.bob.y - bob.y)).toBeLessThan(2);
  });

  it('suggests nothing when there is no spring above the mass', () => {
    const f = blank();
    disc(f, 160, 150, 9, ORANGE);
    expect(detectPoints(f, 'spring')).toBeNull();
  });
});
