import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadDraft, saveDraft } from './draft';
import { blankSetup } from './wire';
import { firstGap, looksLikeAmperes, looksLikeMilliamps, readingsOf, startTable, table } from './table';
import type { Row, Table } from './table';

const of = (...rows: Array<[string, string]>): Table => ({ rows: rows.map(([v, i]) => ({ v, i })), removed: null });
const pairs = (t: Table) => t.rows.map((r) => [r.v, r.i]);

describe('the typed table', () => {
  it('opens with one empty row, and adds the next when a row is complete', () => {
    let t = startTable();
    expect(pairs(t)).toEqual([['', '']]);
    t = table(t, { type: 'edit', at: 0, col: 'v', text: '0.30' });
    expect(t.rows).toHaveLength(1);
    t = table(t, { type: 'edit', at: 0, col: 'i', text: '0.1' });
    expect(pairs(t)).toEqual([['0.30', '0.1'], ['', '']]);
    t = table(t, { type: 'edit', at: 0, col: 'i', text: '0.10' });
    expect(t.rows).toHaveLength(2);
  });

  it('reads a comma as a decimal point, and mA as amperes', () => {
    expect(readingsOf(of(['1,05', '0,34']).rows, 'A').readings).toEqual([{ v: 1.05, i: 0.34 }]);
    expect(readingsOf(of(['1.05', '340']).rows, 'mA').readings[0]!.i).toBeCloseTo(0.34, 12);
  });

  it('leaves out half-filled and unreadable rows, and remembers where each reading was typed', () => {
    const t = of(['0.3', '0.1'], ['0.55', ''], ['abc', '0.2'], ['0.85', '0.26'], ['-1', '0.3'], ['31', '0.3']);
    expect(readingsOf(t.rows, 'A')).toEqual({ readings: [{ v: 0.3, i: 0.1 }, { v: 0.85, i: 0.26 }], from: [0, 3] });
  });

  it('removes a row and puts it back in the same place', () => {
    const t = of(['1', '.1'], ['2', '.2'], ['3', '.3'], ['', '']);
    const gone = table(t, { type: 'remove', at: 1 });
    expect(pairs(gone)).toEqual([['1', '.1'], ['3', '.3'], ['', '']]);
    expect(gone.removed?.at).toBe(1);
    const back = table(gone, { type: 'undo' });
    expect(pairs(back)).toEqual(pairs(t));
    expect(back.removed).toBeNull();
  });

  it('forgets the removed row after the next change', () => {
    const gone = table(of(['1', '.1'], ['2', '.2']), { type: 'remove', at: 0 });
    expect(table(gone, { type: 'edit', at: 0, col: 'v', text: '2.5' }).removed).toBeNull();
  });

  it('always leaves somewhere to type', () => {
    expect(pairs(table(of(['1', '.1']), { type: 'remove', at: 0 }))).toEqual([['', '']]);
    expect(pairs(table(of(['1', '.1']), { type: 'clear' }))).toEqual([['', '']]);
  });

  it('asks about mA only when a current is far too big for amperes', () => {
    expect(looksLikeMilliamps(of(['1', '100']).rows, 'A')).toBe('100');
    expect(looksLikeMilliamps(of(['1', '0.34']).rows, 'A')).toBeNull();
    expect(looksLikeMilliamps(of(['1', '340']).rows, 'mA')).toBeNull();
    expect(looksLikeMilliamps(of(['1', 'x100']).rows, 'A')).toBeNull();
    // Earlier readings are plainly in amperes, so 30 is a slip for 0.30.
    expect(looksLikeMilliamps(of(['0.3', '0.1'], ['0.6', '0.2'], ['0.9', '30']).rows, 'A')).toBeNull();
  });

  it('asks about A when every reading typed in mA would need a huge resistance', () => {
    expect(looksLikeAmperes(of(['0.30', '0.10'], ['', '']).rows, 'mA')).toEqual({ x: '0.10', ohms: 3000 });
    expect(looksLikeAmperes(of(['0.30', '100']).rows, 'mA')).toBeNull();
    expect(looksLikeAmperes(of(['0.30', '100'], ['0.6', '0.2']).rows, 'mA')).toBeNull(); // one slip: the line marks it
    expect(looksLikeAmperes(of(['0.30', '0.10']).rows, 'A')).toBeNull();
    expect(looksLikeAmperes(of(['0', '0']).rows, 'mA')).toBeNull();
  });

  it('reads 1,200 mA as twelve hundred, and 0,34 as a decimal', () => {
    expect(readingsOf(of(['3', '1,200'], ['1', '0,34']).rows, 'mA').readings.map((r) => r.i)).toEqual([1.2, 0.00034]);
    expect(readingsOf(of(['3', '1,200']).rows, 'A').readings[0]!.i).toBe(1.2);
  });

  it('finds the first half-filled row, and closes empty ones', () => {
    expect(firstGap(of(['1', '.1'], ['2', ''], ['3', '.3'], ['', '']).rows, 'A')).toEqual({ at: 1, col: 'i' });
    expect(firstGap(of(['1', '.1'], ['x', '.2']).rows, 'A')).toEqual({ at: 1, col: 'v' });
    expect(firstGap(of(['1', '.1'], ['', ''], ['3', '.3']).rows, 'A')).toBeNull();
    expect(pairs(table(of(['1', '.1'], ['', ''], ['3', '.3'], ['', '']), { type: 'tidy' }))).toEqual([['1', '.1'], ['3', '.3'], ['', '']]);
  });
});

describe('the draft', () => {
  afterEach(() => vi.unstubAllGlobals());
  function storage(start: Record<string, string> = {}) {
    const m = new Map(Object.entries(start));
    vi.stubGlobal('sessionStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) });
    return m;
  }
  const rows: Row[] = [{ v: '0.3', i: '0.1' }, { v: '', i: '' }];

  it('comes back after a reload', () => {
    storage();
    const setup = { ...blankSetup(), lengthCm: '80' };
    saveDraft({ setup, rows });
    expect(loadDraft()).toEqual({ setup, rows });
    const saved = { id: 'a', key: 'k', note: 'why' };
    saveDraft({ setup, rows, saved });
    expect(loadDraft()).toEqual({ setup, rows, saved });
  });

  it('is ignored when it is damaged, missing or blocked', () => {
    const m = storage();
    expect(loadDraft()).toBeNull();
    saveDraft({ setup: blankSetup(), rows });
    const key = [...m.keys()][0]!;
    for (const bad of ['{oops', '{}', '{"rows":[{"v":1}],"setup":{}}', 'null']) {
      m.set(key, bad);
      expect(loadDraft()).toBeNull();
    }
    vi.stubGlobal('sessionStorage', { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } });
    expect(loadDraft()).toBeNull();
    expect(() => saveDraft({ setup: blankSetup(), rows })).not.toThrow();
  });
});
