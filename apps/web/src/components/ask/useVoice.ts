import { useCallback, useEffect, useRef, useState } from 'react';
import { loadVoice, MicBlockedError, startRecording, transcribe, VOICE_MAX_S, voiceDownloaded, voiceSupported } from '@airlab/ai';
import type { Recording } from '@airlab/ai';
import type { Lang } from '@airlab/contracts';
import { modelT } from '@airlab/content';
import type { ModelKey } from '@airlab/content';

export type VoiceState = 'idle' | 'offer' | 'loading' | 'listening' | 'working';

/**
 * Voice questions for Ask AirLab: offer the download once, record up to
 * VOICE_MAX_S seconds, turn it into text on the phone, then hand the text on.
 */
export function useVoice(lang: Lang, onText: (text: string) => void) {
  const [supported] = useState(voiceSupported);
  const [state, setState] = useState<VoiceState>('idle');
  const [note, setNote] = useState<ModelKey | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const recording = useRef<Recording | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const ready = useRef(false);

  const fail = useCallback((err: unknown) => {
    setNote(err instanceof MicBlockedError ? 'voice.noMic' : 'voice.failed');
    setState('idle');
  }, []);

  const stop = useCallback(async () => {
    clearTimeout(timer.current);
    const rec = recording.current;
    recording.current = null;
    if (!rec) return;
    setState('working');
    try {
      const text = await transcribe(await rec.stop(), lang);
      setState('idle');
      if (text) onText(text);
      else setNote('voice.nothing');
    } catch (err) {
      fail(err);
    }
  }, [fail, lang, onText]);

  const listen = useCallback(async () => {
    setNote(null);
    try {
      // From the cache this takes a second or two; it runs while the student talks.
      if (!ready.current) {
        ready.current = true;
        loadVoice().catch(() => {
          ready.current = false;
        });
      }
      recording.current = await startRecording();
      setState('listening');
      timer.current = setTimeout(() => void stop(), VOICE_MAX_S * 1000);
    } catch (err) {
      fail(err);
    }
  }, [fail, stop]);

  /** The microphone button: offer, start or stop, depending on the state. */
  const press = useCallback(async () => {
    if (state === 'listening') return stop();
    if (state !== 'idle') return;
    if (ready.current || (await voiceDownloaded())) return listen();
    setNote(null);
    setState('offer');
  }, [listen, state, stop]);

  const accept = useCallback(async () => {
    setState('loading');
    setProgress(null);
    try {
      await loadVoice((loaded, total) => setProgress({ done: loaded / 1e6, total: total / 1e6 }));
      ready.current = true;
      setNote('voice.ready');
      setState('idle');
    } catch (err) {
      fail(err);
    }
  }, [fail]);

  const decline = useCallback(() => setState('idle'), []);

  /** Drops a recording in progress, for when the sheet closes. */
  const cancel = useCallback(() => {
    clearTimeout(timer.current);
    recording.current?.cancel();
    recording.current = null;
    setState((s) => (s === 'listening' || s === 'offer' ? 'idle' : s));
  }, []);

  useEffect(() => () => recording.current?.cancel(), []);

  const status =
    state === 'loading'
      ? `${modelT('voice.loading')}${progress && progress.total > 0 ? `. ${modelT('voice.progress', { done: progress.done.toFixed(0), total: progress.total.toFixed(0) })}` : ''}`
      : state === 'listening'
        ? modelT('voice.listening', { seconds: String(VOICE_MAX_S) })
        : state === 'working'
          ? modelT('voice.working')
          : note
            ? modelT(note)
            : null;

  return { supported, state, status, press, accept, decline, cancel };
}
