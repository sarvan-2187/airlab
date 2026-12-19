import { useCallback, useEffect, useRef, useState } from 'react';
import { keepScreenOn } from '../../camera/wakeLock';
import { hear } from './hear';
import type { Heard } from './hear';
import { openDemo, openPhone } from './source';
import type { Source, Water } from './source';

/** faint, silent, denied and missing are the problem screens. */
export type Phase = 'idle' | 'opening' | 'room' | 'setting' | 'listening' | 'faint' | 'silent' | 'denied' | 'missing';

const TRACE = 96; // points, 8 s

/** What opening the microphone went wrong with. */
export function micProblem(e: unknown): 'denied' | 'silent' | 'missing' {
  const name = e instanceof DOMException ? e.name : '';
  // Busy: another app holds the microphone.
  return name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : name === 'NotReadableError' ? 'silent' : 'missing';
}

/**
 * Plays the tone and follows its loudness. Stops on stop(), when the page is
 * hidden, and when the screen goes away. `water` is the demo's tube; null means
 * the real microphone.
 */
export function useTone(hz: number, from: 'phone' | 'fork', water: Water | null) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [heard, setHeard] = useState<Heard | null>(null);
  const [trace, setTrace] = useState<number[]>([]);
  /** The water came back to the loud point. Stays true until the next search. */
  const [found, setFound] = useState(false);
  const shut = useRef<(() => void) | null>(null);
  const ear = useRef<ReturnType<typeof hear> | null>(null);
  const tube = useRef<((w: Water) => void) | null>(null);
  const turn = useRef(0);
  const demo = water !== null;

  const close = useCallback(() => {
    turn.current++;
    shut.current?.();
    shut.current = null;
    ear.current = null;
    tube.current = null;
  }, []);

  const stop = useCallback(() => {
    close();
    setPhase('idle');
  }, [close]);

  const forget = useCallback(() => {
    setHeard(null);
    setTrace([]);
    setFound(false);
  }, []);

  useEffect(() => {
    if (water) tube.current?.(water);
  }, [water]);

  const start = useCallback(async () => {
    close();
    forget();
    const mine = turn.current;
    setPhase('opening');
    try {
      let opened: Source;
      if (water) {
        const d = await openDemo(water);
        opened = d;
        if (mine === turn.current) tube.current = d.water;
      } else opened = await openPhone();
      const release = await keepScreenOn();
      // Stopped, or the phone locked, while the permission box was open.
      if (mine !== turn.current || document.hidden) {
        opened.close();
        release();
        if (mine === turn.current) stop();
        return;
      }
      const end = (next: Phase) => {
        close();
        setPhase(next);
      };
      ear.current = hear(opened, hz, from === 'phone', {
        onSetting: () => setPhase('setting'),
        onListening: () => setPhase('listening'),
        onHeard(h) {
          // The demo shows a faint tone where it is; the phone gets a screen that says what to do.
          if (h.faint && !demo) return end('faint');
          setHeard(h);
          setTrace((old) => [...old, h.search.now].slice(-TRACE));
          if (h.search.state === 'at') setFound(true);
        },
        onSilent: () => end('silent'),
      });
      const { stop: deaf } = ear.current;
      shut.current = () => {
        deaf();
        release();
        opened.close();
      };
      setPhase('room');
    } catch (e) {
      if (mine === turn.current) setPhase(micProblem(e));
    }
  }, [hz, from, water, demo, close, stop, forget]);

  /** Search for the loud point again, with the tone left on if it is. */
  const again = useCallback(() => {
    if (!ear.current) return void start();
    ear.current.again();
    forget();
  }, [start, forget]);

  useEffect(() => {
    const hidden = () => {
      if (document.hidden && shut.current) stop();
    };
    document.addEventListener('visibilitychange', hidden);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      close();
    };
  }, [stop, close]);

  return { phase, heard, trace, found, start, stop, again, forget };
}
