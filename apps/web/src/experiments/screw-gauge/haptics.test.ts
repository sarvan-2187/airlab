import { describe, expect, it, vi } from 'vitest';
import { gaugePulses } from './haptics';

describe('Screw gauge feedback', () => {
  it('counts actual movement and distinguishes a complete turn in both directions', () => {
    const send = vi.fn();
    const motion = gaugePulses(send);
    motion(98, 98, 82, 250, 50, 0);
    motion(98, 99, 82, 250, 50, 100);
    motion(99, 100, 82, 250, 50, 200);
    motion(100, 101, 82, 250, 50, 300);
    motion(101, 100, 82, 250, 50, 400);
    motion(100, 250, 82, 250, 50, 500);
    expect(send.mock.calls.flat()).toEqual([8, 16, 8, 16, 16]);
  });

  it('limits a fast drag but lets contact through once, even just after a tick', () => {
    const send = vi.fn();
    const motion = gaugePulses(send);
    motion(98, 99, 82, 250, 50, 0);
    motion(99, 100, 82, 250, 50, 12);
    motion(100, 82, 82, 250, 50, 22);
    motion(82, 82, 82, 250, 50, 300);
    expect(send.mock.calls).toEqual([[8], [[14, 36, 22]]]);
  });

  it('avoids repeating the stop during finger jitter, then allows a new contact', () => {
    const send = vi.fn();
    const motion = gaugePulses(send);
    motion(98, 82, 82, 250, 50, 0);
    motion(82, 98, 82, 250, 50, 20);
    motion(98, 82, 82, 250, 50, 40);
    motion(82, 98, 82, 250, 50, 400);
    motion(98, 82, 82, 250, 50, 500);
    expect(send.mock.calls).toEqual([[[14, 36, 22]], [8], [[14, 36, 22]]]);
  });

  it('keeps movement usable when the phone rejects vibration', () => {
    const motion = gaugePulses(() => { throw new Error('blocked'); });
    expect(() => motion(98, 82, 82, 250, 50, 0)).not.toThrow();
  });
});
