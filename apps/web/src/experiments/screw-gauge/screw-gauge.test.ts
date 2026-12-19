import { describe, expect, it } from 'vitest';
import { analyseScrewGauge } from '@airlab/physics/experiments/screw-gauge';
import { parseTable } from './App';
import { demoTable } from './demo';

function run(mistake: boolean) {
  const d = demoTable(mistake);
  const p = parseTable(d.gauge, d.rows);
  return analyseScrewGauge(p.trials, p.zeroErrorMm, p.lcMm ?? Number.NaN, p.setup);
}

describe('screw gauge demo, end to end', () => {
  it('the clean demo gives 0.75 mm with no mistakes', () => {
    const r = run(false);
    expect(r.meanMm).toBeCloseTo(0.75, 10);
    expect(r.decimals).toBe(2);
    expect(r.mistakes).toEqual([]);
    expect(r.rows.every((x) => x.readingOk && x.correctedOk)).toBe(true);
  });

  it('the mistake demo catches the zero error sign and still gives the right value', () => {
    const r = run(true);
    expect(r.mistakes[0]?.id).toBe('zero_error_sign');
    expect(r.meanMm).toBeCloseTo(0.75, 10);
    expect(r.rows.every((x) => x.correctedOk === false)).toBe(true);
  });

  it('leaves out rows without both PSR and CSR, and reads the least count from the pitch when it is blank', () => {
    const p = parseTable({ pitch: '0.5', divisions: '50' }, [{ psr: '1', csr: '10' }, { psr: '1' }, {}]);
    expect(p.trials).toHaveLength(1);
    expect(p.lcMm).toBeCloseTo(0.01, 12);
    expect(p.zeroErrorMm).toBe(0);
  });
});
