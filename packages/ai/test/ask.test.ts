import { describe, expect, it } from 'vitest';
import { mockRunResult } from '@airlab/contracts';
import type { RunResult } from '@airlab/contracts';
import { askAirLab, route } from '../src';
import type { AskContext } from '../src';
import { experimentIn } from '../src/agent';

const CASES: Record<string, string[]> = {
  why: [
    'Why is my g low?', 'why is g so high', 'what went wrong', 'my answer is wrong', 'is there a mistake', 'why',
    'the value is too small, why', 'मेरा g कम क्यों आया?', 'యిది ఎందుకు తప్పు?', 'నా రీడింగ్ ఎందుకు తప్పు?', 'என் g ஏன் குறைவாக உள்ளது?',
    'ಏಕೆ g ಕಡಿಮೆ ಬಂತು?', 'பிழை என்ன', 'ಯಾಕೆ ತಪ್ಪು',
  ],
  next: [
    'What should I do next?', 'what now', 'how do I improve', 'how to fix it', 'any advice', 'give me a tip', 'what do i do',
    'next step please', 'how can i do better', 'अब क्या करूँ', 'आगे क्या', 'తర్వాత ఏమి చేయాలి', 'இப்போது என்ன செய்ய வேண்டும்', 'ಮುಂದೆ ಏನು ಮಾಡಬೇಕು',
  ],
  result: [
    'What is my g?', 'what did I get', 'show my result', 'how did I do', 'my last run', 'compare my last two runs', 'my period',
    'what value did i get', 'show the numbers', 'my k', 'मेरा परिणाम', 'నా ఫలితం', 'என் முடிவு', 'ನನ್ನ ಫಲಿತಾಂಶ',
  ],
  theory: [
    'Explain the time period', 'what is the formula', 'explain the theory', 'how does the correction work', 'what is agm', 'explain',
    'meaning of the period', 'derive the formula', 'what is a time period', 'explain the concept', 'सूत्र समझाओ', 'సూత్రం వివరించండి',
    'சூத்திரம் விளக்கவும்', 'ಸೂತ್ರ ವಿವರಿಸಿ',
  ],
  apparatus: [
    'What apparatus do I need?', 'what equipment', 'what do i need for the spring', 'materials list', 'things needed', 'can i do it at home',
    'which instruments', 'apparatus for the pendulum', 'what do i need', 'equipment please', 'कौन से उपकरण', 'పరికరాలు ఏమిటి', 'என்ன கருவிகள்', 'ಯಾವ ಉಪಕರಣ',
  ],
  viva: [
    'Open the viva', 'start the viva', 'quiz me', 'test me', 'ask me questions', 'viva please', 'take me to the viva', 'i want the viva',
    'begin viva', 'viva time', 'वाइवा शुरू करो', 'వైవా మొదలు', 'வைவா தொடங்கு', 'ವೈವಾ ಪ್ರಾರಂಭಿಸಿ',
  ],
  record: [
    'Open the record', 'show the practical record', 'my write up', 'the observation table', 'open my notebook', 'record please',
    'take me to the record', 'journal', 'practical record', 'show record', 'रिकॉर्ड खोलो', 'రికార్డు చూపించు', 'பதிவேடு காட்டு', 'ರೆಕಾರ್ಡ್ ತೋರಿಸು',
  ],
  demo: [
    'Start the spring demo', 'show me the demo', 'demo please', 'run a simulation', 'try without apparatus', 'i have no apparatus',
    'simulate the pendulum', 'open the demo', 'pendulum demo', 'demo', 'डेमो चलाओ', 'డెమో చూపించు', 'டெமோ காட்டு', 'ಡೆಮೊ ತೋರಿಸು',
  ],
};

describe('route', () => {
  for (const [intent, phrases] of Object.entries(CASES)) {
    it(`finds "${intent}" in every phrase`, () => {
      for (const p of phrases) expect([p, route(p).intent]).toEqual([p, intent]);
    });
  }
  it('gives no intent for small talk', () => {
    expect(route('hello there').intent).toBeNull();
  });
  it('matches Latin phrases only at the start of a word', () => {
    expect(route('below the pivot').intent).not.toBe('why');
    expect(route('a lower g').intent).toBe('why');
  });
  it('finds the experiment by name, in any language', () => {
    expect(experimentIn('Start the spring demo')).toBe('spring');
    expect(experimentIn('लोलक का सूत्र')).toBe('pendulum');
    expect(experimentIn('What apparatus do I need for the sonometer?')).toBe('sonometer');
    expect(experimentIn('my g is low')).toBeUndefined();
  });
});

const wide = mockRunResult();
const spring = { periodS: 0.8, massKg: 0.2, springMassKg: 0, k: 12.3, kError: 0.2, kNoSpringMass: 12.3, cycles: 10, mistakes: [{ id: 'sideways' as const }] };
const withRuns: AskContext = { lang: 'en', pendulum: { result: wide, demo: true }, spring: { result: spring, demo: false }, latest: 'pendulum' };
const empty: AskContext = { lang: 'en' };

