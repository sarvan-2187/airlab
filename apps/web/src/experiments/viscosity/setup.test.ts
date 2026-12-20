import {it,expect} from 'vitest';
import {preflight,defaults} from '@airlab/physics/experiments/viscosity';

it('predicts steady fall for glass, warns for steel and a narrow jar',()=>{
  const p=preflight(defaults);
  expect(p.speed).toBeCloseTo(.01765,4);
  expect(p.re).toBeCloseTo(.145,2);
  expect(p.ratio).toBe(12.5);
  expect(p.valid).toBe(true);
  expect(preflight({...defaults,diameterM:.005,ballDensity:7850}).fast).toBe(true);
  expect(preflight({...defaults,jarDiameterM:.025}).narrow).toBe(true);
});
it('keeps honey and dilute liquids usable without a reference',()=>{
  expect(preflight({...defaults,liquid:'honey'}).speed).toBeNull();
  expect(preflight({...defaults,purityPct:91}).re).toBeNull();
});
it('requires a sinking ball and all setup ranges',()=>{
  for(const bad of [{diameterM:.009},{ballDensity:1100},{liquidDensity:NaN},{jarDiameterM:.001},{tempC:9},{purityPct:101}])
    expect(preflight({...defaults,...bad}).valid).toBe(false);
});
