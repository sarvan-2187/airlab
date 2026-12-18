import { describe, expect, it } from 'vitest';
import { analyseRun } from '@airlab/physics';
import type { Sample } from '@airlab/contracts';
import { figure, measured, plusMinus, signed } from './format';

describe('plusMinus', () => {
  it('rounds up', () => expect(plusMinus(0.0213)).toBe('0.03'));
  it('keeps an exact value', () => expect(plusMinus(0.02)).toBe('0.02'));
  it('never shows zero', () => expect(plusMinus(0)).toBe('0.01'));
});

describe('signed', () => {
  it('marks a rise', () => expect(signed(0.7)).toBe('+0.70'));
  it('marks a fall', () => expect(signed(-0.05)).toBe('−0.05'));
});

/** A swing of `seconds` at 30 fps, L = 1 m drawn 150 px long, from the pivot at (160, 20). */
function swing(seconds: number, amplitudeDeg: number): Sample[] {
  const out: Sample[] = [];
  const amp = (amplitudeDeg * Math.PI) / 180;
  for (let i = 0; i < seconds * 30; i++) {
    const t = i / 30;
    const th = amp * Math.cos((2 * Math.PI * t) / 2.006);
    out.push({ t, x: 160 + 150 * Math.sin(th), y: 20 + 150 * Math.cos(th), found: true });
  }
  return out;
}
const cal = { pivot: { x: 160, y: 20 }, lengthM: 1 };

describe('figures from the real analyseRun', () => {
  it('shows a dash, not 0.00, when no full swing was tracked', () => {
    const r = analyseRun(swing(1, 8), cal);
    expect(measured(r)).toBe(false);
    expect(r.mistakes[0]?.id).toBe('too_few');
    expect(figure(r.gCorrected, 2, measured(r))).toBe('–');
  });
  it('shows the number for a clean run', () => {
    const r = analyseRun(swing(22, 5), cal);
    expect(measured(r)).toBe(true);
    expect(Number(figure(r.gCorrected, 2, measured(r)))).toBeCloseTo(9.81, 1);
  });
  it('never prints NaN', () => expect(figure(NaN, 2, true)).toBe('–'));
});
