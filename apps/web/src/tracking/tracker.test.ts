import { describe, expect, it } from 'vitest';
import { createTracker, rgbToHsv, sampleHsv } from './tracker';
import type { Frame } from './tracker';

const W = 320;
const H = 240;
const ORANGE: [number, number, number] = [235, 110, 30];
const WALL: [number, number, number] = [200, 200, 195];

function frame(blobs: { x: number; y: number; r: number; rgb?: [number, number, number] }[]): Frame {
  const data = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let rgb = WALL;
      for (const b of blobs) if ((x - b.x) ** 2 + (y - b.y) ** 2 <= b.r * b.r) rgb = b.rgb ?? ORANGE;
      const i = (y * W + x) * 4;
      data[i] = rgb[0];
      data[i + 1] = rgb[1];
      data[i + 2] = rgb[2];
      data[i + 3] = 255;
    }
  }
  return { data, width: W, height: H };
}

describe('rgbToHsv', () => {
  it('converts orange', () => {
    const { h, s, v } = rgbToHsv(...ORANGE);
    expect(h).toBeGreaterThan(20);
    expect(h).toBeLessThan(30);
    expect(s).toBeGreaterThan(0.8);
    expect(v).toBeCloseTo(235 / 255, 3);
  });
});

describe('tracker', () => {
  const img = frame([{ x: 200, y: 150, r: 8 }]);
  const target = sampleHsv(img, 200, 150);

  it('samples the colour at the tap', () => {
    expect(target.h).toBeGreaterThan(20);
    expect(target.h).toBeLessThan(30);
  });

  it('finds the bob centre within half a pixel', () => {
    const tracker = createTracker(W, H);
    const hit = tracker.find(img, target, null);
    expect(hit).not.toBeNull();
    expect(hit!.x).toBeCloseTo(200, 0);
    expect(hit!.y).toBeCloseTo(150, 0);
  });

  it('picks the largest patch, not a smaller one of the same colour', () => {
    const tracker = createTracker(W, H);
    const hit = tracker.find(frame([{ x: 60, y: 60, r: 3 }, { x: 250, y: 180, r: 9 }]), target, null);
    expect(hit!.x).toBeCloseTo(250, 0);
  });

  it('searches near the last position when it has one', () => {
    const tracker = createTracker(W, H);
    const img2 = frame([{ x: 40, y: 40, r: 12 }, { x: 210, y: 160, r: 6 }]);
    const hit = tracker.find(img2, target, { x: 205, y: 155 });
    expect(hit!.x).toBeCloseTo(210, 0);
  });

  it('returns null when no pixel matches', () => {
    const tracker = createTracker(W, H);
    expect(tracker.find(frame([]), target, null)).toBeNull();
  });

  it('ignores a blob of another colour', () => {
    const tracker = createTracker(W, H);
    expect(tracker.find(frame([{ x: 100, y: 100, r: 10, rgb: [30, 160, 60] }]), target, null)).toBeNull();
  });

  it('scans a full frame well inside the 10 ms budget on this machine', () => {
    const tracker = createTracker(W, H);
    tracker.find(img, target, null); // warm up
    const t0 = performance.now();
    for (let i = 0; i < 20; i++) tracker.find(img, target, null);
    expect((performance.now() - t0) / 20).toBeLessThan(10);
  });
});
