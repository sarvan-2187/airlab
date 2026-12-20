import { describe, it, expect } from 'vitest';
import { viscosityAgent as agent, viscosityT as t, viscosityVivaFor, issues, keys } from '../src/experiments/viscosity';

describe('Viscosity content', () => {
  it('has complete English interface copy', () => {
    for (const key of keys) expect(t(key)).toMatch(/^(?!.*(?:TODO|—)).+/);
  });
  for (const lang of ['en','hi','te','ta','kn'] as const) {
    it('covers the board topics and six rules in ' + lang, () => {
      expect(issues).toHaveLength(6);
      for (const id of ['none', ...issues]) {
        const qs = viscosityVivaFor(id,lang);
        expect(qs.length).toBeGreaterThanOrEqual(id === 'none' ? 3 : 2);
        for (const q of qs) {
          expect(q.lang).toBe(lang);
          expect(q.options[q.correct]).toBeTruthy();
          expect(new Set(q.options).size).toBe(3);
          expect(q.reason.length).toBeGreaterThan(4);
          expect(q.mistake).toBe(id);
          if (lang !== 'en') expect(q.question).not.toBe(viscosityVivaFor(id,'en').find(x => x.id === q.id)?.question);
        }
      }
      expect(agent.apparatus(lang).every(x=>x.home)).toBe(true);
      expect(agent.theory(lang).length).toBeGreaterThan(2);
      const r = {eta:.612, error:.02, speed:.018, reynolds:.15, mistakes:[{id:'spread'}]};
      expect(agent.facts(r,lang)[0]?.value).toBe(.612);
      expect(agent.nextSteps(r,lang)[0]?.id).toBe('spread');
    });
  }
});
