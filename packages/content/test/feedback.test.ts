import { describe, expect, it } from 'vitest';
import { mockRunResult } from '@airlab/contracts/mocks';
import type { Lang, MistakeId, RunResult } from '@airlab/contracts';
import { spokenFeedback } from '../src/index';

const LANGS: Lang[] = ['en', 'hi', 'te', 'ta', 'kn'];
const IDS: MistakeId[] = ['bob_lost', 'too_few', 'out_of_plane', 'wide_release', 'length_suspect'];
const VALUES: Record<MistakeId, number> = { bob_lost: 0.3, too_few: 3, out_of_plane: 0.08, wide_release: 45.2, length_suspect: 10.8 };

function withMain(id: MistakeId | null, cycles = 10): RunResult {
  const r = mockRunResult();
  return { ...r, cycles, gCorrected: 9.78, mistakes: id ? [{ id, severity: 'warn', value: VALUES[id] }] : [] };
}

describe('spokenFeedback', () => {
  it.each(LANGS)('has a line for every mistake and for none in %s', (lang) => {
    const lines = [...IDS.map((id) => spokenFeedback(withMain(id), lang)), spokenFeedback(withMain(null), lang)];
    lines.forEach((line) => expect(line).toContain('9.78'));
    expect(new Set(lines).size).toBe(lines.length);
  });

  it.each(LANGS)('says the release angle and the swing count in %s', (lang) => {
    expect(spokenFeedback(withMain('wide_release'), lang)).toContain('45');
    expect(spokenFeedback(withMain('too_few', 3), lang)).toContain('3');
  });

  it('never says a release of just over 10 degrees is 10', () => {
    const r = { ...withMain(null), mistakes: [{ id: 'wide_release' as const, severity: 'warn' as const, value: 10.3 }] };
    expect(spokenFeedback(r, 'en')).toContain('10.3 degrees');
  });

  it('leaves out g when no full swing was timed', () => {
    expect(spokenFeedback(withMain('too_few', 0), 'en')).not.toContain('Corrected g');
  });

  it('writes no em dashes', () => {
    LANGS.forEach((lang) => IDS.forEach((id) => expect(spokenFeedback(withMain(id), lang)).not.toContain('—')));
  });
});
