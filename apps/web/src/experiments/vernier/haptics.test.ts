import { describe, expect, it, vi } from 'vitest';
import { jawPulses } from './haptics';

describe('Vernier feedback', () => {
  it('counts actual movement and distinguishes whole millimetres in both directions', () => {
    const send = vi.fn();
    const motion = jawPulses(send);
    motion(13.8, 13.8, 12.3, 0);
    motion(13.8, 13.9, 12.3, 100);
    motion(13.9, 14, 12.3, 200);
    motion(14, 14.1, 12.3, 300);
    motion(14.1, 14, 12.3, 400);
    motion(14, 20, 12.3, 500);
    expect(send.mock.calls.flat()).toEqual([8, 16, 8, 16, 16]);
  });

  it('limits a fast drag but lets contact through once, even just after a tick', () => {
    const send = vi.fn();
    const motion = jawPulses(send);
    motion(13.8, 13.9, 12.3, 0);
    motion(13.9, 14, 12.3, 12);
    motion(14, 12.3, 12.3, 22);
    motion(12.3, 12.3, 12.3, 300);
    expect(send.mock.calls).toEqual([[8], [28]]);
  });

  it('avoids repeating the stop during finger jitter, then allows a new contact', () => {
    const send = vi.fn();
    const motion = jawPulses(send);
    motion(13.8, 12.3, 12.3, 0);
    motion(12.3, 13.8, 12.3, 20);
    motion(13.8, 12.3, 12.3, 40);
    motion(12.3, 13.8, 12.3, 400);
    motion(13.8, 12.3, 12.3, 500);
    expect(send.mock.calls).toEqual([[28], [16], [28]]);
  });

  it('keeps movement usable when the phone rejects vibration', () => {
    const motion = jawPulses(() => { throw new Error('blocked'); });
    expect(() => motion(13.8, 12.3, 12.3, 0)).not.toThrow();
  });
});
