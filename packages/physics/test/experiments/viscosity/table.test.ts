import { expect, it } from 'vitest';
import { tableEta } from '../../../src/experiments/viscosity';

it('reads Segur and Oberstar Table V in Pa s', () => {
  expect(tableEta('glycerine', 100, 30)).toBe(0.612);
  expect(tableEta('glycerine', 98, 20)).toBe(0.939);
  expect(tableEta('glycerine', 95, 40)).toBe(0.121);
});
it('interpolates ln η in both dimensions including the missing 96% row', () => {
  expect(tableEta('glycerine', 96, 25)).toBeCloseTo((.523*.237*.765*.340)**.25, 10);
});
it('does not extrapolate or assign honey a reference', () => {
  expect(tableEta('honey',100,30)).toBeNull();
  expect(tableEta('glycerine',90,30)).toBeNull();
  expect(tableEta('glycerine',100,41)).toBeNull();
  expect(tableEta('castor',100,27)).toBe(.65);
  expect(tableEta('castor',100,30)).toBeNull();
});
