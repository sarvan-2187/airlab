import { expect, it } from 'vitest';
import { toDropSamples } from '../../../src/experiments/viscosity';

const top = { x: 10, y: 30 };
it('maps 300 px to 0.15 m, keeps timestamps and missed frames', () => {
  const samples = toDropSamples([{ ...top, t: 1, found: true },
    { x: 32, y: 330, t: 2, found: true }, { t: 2.1, found: false }],
    [top, { x: 10, y: 330 }], .15);
  expect(samples).toEqual([{ t: 1, y: 0, found: true }, { t: 2, y: .15, found: true }, { t: 2.1, y: 0, found: false }]);
});
it('projects onto tilted ruler marks and preserves signed distance', () => {
  const [a, b] = toDropSamples([{ x: 80, y: 165, found: true, t: 3 },
    { x: -80, y: -90, found: true, t: 4 }], [top, { x: 190, y: 270 }], .15);
  expect(a?.y).toBeCloseTo(.075);
  expect(b?.y).toBeCloseTo(-.075);
});
it('rejects an undefined scale', () => {
  expect(() => toDropSamples([], [top, top], .15)).toThrow();
  expect(() => toDropSamples([], [top, {x: 30,y: 50}], 0)).toThrow();
});
