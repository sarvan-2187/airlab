import { describe, expect, it } from 'vitest';
import { frameToScreen, tapToFrame } from './tapPoints';

const frame = { width: 320, height: 240 };

describe('tapToFrame', () => {
  it('maps a same-shaped element by scale alone', () => {
    expect(tapToFrame(320, 240, { width: 640, height: 480 }, frame, 'contain')).toEqual({ x: 160, y: 120 });
  });
  it('drops taps on a letterbox bar with contain', () => {
    // 360x480 portrait element: frame scaled to 360x270, bars of 105 px top and bottom.
    const el = { width: 360, height: 480 };
    expect(tapToFrame(180, 50, el, frame, 'contain')).toBeNull();
    expect(tapToFrame(180, 240, el, frame, 'contain')).toEqual({ x: 160, y: 120 });
  });
  it('accounts for the crop with cover', () => {
    // Scale 2 (480/240), frame drawn 640 wide, 140 px cut off each side.
    const p = tapToFrame(0, 0, { width: 360, height: 480 }, frame, 'cover');
    expect(p).toEqual({ x: 70, y: 0 });
  });
  it('round-trips with frameToScreen', () => {
    const el = { width: 390, height: 520 };
    for (const fit of ['contain', 'cover'] as const) {
      const s = frameToScreen(100, 60, el, frame, fit);
      const back = tapToFrame(s.x, s.y, el, frame, fit);
      expect(back?.x).toBeCloseTo(100, 9);
      expect(back?.y).toBeCloseTo(60, 9);
    }
  });
});
