import { describe, expect, it } from 'vitest';
import { mockRunResult } from '@airlab/contracts/mocks';
import { springNarration, workingNarration } from '../src/narration';
import { workingSteps } from '../src/working';

describe('workingNarration', () => {
  it('has one spoken line per working step plus the gap from 9.78', () => {
    const r = mockRunResult();
    expect(workingNarration(r, 1)).toHaveLength(workingSteps(r, 1).length + 1);
  });
  it('says the corrected g from the run', () => {
    const r = mockRunResult();
    expect(workingNarration(r, 1)[5]).toContain(r.gCorrected.toFixed(2));
  });
  it('is empty with no full swing', () => expect(workingNarration({ ...mockRunResult(), cycles: 0 }, 1)).toEqual([]));
});

describe('springNarration', () => {
  it('has four lines and says k', () => {
    const lines = springNarration({ cycles: 10, periodS: 0.628, massKg: 0.2, springMassKg: 0, k: 20 });
    expect(lines).toHaveLength(4);
    expect(lines[3]).toContain('20.0 newtons per metre');
  });
});
