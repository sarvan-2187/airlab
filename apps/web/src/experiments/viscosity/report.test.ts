import {it,expect} from 'vitest';
import {measure,defaults} from '@airlab/physics/experiments/viscosity';
import {runDemo,demoDefaults} from './demo';
import {report,entry,sci} from './report';

it('saves measured data, comparison and five board columns',()=>{
  const r=runDemo(demoDefaults);
  const b=report(r,'en');
  expect(b.table.rows).toHaveLength(3);
  expect(b.table.head).toHaveLength(5);
  expect(b.table.rows[0]![4]).toBe('0.612');
  expect(b.working.some(x=>x.line.includes('1261'))).toBe(true);
  expect(b.result).toContain('6.12');
  expect(r.difference).toBeCloseTo(0,1);
  const row=entry(r,'hi',true);
  expect(row.demo).toBe(true);
  expect(row.lang).toBe('hi');
  expect(row.result).toEqual(r);
  expect(row.headline).toContain('0.612');
});
it('never reports a failed fit as a zero viscosity or compares honey',()=>{
  const r=measure({...defaults,liquid:'honey'},[[]]);
  expect(r.ref).toBeNull();
  expect(r.difference).toBeNull();
  expect(report(r,'en').table.rows[0]![4]).toBe('–');
  expect(report(r,'en').result).not.toContain('0.000');
});
it('writes r squared as a power of ten',()=>{
  expect(sci(4e-6)).toBe('4.00 × 10⁻⁶');
  expect(report(runDemo(demoDefaults),'en').working[1]!.line).toBe('r² = 4.00 × 10⁻⁶ m²');
});
it('uses the actual estimate for the wall calculation only',()=>{
  const r=runDemo({...demoDefaults,narrow:true});
  expect(r.etaWallCorrected).toBeLessThan(r.eta);
  expect(entry(r,'en',true).mainMistake).toBe('wall_too_close');
});