describe('askAirLab on the Basic tier (no model)', () => {
  it('explains a low g with the run’s own numbers', () => {
    const main = wide.mistakes[0];
    expect(main?.id).toBe('wide_release');
    const r = askAirLab('Why is my g low?', withRuns);
    expect(r.intent).toBe('why');
    expect(r.text).toContain(`${Math.round(main!.value)}°`);
    expect(r.text).toContain(wide.gCorrected.toFixed(2));
    expect(r.lines).toEqual(['Release the bob below 10° next time.']);
    expect(r.actions.map((a) => a.kind)).toEqual(['viva']);
    expect(r.source).toBe('rules');
  });

  it('answers in the student’s language too, from the translated feedback', () => {
    const r = askAirLab('मेरा g कम क्यों आया?', { ...withRuns, lang: 'hi' });
    expect(r.local).toBeTruthy();
    expect(r.speech.lang).toBe('hi');
    expect(r.speech.text).toBe(r.local);
  });

  it('answers a Hindi question in Hindi even when the app is set to English', () => {
    const r = askAirLab('मेरा g कम क्यों आया?', withRuns);
    expect(r.local).toBeTruthy();
    expect(r.speech.lang).toBe('hi');
    expect(askAirLab('why is my g low', withRuns).local).toBeUndefined();
  });

  it('gives the next step from the rules', () => {
    const r = askAirLab('What should I do next?', withRuns);
    expect(r.lines[0]).toBe('Release the bob below 10° next time.');
    const clean = askAirLab('What should I do next?', { ...withRuns, pendulum: { result: { ...wide, mistakes: [] } as RunResult, demo: false } });
    expect(clean.actions.map((a) => a.kind)).toEqual(['viva']);
  });

  it('explains the time period from the theory cards, with the others as chips', () => {
    const r = askAirLab('Explain the time period', withRuns);
    expect(r.intent).toBe('theory');
    expect(r.lines[0]).toContain('T = 2π√(L/g)');
    expect(r.chips.length).toBeGreaterThan(0);
    const chip = r.chips[0]!;
    const next = askAirLab(chip, withRuns);
    expect(next.text).toBe(chip.label);
  });

  it('picks the card a specific question is about', () => {
    expect(askAirLab('how does the correction work', withRuns).text).toBe('Why a wide release gives low g');
    expect(askAirLab('explain the swings count', withRuns).text).toBe('Why time 10 swings');
  });

  it('starts the spring demo at once, for the app to undo', () => {
    const r = askAirLab('Start the spring demo', empty);
    expect(r.navigate).toMatchObject({ kind: 'demo', experiment: 'spring' });
    expect(r.text).toBe('Starting the spring demo.');
  });

  it('shows the last run’s numbers unchanged for "compare my last two runs"', () => {
    const r = askAirLab('Compare my last two runs', withRuns);
    expect(r.intent).toBe('result');
    expect(r.text).toBe('Your last pendulum run (demo)');
    expect(r.lines).toContain(`g after the angle correction: ${wide.gCorrected.toFixed(2)} m/s²`);
  });

  it('opens the viva for the run on screen', () => {
    const r = askAirLab('Open the viva', { ...withRuns, focus: 'spring' });
    expect(r.navigate).toMatchObject({ kind: 'viva', experiment: 'spring' });
  });

  it('says a coming-soon experiment is not in AirLab yet', () => {
    const r = askAirLab('What apparatus do I need for the sonometer?', withRuns);
    expect(r.text).toBe('The sonometer is not in AirLab yet. It is coming soon.');
    expect(r.navigate).toBeUndefined();
  });

  it('answers a Telugu question about a wrong reading with the spring advice in Telugu', () => {
    const r = askAirLab('నా రీడింగ్ ఎందుకు తప్పు?', { ...withRuns, lang: 'te', latest: 'spring' });
    expect(r.intent).toBe('why');
    expect(r.text).toContain('12.3 N/m');
    expect(r.local).toBeTruthy();
    expect(r.local).not.toBe('Pull straight down and let go gently.');
  });

  it('works with no run: suggests the demo instead of inventing numbers', () => {
    const r = askAirLab('Why is my g low?', empty);
    expect(r.text).toBe('There is no pendulum run yet. Try the demo first: it takes about 30 s.');
    expect(r.actions.map((a) => a.kind)).toEqual(['demo']);
    expect(r.text).not.toMatch(/\d+\.\d/);
  });

  it('never navigates to a viva or record without a run', () => {
    expect(askAirLab('Open the viva', empty).navigate).toBeUndefined();
    expect(askAirLab('Open the record', empty).navigate).toBeUndefined();
  });

  it('falls back to help with chips', () => {
    const r = askAirLab('hello', withRuns);
    expect(r.intent).toBe('help');
    expect(r.text).toBe('I can help with your run, the theory or the viva. Try one of these.');
    expect(r.chips.map((c) => c.intent)).toEqual(['why', 'next', 'viva', 'theory']);
  });

  it('lists apparatus with home swaps', () => {
    const r = askAirLab('What do I need for the spring?', withRuns);
    expect(r.lines[0]).toMatch(/at home: /);
  });
});
