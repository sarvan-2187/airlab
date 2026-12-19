import { describe, expect, it } from 'vitest';
import { cleanTranscript, mixToMono, rms, tooQuiet, VOICE_SAMPLE_RATE, WHISPER_LANGUAGE } from '../src/voiceText';

const tone = (seconds: number, amplitude: number) =>
  Float32Array.from({ length: Math.round(seconds * VOICE_SAMPLE_RATE) }, (_, i) => amplitude * Math.sin((2 * Math.PI * 220 * i) / VOICE_SAMPLE_RATE));

describe('voice helpers', () => {
  it('names a Whisper language for every app language', () => {
    expect(WHISPER_LANGUAGE).toEqual({ en: 'english', hi: 'hindi', te: 'telugu', ta: 'tamil', kn: 'kannada' });
  });

  it('mixes channels to mono', () => {
    expect(Array.from(mixToMono([Float32Array.from([1, 0]), Float32Array.from([0, 1])]))).toEqual([0.5, 0.5]);
    expect(mixToMono([]).length).toBe(0);
  });

  it('measures loudness', () => {
    expect(rms(new Float32Array(0))).toBe(0);
    expect(rms(tone(1, 0.5))).toBeCloseTo(0.5 / Math.SQRT2, 2);
  });

  it('keeps silence and taps away from the model', () => {
    expect(tooQuiet(new Float32Array(VOICE_SAMPLE_RATE * 2))).toBe(true);
    expect(tooQuiet(tone(0.2, 0.5))).toBe(true);
    expect(tooQuiet(tone(2, 0.002))).toBe(true);
    expect(tooQuiet(tone(2, 0.2))).toBe(false);
  });

  it('strips what Whisper writes for non-speech', () => {
    expect(cleanTranscript(' [BLANK_AUDIO] ')).toBe('');
    expect(cleanTranscript('(music) ♪ ')).toBe('');
    expect(cleanTranscript(' Why is my  g low? [noise]')).toBe('Why is my g low?');
    expect(cleanTranscript('मेरा g कम क्यों है')).toBe('मेरा g कम क्यों है');
    expect(cleanTranscript('...')).toBe('');
  });
});
