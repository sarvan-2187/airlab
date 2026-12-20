import { describe, it, expect } from 'vitest';
import { mockRunResult } from '@airlab/contracts';
import { beginSession, finishTrial, sessionViva, stats } from './session';
import type { Session } from './session';

describe('Lab Coach session', () => {
  it('does not count duplicate callbacks or save camera samples', () => {
    const s = beginSession('one_length','en');
    const result = { ...mockRunResult(), mistakes: [], samples: ['private'] };
    const next = finishTrial(s, 'r1', result, 1);
    expect(finishTrial(next,'r1',result,1)).toBe(next);
    expect(next.readings).toEqual(['r1']);
    expect(s.readings).toEqual([]);
    expect(JSON.stringify(next)).not.toContain('private');
    expect(next.decisions.map(d => d.action)).toEqual(['log_reading','ask_reading']);
  });
  it('asks about the main issue, secondary issues and then general questions in every language', () => {
    let s = beginSession('one_length','hi');
    const result = mockRunResult();
    const mistakes = [{ id:'too_few' as const, severity:'warn' as const, value: 2 }, ...result.mistakes];
    s = finishTrial(s,'a',{ ...result, mistakes },1);
    s = finishTrial(s,'b',result,1);
    for (const lang of ['en','hi','te','ta','kn'] as const) {
      const questions = sessionViva(s, lang);
      expect([...new Set(questions.map(q => q.mistake))]).toEqual(['too_few','wide_release','none']);
      expect(questions.every(q => q.lang === lang)).toBe(true);
    }
    expect(s.decisions.every(d => d.source === 'rules')).toBe(true);
  });
  it('never logs a bad sixth trial and stops', () => {
    let s: Session = beginSession('one_length','ta');
    for (let i=0;i<6;i++) s = finishTrial(s, String(i), mockRunResult(), 1);
    expect(s.decisions.at(-1)?.action).toBe('start_viva');
    expect(stats(s).readings).toEqual([]);
  });
});

it('uses only permitted model choices and keeps the rule on invalid output', async () => {
  const { refineDecision, approvedCoachModel } = await import('./session');
  expect(approvedCoachModel()).toBeUndefined();
  const r = { ...mockRunResult(), mistakes: [] };
  let s = beginSession('one_length','en');
  for (const id of ['1','2','3']) s = finishTrial(s,id,r,1);
  expect(await refineDecision(s,r,async () => 'junk')).toBe(s);
  const changed = await refineDecision(s,r,async () => '{"action":"ask_reading","say":"Try once more."}');
  expect(changed.decisions.at(-1)).toMatchObject({ source:'model', action:'ask_reading' });
  expect(s.decisions.at(-1)?.action).toBe('start_viva');
});
