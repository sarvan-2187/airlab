import { describe, expect, it } from 'vitest';
import { analyseTangent } from '@airlab/physics/experiments/tangent-galvanometer';
import { createNeedleReader, angleFrom } from '../../tracking/needle';
import { DEMO_BH_T, DEMO_COIL, DEMO_PIVOT, DEMO_TIP, FAULTS, NO_FAULTS, demoFrame, demoRun, restingDeg, swing } from './demo';
import { measured } from './session';

const result = (faults = NO_FAULTS) => {
  const m = measured(demoRun(faults));
  return analyseTangent(m.readings, DEMO_COIL, { ...m, expectedT: DEMO_BH_T });
};

describe('the demo', () => {
  it('gives back the field it was set to, through the real needle reader', () => {
    const r = result();
    expect(r.rows).toHaveLength(4);
    expect(Math.abs(r.diffPercent!)).toBeLessThan(1.5);
    expect(r.mistakes).toEqual([]);
  });
  it.each([
    ['dim', 'needle_lost'],
    ['meridian', 'not_in_meridian'],
    ['strong', 'angle_out_of_range'],
    ['bumped', 'zero_drift'],
    ['few', 'too_few'],
    ['iron', 'bh_suspect'],
  ] as const)('%s makes %s the main mistake', (fault, id) => {
    expect(result({ ...NO_FAULTS, [fault]: true }).mistakes[0]?.id).toBe(id);
  });
  it('has a toggle for every rule', () => expect(FAULTS).toHaveLength(6));
  it('draws a needle the reader can follow all the way round', () => {
    const r = createNeedleReader(240, 240);
    expect(r.pick(demoFrame(0), DEMO_PIVOT, DEMO_TIP)).toBe(true);
    for (let deg = -90; deg <= 90; deg += 9) expect(Math.abs(angleFrom(DEMO_PIVOT, r.read(demoFrame(deg))!, deg))).toBeLessThan(0.5);
  });
  it('settles where the tangent law says, within 5 seconds', () => {
    const to = restingDeg(0.1, NO_FAULTS);
    let n = { deg: 0, speed: 0 };
    let overshot = false;
    for (let k = 0; k < 150; k++) {
      n = swing(n, to, 1 / 30);
      overshot ||= n.deg > to + 2;
    }
    expect(overshot).toBe(true);
    expect(n.deg).toBeCloseTo(to, 0);
    expect(to).toBeGreaterThan(40);
  });
});
