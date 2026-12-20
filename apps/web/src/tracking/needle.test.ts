import { describe, expect, it } from 'vitest';
import type { Frame, Point } from './tracker';
import { angleFrom, createNeedleReader, fitPivot, peak, settled } from './needle';
import type { NeedleSample } from './needle';

const W = 320;
const H = 240;
/** A pale dial with a red-tipped needle at `deg` clockwise from straight up, smoothed edges, some sensor noise. */
function dial(pivot: Point, length: number, deg: number, noise = 0, tip: [number, number, number] = [214, 48, 38]): Frame {
  const data = new Uint8ClampedArray(W * H * 4);
  const a = (deg * Math.PI) / 180;
  const ux = Math.sin(a);
  const uy = -Math.cos(a);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2 * noise;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = x - pivot.x;
      const dy = y - pivot.y;
      const along = dx * ux + dy * uy;
      const off = Math.abs(dx * uy - dy * ux);
      const cover = along > length * 0.6 && along < length ? Math.max(0, Math.min(1, 3 - off)) : 0;
      const dark = along <= length * 0.6 && along > -length ? Math.max(0, Math.min(1, 3 - off)) : 0;
      const i = (y * W + x) * 4;
      const n = rnd();
      for (let c = 0; c < 3; c++) data[i + c] = (232 - dark * 190) * (1 - cover) + tip[c]! * cover + n;
      data[i + 3] = 255;
    }
  }
  return { data, width: W, height: H };
}
const tipAt = (p: Point, r: number, deg: number): Point => ({ x: p.x + r * Math.sin((deg * Math.PI) / 180), y: p.y - r * Math.cos((deg * Math.PI) / 180) });
const line = (from: number, to: number, f: (t: number) => number | null): NeedleSample[] =>
  Array.from({ length: Math.round((to - from) * 30) + 1 }, (_, k) => from + k / 30).map((t) => ({ t, deg: f(t) }));

describe('the needle angle', () => {
  it('is measured from the zero, clockwise positive, and wraps the short way round', () => {
    const p = { x: 100, y: 100 };
    expect(angleFrom(p, { x: 150, y: 100 }, 0)).toBeCloseTo(90, 6);
    expect(angleFrom(p, { x: 50, y: 100 }, 0)).toBeCloseTo(-90, 6);
    expect(angleFrom(p, tipAt(p, 50, -175), 170)).toBeCloseTo(15, 6);
  });

  it.each([
    ['a compass from above', { x: 160, y: 120 }, 70, [0, 30, 45, 60, -45, 135, 180]],
    ['a meter from the front', { x: 160, y: 210 }, 150, [-35, -12, 0, 12, 35]],
  ] as const)('reads %s within 1 degree, with sensor noise', (_, pivot, length, degs) => {
    for (const deg of degs) {
      const r = createNeedleReader(W, H);
      const frame = dial(pivot, length, deg, 14);
      expect(r.pick(frame, pivot, tipAt(pivot, length * 0.8, deg))).toBe(true);
      expect(Math.abs(angleFrom(pivot, r.read(frame)!, deg))).toBeLessThan(1);
    }
  });

  it('follows the needle, loses it when it is covered and finds it again', () => {
    const pivot = { x: 160, y: 120 };
    const r = createNeedleReader(W, H);
    r.pick(dial(pivot, 70, 0, 10), pivot, tipAt(pivot, 56, 0));
    for (let d = 0; d <= 50; d += 10) expect(angleFrom(pivot, r.read(dial(pivot, 70, d, 10))!, 0)).toBeCloseTo(d, 0);
    expect(r.read(dial(pivot, 70, 50, 10, [40, 40, 40]))).toBeNull();
    expect(angleFrom(pivot, r.read(dial(pivot, 70, -60, 10))!, 0)).toBeCloseTo(-60, 0);
  });

  it('is not fooled by something of the same colour away from the circle the tip moves on', () => {
    const pivot = { x: 160, y: 120 };
    const r = createNeedleReader(W, H);
    const f = dial(pivot, 70, 20, 8);
    for (let y = 5; y < 40; y++) for (let x = 5; x < 45; x++) f.data.set([214, 48, 38], (y * W + x) * 4);
    r.pick(f, pivot, tipAt(pivot, 56, 20));
    expect(angleFrom(pivot, r.read(f)!, 0)).toBeCloseTo(20, 0);
  });

  it('refuses a tip with no colour to follow, or a tap on the pivot', () => {
    const pivot = { x: 160, y: 120 };
    const r = createNeedleReader(W, H);
    const f = dial(pivot, 70, 0);
    expect(r.pick(f, pivot, { x: 60, y: 60 })).toBe(false);
    expect(r.pick(f, pivot, { x: 161, y: 119 })).toBe(false);
    expect(r.read(f)).toBeNull();
  });
});

