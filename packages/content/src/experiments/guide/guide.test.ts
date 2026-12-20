import { expect, it } from 'vitest';
import { guideFor } from './index';

for(const id of ['pendulum','spring','sonometer','ohms-law','vernier','screw-gauge','tangent-galvanometer','viscosity','resonance-tube'] as const) {
  it('opens three professor scenes without a saved run for '+id,()=>{
    const english=guideFor(id,'en');
    for(const lang of ['en','hi','te','ta','kn'] as const) {
      const {steps,poses,narration}=guideFor(id,lang);
      expect(poses).toEqual([1,3,7]);
      expect(steps).toHaveLength(3);
      expect(narration).toHaveLength(3);
      steps.forEach(({line,label},i)=>{
        expect(line.length).toBeGreaterThan(0);
        expect(label.length).toBeGreaterThan(0);
        expect(narration[i]!.length).toBeGreaterThan(12);
        if(lang!=='en') expect(narration[i]).not.toBe(english.narration[i]);
      });
    }
  });
}
