import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { Calibration, Sample } from '@airlab/contracts';
import { MOCK_CALIBRATION, mockSamples } from '@airlab/contracts';
import { analyseRun } from '../src/index';
import { analyseRunDetail } from '../src/analyseRun';
import { CAL, swing } from './helpers';

const main = (s: Sample[], cal: Calibration = CAL) => analyseRun(s, cal).mistakes[0]?.id ?? 'none';

describe('analyseRun on synthetic series', () => {
  it('clean 5° run: g close to 9.81, no mistakes', () => {
    const r = analyseRun(swing({ releaseDeg: 5 }), CAL);
    expect(r.cycles).toBe(10);
    expect(r.gCorrected).toBeCloseTo(9.81, 2);
    expect(r.mistakes).toEqual([]);
    expect(r.lostFraction).toBe(0);
  });

  it('45° release: measured g low, corrected g back near 9.81, strong wide_release', () => {
    const r = analyseRun(swing({ releaseDeg: 45 }), CAL);
    expect(r.gMeasured).toBeLessThan(9.2);
    expect(r.gCorrected).toBeCloseTo(9.81, 2);
    expect(r.theta0Deg).toBeCloseTo(45, 0);
    expect(r.biasPercent).toBeCloseTo(7.5, 0);
    expect(r.mistakes[0]!).toMatchObject({ id: 'wide_release', severity: 'strong' });
    expect(r.mistakes[0]!.value).toBeCloseTo(45, 0);
  });

  it('bob_lost when more than 10% of frames have no bob', () => {
    const s = swing({ releaseDeg: 5 }).map((x, i) => (i % 5 === 0 ? { ...x, found: false } : x));
    expect(main(s)).toBe('bob_lost');
  });

  it('a few lost frames do not fire bob_lost and still give g', () => {
    const s = swing({ releaseDeg: 5 }).map((x, i) => (i % 20 === 0 ? { ...x, found: false } : x));
    const r = analyseRun(s, CAL);
    expect(r.mistakes).toEqual([]);
    expect(r.gCorrected).toBeCloseTo(9.81, 1);
  });

  it('too_few when stopped after 3 swings', () => {
    expect(main(swing({ releaseDeg: 5, seconds: 7 }))).toBe('too_few');
  });

  it('out_of_plane when the radius wobbles', () => {
    expect(main(swing({ releaseDeg: 5, wobble: 0.05 }))).toBe('out_of_plane');
  });

  it('length_suspect when the typed length is 10 cm too long', () => {
    expect(main(swing({ releaseDeg: 5 }), { ...CAL, lengthM: 1.1 })).toBe('length_suspect');
  });

  it('keeps the release angle (first two half-swings) apart from θ₀ (mean peak)', () => {
    // Swing dies down: release 30°, later peaks smaller.
    const s = swing({ releaseDeg: 30 }).map((x) => {
      const k = Math.exp(-x.t / 20);
      return { ...x, x: CAL.pivot.x + (x.x - CAL.pivot.x) * k };
    });
    const d = analyseRunDetail(s, CAL);
    expect(d.releaseDeg!).toBeGreaterThan(d.theta0Deg);
  });

  it('handles no samples and no swings without NaN', () => {
    for (const s of [[], swing({ releaseDeg: 5, seconds: 0.5 })]) {
      const r = analyseRun(s, CAL);
      for (const v of Object.values(r)) if (typeof v === 'number') expect(Number.isFinite(v)).toBe(true);
      expect(r.mistakes.map((m) => m.id)).toContain('too_few');
    }
  });

  it('the contracts mock series gives a strong wide release', () => {
    const r = analyseRun(mockSamples(), MOCK_CALIBRATION);
    expect(r.mistakes[0]!.id).toBe('wide_release');
    expect(r.gCorrected).toBeCloseTo(9.78, 1);
  });

  it('runs under 200 ms on a 30 s series', () => {
    const s = swing({ releaseDeg: 20, lengthM: 3, seconds: 30 });
    const t0 = performance.now();
    analyseRun(s, CAL);
    expect(performance.now() - t0).toBeLessThan(200);
  });
});

type Fixture = {
  name: string;
  calibration: Calibration;
  expected: {
    periodS: number | null; cycles: number; releaseDeg: number | null; theta0Deg: number | null;
    gMeasured: number | null; gCorrected: number | null; gUncertainty: number | null; mainMistake: string; mistakes: string[];
  };
  samples: [number, number, number, 0 | 1][];
};

const dir = join(__dirname, 'fixtures');
const fixtures: Fixture[] = readdirSync(dir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf-8')));

describe('analyseRun matches the Python reference (analysis/export_fixtures.py)', () => {
  it('has fixtures', () => expect(fixtures.length).toBeGreaterThan(0));

  it.each(fixtures.map((f) => [f.name, f] as const))('%s', (_name, f) => {
    const samples: Sample[] = f.samples.map(([t, x, y, found]) => ({ t, x, y, found: found === 1 }));
    const d = analyseRunDetail(samples, f.calibration);
    const e = f.expected;
    expect(d.cycles).toBe(e.cycles);
    expect(d.mistakes.map((m) => m.id)).toEqual(e.mistakes);
    const close = (a: number, b: number | null) => expect(Math.abs(a / b! - 1)).toBeLessThan(0.005);
    close(d.gMeasured, e.gMeasured);
    close(d.gCorrected, e.gCorrected);
    // ± depends on swing-to-swing spread, so it gets a looser tolerance than g.
    expect(Math.abs(d.gUncertainty - (e.gUncertainty ?? 0))).toBeLessThan(0.002 + 0.02 * (e.gUncertainty ?? 0));
    close(d.periodS, e.periodS);
    close(d.releaseDeg!, e.releaseDeg);
    close(d.theta0Deg, e.theta0Deg);
  });
});
