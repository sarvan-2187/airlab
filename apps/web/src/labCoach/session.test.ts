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

describe('what the coach says', () => {
  it('explains a redo in the first person with the engine figure, then logs clean trials', async () => {
    const { coachLines, liveTip, progress } = await import('./session');
    let s = beginSession('one_length', 'en');
    expect(liveTip(s)).toBe('Start your first trial. I will check it when you stop.');
    const wide = mockRunResult();
    s = finishTrial(s, 'w', wide, 1);
    const redo = coachLines(s)!;
    expect(redo.lines).toEqual(['I am asking you to repeat trial 1.']);
    expect(redo.why).toBe('Wide release · ' + wide.mistakes[0]!.value.toFixed(1) + '°');
    expect(redo.advice).toBeTruthy();
    expect(liveTip(s)).toBe(redo.advice);
    expect(progress(s)).toMatchObject({ trial: 'Trial 2 of 6', readings: '0 of 3 readings', logged: 0, needed: 3 });

    const clean = { ...mockRunResult(), mistakes: [] };
    s = finishTrial(s, 'c1', clean, 1);
    expect(coachLines(s)!.lines).toEqual(['Trial 2 looks clean, so I added it to your table.', 'I need one more reading.']);
    expect(coachLines(s)!.why).toBe('Readings logged 1/3');
    s = finishTrial(s, 'c2', clean, 1);
    s = finishTrial(s, 'c3', clean, 1);
    const done = coachLines(s)!;
    expect(done.lines.at(-1)).toBe('Your readings agree, so you are ready for the viva.');
    expect(done.button.action).toBe('start_viva');
    expect(done.source).toBe('rules');
  });

  it('names the next length for the L–T² graph and says why', async () => {
    const { coachLines, liveTip } = await import('./session');
    let s = beginSession('lt2', 'en');
    s = finishTrial(s, 'a', { ...mockRunResult(), mistakes: [] }, 1);
    const said = coachLines(s)!;
    expect(said.lines[1]).toBe('For the next reading, set the string to 0.60 m.');
    expect(said.why).toBe('The graph needs lengths at least 0.40 m apart.');
    expect(liveTip(s)).toBe('For the next reading, set the string to 0.60 m.');
  });

  it('speaks the student\'s language', async () => {
    const { coachLines } = await import('./session');
    const s = finishTrial(beginSession('one_length', 'te'), 'w', mockRunResult(), 1);
    expect(coachLines(s)!.lines[0]).toBe('ప్రయత్నం 1 ని మళ్లీ చేయమని అడుగుతున్నాను.');
  });
});
