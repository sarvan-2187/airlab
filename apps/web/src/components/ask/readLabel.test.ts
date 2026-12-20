import { describe, expect, it } from 'vitest';
import { readLabel } from './readLabel';

describe('Ask AirLab read-aloud label', () => {
  it('says plainly when a Telugu student will hear English', () => {
    expect(readLabel({ speech: { text: 'x', lang: 'en' } }, 'te')).toBe('Read it aloud in English');
  });

  it('is the plain label when the voice matches the student', () => {
    expect(readLabel({ speech: { text: 'x', lang: 'te' } }, 'te')).toBe('Read it aloud');
    expect(readLabel({ speech: { text: 'x', lang: 'en' } }, 'en')).toBe('Read it aloud');
  });
});
