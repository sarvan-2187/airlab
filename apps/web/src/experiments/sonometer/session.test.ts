import { describe, expect, it } from 'vitest';
import { nextLengthCm, parseLength, session, startSession } from './session';
import type { Action, Session } from './session';

const run = (s: Session, ...as: Action[]) => as.reduce(session, s);
const clear = (hz: number): Action => ({ type: 'pluck', hz });
const unclear: Action = { type: 'pluck', hz: null };
const at = (cm: string, hz: number, s = startSession()) => run(s, { type: 'length', cm }, clear(hz), clear(hz), clear(hz));

describe('session', () => {
  it('saves a reading after three clear plucks and suggests the next length', () => {
    const s = at('50', 221);
    expect(s.readings).toEqual([{ lengthM: 0.5, plucksHz: [221, 221, 221], tries: 3 }]);
    expect(s).toMatchObject({ lengthCm: '30', plucks: [], tries: 0, last: { kind: 'saved', index: 0 } });
  });

  it('counts unclear plucks as tries and closes after five', () => {
    const s = run(startSession(), { type: 'length', cm: '50' }, unclear, clear(221), unclear, unclear, unclear);
    expect(s.readings).toEqual([{ lengthM: 0.5, plucksHz: [221], tries: 5 }]);
  });

  it('saves nothing after five unclear plucks, and keeps the earlier readings', () => {
    const s = run(at('50', 221), unclear, unclear, unclear, unclear, unclear);
    expect(s.readings).toHaveLength(1);
    expect(s).toMatchObject({ lengthCm: '30', plucks: [], tries: 0, last: { kind: 'nothing' } });
  });

  it('drops plucks of an unfinished reading when the length changes or listening stops', () => {
    expect(run(startSession(), clear(221), { type: 'length', cm: '40' }).plucks).toEqual([]);
    expect(run(at('50', 221), clear(370), { type: 'stop' })).toMatchObject({ plucks: [], tries: 0 });
  });

  it('starts afresh when listening starts, so the line says to pluck, and keeps a redo', () => {
    const s = run(at('50', 221), { type: 'listen' });
    expect(s).toMatchObject({ plucks: [], tries: 0, last: { kind: 'none' }, lengthCm: '30' });
    expect(s.readings).toHaveLength(1);
    expect(run(at('50', 221), { type: 'redo', index: 0 }, { type: 'listen' }).redo).toBe(0);
  });

  it('puts a redone reading back in its own row', () => {
    let s = at('60', 184, at('30', 737, at('50', 221)));
    s = session(s, { type: 'redo', index: 1 });
    expect(s).toMatchObject({ lengthCm: '30', redo: 1 });
    s = at('30', 368, s);
    expect(s.readings.map((r) => r.plucksHz[0])).toEqual([221, 368, 184]);
    expect(s.redo).toBeNull();
  });

  it('removes a row, and forgets a redo of it', () => {
    const s = run(at('30', 368, at('50', 221)), { type: 'redo', index: 0 }, { type: 'remove', index: 0 });
    expect(s.readings).toHaveLength(1);
    expect(s.redo).toBeNull();
  });

  it('does not take a pluck at a length outside 10 to 100 cm', () => {
    for (const cm of ['9.9', '101', '', 'abc']) expect(run(startSession(), { type: 'length', cm }, clear(221)).plucks).toEqual([]);
  });
});

describe('lengths', () => {
  it('reads 10 to 100 cm, with a point or a comma', () => {
    expect([parseLength('10'), parseLength(' 25,5 '), parseLength('100')]).toEqual([10, 25.5, 100]);
    expect([parseLength('9.9'), parseLength('1e2x'), parseLength('')]).toEqual([null, null, null]);
  });
  it('suggests mixed lengths, skipping those measured, then stays in range', () => {
    const r = (...cm: number[]) => cm.map((c) => ({ lengthM: c / 100, plucksHz: [1], tries: 3 }));
    expect(nextLengthCm(r())).toBe(50);
    expect(nextLengthCm(r(50, 60))).toBe(30);
    expect(nextLengthCm(r(50, 30, 60, 40, 25, 45))).toBe(35);
    expect(nextLengthCm(r(50, 30, 60, 40, 25, 45, 35, 55))).toBe(50);
  });
});
