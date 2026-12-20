import { describe, expect, it } from 'vitest';
import { EMPTY, FIRST_SETUP, askAgain, readSetup, readings, retone, runOf } from './tube';
import type { Action, Readings } from './tube';

const save = (cm: number, riseDb: number | null = 12): Action => ({ type: 'save', mark: { lengthM: cm / 100, riseDb } });
const after = (...a: Action[]): Readings => a.reduce(readings, EMPTY);
const ALL = [save(15.7), save(15.9), save(50), save(50.2)];

describe('readSetup', () => {
  it('reads the first values: 512 Hz, 30 °C, 4 cm', () => {
    expect(readSetup(FIRST_SETUP)).toEqual({ ok: true, setup: { hz: 512, tempC: 30, diameterM: 0.04 } });
  });

  it('takes a comma for the decimal point', () => {
    expect(readSetup({ ...FIRST_SETUP, hz: ' 341,3 ' })).toMatchObject({ ok: true, setup: { hz: 341.3 } });
  });

  it('names what does not read', () => {
    expect(readSetup({ ...FIRST_SETUP, hz: '5', diameterCm: '' })).toEqual({ ok: false, bad: ['hz', 'diameterCm'] });
    expect(readSetup({ ...FIRST_SETUP, tempC: '1e3' })).toEqual({ ok: false, bad: ['tempC'] });
  });
});

describe('readings', () => {
  it('walks first falling, first rising, second falling, second rising, done', () => {
    expect([1, 2, 3, 4].map((n) => after(...ALL.slice(0, n)).step)).toEqual([1, 2, 3, 'done']);
    const run = runOf(after(...ALL));
    expect(run.first.map((m) => m.lengthM)).toEqual([0.157, 0.159]);
    expect(run.second.map((m) => m.lengthM)).toEqual([0.5, 0.502]);
  });

  it('redoes one length and keeps the others', () => {
    const r = readings(after(...ALL), { type: 'redo', step: 1 });
    expect(r.step).toBe(1);
    expect(r.marks.map((m) => m?.lengthM)).toEqual([0.157, undefined, 0.5, 0.502]);
    expect(readings(r, save(15.8)).step).toBe('done');
  });

  it('finishes with one loud point only', () => {
    const r = readings(after(save(15.7), save(15.9)), { type: 'finish' });
    expect(r.step).toBe('done');
    expect(runOf(r).second).toEqual([]);
  });

  it('clears', () => {
    expect(readings(after(...ALL), { type: 'clear' })).toEqual(EMPTY);
  });
});

describe('retone', () => {
  it('drops the lengths when the frequency changes, and keeps them when only the room does', () => {
    const r = after(...ALL);
    expect(retone(r, FIRST_SETUP, { ...FIRST_SETUP, hz: '480' })).toEqual(EMPTY);
    expect(retone(r, FIRST_SETUP, { ...FIRST_SETUP, hz: '512.0' })).toBe(r);
    expect(retone(r, FIRST_SETUP, { ...FIRST_SETUP, tempC: '28' })).toBe(r);
  });
});

describe('askAgain', () => {
  it('asks before taking a second length that is not longer than the first', () => {
    const r = after(save(15.7), save(15.9));
    expect(askAgain(r, 0.158)).toBe('order');
    expect(askAgain(r, 0.5)).toBeNull();
  });

  it('asks when the two readings of one point are over 2 cm apart', () => {
    expect(askAgain(after(save(15.7)), 0.187)).toBe('far');
    expect(askAgain(after(save(15.7)), 0.16)).toBeNull();
    expect(askAgain(EMPTY, 0.16)).toBeNull();
  });
});
