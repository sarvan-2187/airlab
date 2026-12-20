import {expect,it} from 'vitest';
import {bridgeCm,point,displacement,pulse} from './model3d';

it('maps the moving bridge through the rotated camera',()=>{
  for(const yaw of [-.55,0,.48]) for(const pitch of [.2,.8]){
    const view={yaw,pitch};
    for(const l of [10,30,45,90,100]) expect(bridgeCm(point(l,0,0,view).x,view)).toBe(l);
    expect(bridgeCm(-200,view)).toBe(10);
    expect(bridgeCm(700,view)).toBe(100);
  }
});
it('holds nodes at both bridges and at the centre for the harmonic',()=>{
  for(const n of [1,2] as const){
    expect(displacement(0,n,0)).toBe(0);
    expect(displacement(1,n,0)).toBeCloseTo(0);
  }
  expect(displacement(.5,2,0)).toBeCloseTo(0);
  expect(displacement(.5,1,0)).toBeGreaterThan(0);
  expect(Math.abs(displacement(.5,1,1))).toBeLessThan(.5);
  expect(displacement(.5,1,2)).toBe(0);
});
it('keeps vibration optional and only ticks at a new mark',()=>{
  expect(pulse(40,40,true)).toBe(0);
  expect(pulse(39,40,false)).toBe(0);
  expect(pulse(39,40,true)).toBeGreaterThan(pulse(38,39,true));
});
