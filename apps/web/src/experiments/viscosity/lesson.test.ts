import {expect,it} from 'vitest';
import {runDemo,demoDefaults} from './demo';
import {lesson} from './lesson';

const r=runDemo({...demoDefaults,bubble:true});
for(const lang of ['en','hi','te','ta','kn'] as const){
  it('teaches six steps and records each bead in '+lang,()=>{
    const b=lesson(r,lang);
    expect(b.poses).toEqual([1,2,3,4,5,7]);
    expect(b.steps).toHaveLength(6);
    expect(b.narration.every(x=>x.length>5)).toBe(true);
    expect(b.steps[4]!.line).toContain('1261');
    expect(b.content.result).toContain(r.eta.toPrecision(3));
    expect(b.content.table.rows).toHaveLength(3);
    expect(b.content.precautions.length).toBeGreaterThanOrEqual(3);
    expect(b.content.errors.length).toBeGreaterThanOrEqual(2);
    expect(b.timing).toContain('linear(');
  });
}