describe('the pivot, found from the circle the tip moves on', () => {
  const real = { x: 160, y: 120 };
  const tapped = { x: 163, y: 117 };
  const arc = (from: number, to: number) => Array.from({ length: 12 }, (_, k) => tipAt(real, 50, from + ((to - from) * k) / 11));

  it('mends a tap that missed', () => {
    const p = fitPivot(arc(-45, 45), tapped); // the tap was 4.2 px out, and keeps a little of its pull
    expect(Math.hypot(p.x - real.x, p.y - real.y)).toBeLessThan(0.6);
  });
  it('is not dragged away by a short arc with half a pixel of wobble', () => {
    const p = fitPivot([0, 34, 41, 47, 54, -34, -41, -47, -54].map((d) => tipAt(real, d === 0 ? 50.5 : 50, d)), real);
    expect(Math.hypot(p.x - real.x, p.y - real.y)).toBeLessThan(0.9);
  });
  it('keeps the tap when the needle has hardly turned, or the points make no circle near it', () => {
    expect(fitPivot(arc(0, 20), tapped)).toEqual(tapped);
    expect(fitPivot([], tapped)).toEqual(tapped);
    expect(fitPivot(arc(-45, 45).map((q) => ({ x: q.x + 40, y: q.y })), tapped)).toEqual(tapped);
    expect(fitPivot(arc(-45, 45).map((q, k) => ({ x: q.x, y: q.y + (k % 2) * 8 })), tapped)).toEqual(tapped);
  });
  it('makes readings from a tap 4 pixels out good to 1 degree', () => {
    const r = createNeedleReader(W, H);
    const off = { x: 164, y: 120 };
    r.pick(dial(real, 60, 0, 8), off, tipAt(real, 48, 0));
    const tips = [0, 15, 30, 45, -15, -30, -45].map((d) => ({ d, tip: r.read(dial(real, 60, d, 8))! }));
    const p = fitPivot(tips.map((x) => x.tip), off);
    for (const x of tips) expect(Math.abs(angleFrom(p, x.tip, angleFrom(p, tips[0]!.tip, 0)) - x.d)).toBeLessThan(1);
  });
});

describe('settling', () => {
  it('is null while the needle swings, then gives the steady value and its spread', () => {
    const swing = line(0, 8, (t) => 45 + 30 * Math.exp(-t) * Math.cos(6 * t));
    expect(settled(swing.filter((s) => s.t <= 2))).toBeNull();
    const s = settled(swing)!;
    expect(s.deg).toBeCloseTo(45, 1);
    expect(s.spread).toBeLessThan(0.5);
  });
  it('fires within 2 s of the needle stopping', () => {
    const stop = line(0, 4, (t) => (t < 2 ? 10 * Math.sin(5 * t) : 10 * Math.sin(10)));
    const first = stop.findIndex((_, k) => settled(stop.slice(0, k + 1)));
    expect(stop[first]!.t - 2).toBeLessThan(2);
  });
  it('waits for a full second and for a needle it can see', () => {
    expect(settled(line(0, 0.5, () => 30))).toBeNull();
    expect(settled(line(0, 2, (t) => (t > 1.2 ? null : 30)))).toBeNull();
    expect(settled([])).toBeNull();
  });
  it('works across the 180 degree wrap', () => {
    const s = settled(line(0, 2, (t) => (Math.sin(40 * t) > 0 ? 179.9 : -179.9)))!;
    expect(Math.abs(s.deg)).toBeCloseTo(180, 0);
    expect(s.spread).toBeLessThan(0.5);
  });
});

describe('peaks', () => {
  it('finds the largest swing either way, with its sign and time', () => {
    const p = peak(line(0, 3, (t) => -18 * Math.exp(-(((t - 1.2) / 0.1) ** 2)) + 6 * Math.exp(-(((t - 1.6) / 0.1) ** 2))), 0, 3)!;
    expect(p.deg).toBeCloseTo(-18, 0);
    expect(p.t).toBeCloseTo(1.2, 1);
  });
  it('catches a 0.3 s swing within 2 degrees at 30 frames a second', () => {
    for (let phase = 0; phase < 1; phase += 0.1) {
      const half = (t: number) => (t > 1 && t < 1.3 ? 20 * Math.sin((Math.PI * (t - 1)) / 0.3) : 0);
      const p = peak(line(0, 2, (t) => half(t + phase / 30)), 0, 3)!;
      expect(Math.abs(p.deg - 20)).toBeLessThan(2);
    }
  });
  it('looks only inside the window, and gives null with nothing seen', () => {
    expect(peak(line(0, 3, (t) => (t < 0.5 ? 40 : 2)), 1, 3)!.deg).toBe(2);
    expect(peak(line(0, 3, () => null), 0, 3)).toBeNull();
  });
});
