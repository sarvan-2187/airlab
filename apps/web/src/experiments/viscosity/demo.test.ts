import {it, expect} from 'vitest';
import {demoDefaults,runDemo} from './demo';

it('recovers the preset from tracked pixels for three balls',()=>{
  const result=runDemo(demoDefaults);
  expect(result.rows).toHaveLength(3);
  expect(result.eta).toBeCloseTo(.612,2);
  expect(result.mistakes).toEqual([]);
  expect(result.drops[0]!.length).toBeGreaterThan(20);
});
it('tracks the changed diameter and viscosity',()=>{
  const result=runDemo({...demoDefaults,eta:.8,diameterM:.003});
  expect(result.eta).toBeCloseTo(.8,2);
  expect(result.speed).toBeLessThan(.011);
});
for(const [flag,id] of Object.entries({top:'not_terminal',big:'fast_fall',dim:'bead_lost',narrow:'wall_too_close',bubble:'spread'})){
  it('diagnoses '+flag,()=>{
    const result=runDemo({...demoDefaults,[flag]:true});
    expect(result.mistakes[0]?.id).toBe(id);
    if(flag==='dim') expect(result.rows[0]!.lostFraction).toBeGreaterThan(.1);
  });
}
it('reports too few beads',()=>{
  expect(runDemo({...demoDefaults,count:2}).mistakes[0]?.id).toBe('too_few_beads');
});
