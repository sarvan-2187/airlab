import { describe, expect, it } from 'vitest';
import { completeRows, parseReading } from './readings';

const col = { key: 'v', label: 'V', unit: 'V', min: 0, max: 10 };

describe('parseReading', () => {
  it('reads plain and comma decimals', () => {
    expect(parseReading('2.5', col)).toEqual({ ok: true, value: 2.5 });
    expect(parseReading(' 2,5 ', col)).toEqual({ ok: true, value: 2.5 });
    expect(parseReading('.5', col)).toEqual({ ok: true, value: 0.5 });
  });
  it('says why a reading is refused', () => {
    expect(parseReading('', col)).toEqual({ ok: false, reason: 'empty' });
    expect(parseReading('2.5V', col)).toEqual({ ok: false, reason: 'not_number' });
    expect(parseReading('1e3', col)).toEqual({ ok: false, reason: 'not_number' });
    expect(parseReading('11', col)).toEqual({ ok: false, reason: 'out_of_range' });
    expect(parseReading('-1', col)).toEqual({ ok: false, reason: 'out_of_range' });
  });
});

describe('completeRows', () => {
  it('keeps only rows where every column reads', () => {
    const cols = [col, { ...col, key: 'i', label: 'I', unit: 'A' }];
    expect(completeRows(cols, [{ v: '1', i: '0.1' }, { v: '2', i: '' }, { v: 'x', i: '1' }])).toEqual([{ v: 1, i: 0.1 }]);
  });
});
