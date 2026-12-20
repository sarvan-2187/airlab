import {it,expect} from 'vitest';
import {measure,defaults,type Marks} from '@airlab/physics/experiments/viscosity';
import {session} from './session';

const marks:Marks=[{x:100,y:30},{x:100,y:210}];
it('waits for removal, tracks three falls on the media clock and ignores the bottom',()=>{
  const s=session(marks,.15);
  const hit=(y:number)=>({x:144,y});
  s.frame(0,hit(40));
  expect(s.path).toHaveLength(0);
  s.frame(.1,null);
  for(let n=0;n<3;n++){
    const t=1+n*11;
    s.frame(t-.1,hit(230));
    for(let i=0;i<=300;i++) s.frame(t+i/30,hit(20+Math.round(i*.66)));
    for(let i=1;i<=8;i++) s.frame(t+10+i/30,null);
    expect(s.drops.length).toBe(n+1);
  }
  expect(s.done).toBe(true);
  const r=measure(defaults,s.drops);
  expect(r.speed).toBeCloseTo(.0165,3);
  expect(r.mistakes).toEqual([]);
});
it('keeps intermittent misses and rejects an exit near the top',()=>{
  const s=session(marks,.15);
  s.frame(0,null);
  for(let i=0;i<16;i++) s.frame(.1+i/30,i===6?null:{x:125,y:20+i*2});
  expect(s.path.filter(p=>!p.found)).toHaveLength(1);
  s.frame(1,null);
  s.frame(2,null);
  expect(s.lost).toBe(true);
  expect(s.drops.length).toBe(0);
});
it('stops after 60 seconds even without a sighting',()=>{
  const s=session(marks,.15);
  s.frame(1,null);s.frame(61,null);
  expect(s.done).toBe(true);
});
