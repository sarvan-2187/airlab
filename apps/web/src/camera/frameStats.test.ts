import { describe, expect, it } from 'vitest';
import { createFrameStats } from './frameStats';

describe('createFrameStats', () => {
  it('measures 30 fps from media time', () => {
    const stats = createFrameStats();
    for (let i = 0; i < 90; i++) stats.record(i / 30, i + 1, 4);
    const s = stats.snapshot();
    expect(s.fps).toBeCloseTo(30, 0);
    expect(s.dropped).toBe(0);
    expect(s.msPerFrame).toBeCloseTo(4, 5);
    expect(s.frames).toBe(90);
  });

  it('counts gaps in presentedFrames as dropped frames', () => {
    const stats = createFrameStats();
    stats.record(0, 1, 1);
    stats.record(1 / 30, 2, 1);
    stats.record(4 / 30, 5, 1); // frames 3 and 4 never reached us
    expect(stats.snapshot().dropped).toBe(2);
  });
});
