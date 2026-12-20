import { describe, expect, it } from 'vitest';
import type { Point } from '../../tracking/tracker';
import { act, begin, measured, tick } from './session';
import type { Session } from './session';

const real = { x: 120, y: 120 };
const tipAt = (deg: number): Point => ({ x: real.x + 50 * Math.sin((deg * Math.PI) / 180), y: real.y - 50 * Math.cos((deg * Math.PI) / 180) });
let clock = 0;
/** `seconds` of a still needle. */
function still(s: Session, deg: number | null, seconds = 1.2): Session {
  for (let k = 0; k < seconds * 30; k++) s = tick(s, (clock += 1 / 30), deg === null ? null : tipAt(deg));
  return s;
}
const zeroed = (tap = real) => act(still(begin(tap), 0), { type: 'zero' });

describe('taking readings', () => {
  it('sets zero only when the needle is still', () => {
    expect(act(still(begin(real), 0, 0.3), { type: 'zero' }).phase).toBe('zero');
    expect(zeroed().phase).toBe('current');
  });
  it('takes forward, then reverse, by itself when the needle settles', () => {
    let s = act(zeroed(), { type: 'current', i: 0.1 });
    expect(s.phase).toBe('forward');
    s = still(s, 45);
    expect(s.phase).toBe('reverse');
    s = still(s, -44);
    expect(s.phase).toBe('current');
    expect(measured(s).readings).toEqual([{ i: 0.1, forwardDeg: expect.closeTo(45, 1), reverseDeg: expect.closeTo(-44, 1) }]);
  });
  it('waits for the current to be reversed', () => {
    const s = still(still(act(zeroed(), { type: 'current', i: 0.1 }), 45), 45, 3);
    expect(s.phase).toBe('reverse');
  });
  it('does not take an angle outside 30 to 60 degrees until told to', () => {
    let s = still(act(zeroed(), { type: 'current', i: 0.1 }), 70, 3);
    expect(s).toMatchObject({ phase: 'forward', steady: true });
    s = still(act(s, { type: 'take' }), 70, 0.1);
    expect(s.phase).toBe('reverse');
    // Never with no current.
    expect(still(act(act(zeroed(), { type: 'current', i: 0.1 }), { type: 'take' }), 1, 3).phase).toBe('forward');
  });
  it('starts the pair again when the current changes half way', () => {
    let s = still(act(zeroed(), { type: 'current', i: 0.1 }), 45);
    s = act(s, { type: 'current', i: 0.12 });
    expect(s.phase).toBe('forward');
    s = still(still(s, 50), -50);
    expect(measured(s).readings).toHaveLength(1);
    expect(measured(s).readings[0]!.i).toBe(0.12);
  });
  it('removes the last reading', () => {
    const s = still(still(act(zeroed(), { type: 'current', i: 0.1 }), 45), -45);
    expect(measured(act(s, { type: 'remove' })).readings).toEqual([]);
  });
  it('checks the zero at the end, and waits while a current still turns the needle', () => {
    let s = act(still(still(act(zeroed(), { type: 'current', i: 0.1 }), 45), -45), { type: 'end' });
    s = still(s, 45, 2);
    expect(s.phase).toBe('end');
    s = still(s, 3);
    expect(s.phase).toBe('done');
    expect(measured(s).zeroDriftDeg).toBeCloseTo(3, 1);
  });
  it('counts the frames without a needle, only while measuring', () => {
    let s = still(begin(real), null, 2);
    s = act(still(s, 0), { type: 'zero' });
    expect(measured(s).lostFraction).toBe(0);
    s = still(act(s, { type: 'current', i: 0.1 }), null, 0.4);
    s = still(still(s, 45), -45);
    expect(measured(s).lostFraction).toBeGreaterThan(0.1);
    expect(measured(s).lostFraction).toBeLessThan(0.2);
  });
  it('mends a pivot tapped 4 pixels out, in every reading', () => {
    let s = zeroed({ x: 124, y: 120 });
    for (const [i, deg] of [[0.07, 34], [0.11, 47], [0.14, 54]] as const) s = still(still(act(s, { type: 'current', i }), deg), -deg);
    measured(s).readings.forEach((r, k) => {
      expect(r.forwardDeg).toBeCloseTo([34, 47, 54][k]!, 1);
      expect(r.reverseDeg).toBeCloseTo(-[34, 47, 54][k]!, 1);
    });
  });
});
