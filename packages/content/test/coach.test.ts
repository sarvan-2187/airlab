import { describe, expect, it } from 'vitest';
import type { Lang } from '@airlab/contracts';
import { coachLine } from '../src/index';

const LANGS: Lang[] = ['en', 'hi', 'te', 'ta', 'kn'];

describe('coachLine', () => {
  it('has two different lines in every language, with none left in English', () => {
    const all = LANGS.flatMap((lang) => [coachLine('lower', lang), coachLine('ready', lang)]);
    expect(new Set(all).size).toBe(LANGS.length * 2);
  });

  it('is short enough to say while a student holds the bob', () => {
    for (const lang of LANGS) {
      for (const line of [coachLine('lower', lang), coachLine('ready', lang)]) {
        expect(line.split(' ').length).toBeLessThanOrEqual(7);
        expect(line).not.toContain('—');
      }
    }
  });

  it('names the Start button as the screen writes it', () => {
    for (const lang of LANGS) expect(coachLine('ready', lang)).toContain('Start');
  });
});
