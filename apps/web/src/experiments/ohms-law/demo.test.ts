import { describe, expect, it } from 'vitest';
import { analyseOhms } from '@airlab/physics/experiments/ohms-law';
import { AMMETER_MAX, NO_FAULTS, VOLTMETER_MAX, demoMeters, demoReading, demoRun, demoSetup, withFault } from './demo';
import type { DemoFaults, Fault } from './demo';
import { readSetup } from './wire';
import { readingsOf } from './table';
import type { Row } from './table';

function result(f: DemoFaults, rows: Row[] = demoRun(f)) {
  const s = readSetup(demoSetup(f));
  if (!s.ok) throw new Error(`demo setup: ${s.bad.join()}`);
  return analyseOhms(readingsOf(rows, 'A').readings, s.run.wire, s.run.lc);
}

describe('the demo circuit', () => {
  it('gives the book value for constantan, and no mistakes', () => {
    const r = result(NO_FAULTS);
    expect(r.mistakes).toEqual([]);
    expect(r.used).toBe(6);
    expect(Math.abs(r.diffPercent!)).toBeLessThan(4);
  });

  it.each([
    ['zero', 'not_through_origin'],
    ['misread', 'outlier'],
    ['diameter', 'rho_suspect'],
    ['heating', 'heating'],
    ['few', 'too_few'],
  ] as Array<[Fault, string]>)('%s shows %s first', (fault, rule) => {
    expect(result(withFault(NO_FAULTS, fault, true)).mistakes[0]?.id).toBe(rule);
  });

  it('shows narrow_range when the slider hardly moves', () => {
    const rows = [0.6, 0.66, 0.72, 0.78, 0.84, 0.9].map((s, k) => demoReading(s, k, NO_FAULTS));
    expect(result(NO_FAULTS, rows).mistakes[0]?.id).toBe('narrow_range');
  });

  it('blames nobody for a careful run anywhere on the slider', () => {
    for (let start = 0; start <= 0.1; start += 0.01) {
      const rows = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => demoReading(start + ((1 - start) * k) / 7, k, NO_FAULTS));
      expect(result(NO_FAULTS, rows).mistakes).toEqual([]);
    }
  });

  it('keeps both needles on their scales', () => {
    const all: DemoFaults = { zero: true, misread: true, diameter: false, heating: true, few: true };
    for (const f of [NO_FAULTS, all]) for (let s = 0; s <= 1; s += 0.05) {
      const m = demoMeters(s, f);
      expect(m.i).toBeLessThanOrEqual(AMMETER_MAX);
      expect(m.v).toBeLessThanOrEqual(VOLTMETER_MAX);
      expect(Math.min(m.i, m.v)).toBeGreaterThan(0);
    }
  });

  it('has one wire at a time', () => {
    const f = withFault(withFault(NO_FAULTS, 'diameter', true), 'heating', true);
    expect(f).toMatchObject({ diameter: false, heating: true });
    expect(withFault(f, 'diameter', true)).toMatchObject({ diameter: true, heating: false });
    expect(withFault(f, 'zero', true)).toMatchObject({ zero: true, heating: false });
    expect(withFault(withFault(NO_FAULTS, 'zero', true), 'heating', true).zero).toBe(false);
  });
});
