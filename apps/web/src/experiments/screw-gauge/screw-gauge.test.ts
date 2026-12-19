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

import { checkTrial } from '@airlab/physics/experiments/screw-gauge';
import { DIVISIONS, LC_MM, newRound, shownReading } from './Practice';

describe('drawn screw gauge', () => {
  it('least count is 0.01 mm for pitch 0.5 mm and 50 divisions', () => {
    expect(LC_MM).toBeCloseTo(0.01, 12);
    expect(DIVISIONS).toBe(50);
  });

  it('rounds stay inside 0.40 to 2.60 mm and −5 to +5 divisions', () => {
    for (const r of [0, 0.5, 0.999].map((v) => newRound(() => v))) {
      expect(r.wireDiv).toBeGreaterThanOrEqual(40);
      expect(r.wireDiv).toBeLessThanOrEqual(260);
      expect(Math.abs(r.zeroDiv)).toBeLessThanOrEqual(5);
    }
  });

  it('a negative zero error shows as 47 on the circular scale with the screw closed', () => {
    expect(shownReading(0, -3)).toEqual({ psrMm: -0.5, csrDiv: 47, shownDiv: -3 });
    expect(shownReading(0, 4)).toEqual({ psrMm: 0, csrDiv: 4, shownDiv: 4 });
  });

  it('reading what the drawing shows, with the zero error subtracted, gives the wire back', () => {
    const round = { wireDiv: 178, zeroDiv: -3 };
    const s = shownReading(round.wireDiv, round.zeroDiv); // 175 div: PSR 1.5 mm, CSR 25
    expect(s).toEqual({ psrMm: 1.5, csrDiv: 25, shownDiv: 175 });
    const ze = round.zeroDiv * LC_MM;
    const corrected = s.psrMm + s.csrDiv * LC_MM - ze;
    expect(corrected).toBeCloseTo(1.78, 10);
    const c = checkTrial({ zeroErrorMm: ze, psrMm: s.psrMm, csrDiv: s.csrDiv, correctedMm: 1.78 }, { lcMm: LC_MM, zeroErrorMm: ze, psrMm: s.psrMm, csrDiv: s.csrDiv });
    expect(c.first).toBeNull();
  });
});
