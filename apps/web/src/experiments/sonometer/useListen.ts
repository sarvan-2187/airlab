import { useCallback, useEffect, useRef, useState } from 'react';
import { keepScreenOn } from '../../camera/wakeLock';
import { listen } from './listen';
import type { Live } from './listen';
import { openSource } from './source';
import type { Source } from './source';

/** loud, silent, denied and missing are the problem screens; timeout is a line on the capture screen. */
export type Phase = 'idle' | 'opening' | 'room' | 'listening' | 'hearing' | 'timeout' | 'loud' | 'silent' | 'denied' | 'missing';

const DEMO_ROOM_DB = -65;

/** Opens the microphone (or the demo's wire), and closes it on stop, when the page is hidden, and when the screen goes away. */
export function useListen(demo: boolean, onPluck: (hz: number | null) => void, onHidden: () => void) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [live, setLive] = useState<Live | null>(null);
  const [roomDb, setRoomDb] = useState<number | null>(null);
  const handler = useRef(onPluck);
  const hiddenHandler = useRef(onHidden);
  useEffect(() => {
    handler.current = onPluck;
    hiddenHandler.current = onHidden;
  });
  const shut = useRef<(() => void) | null>(null);
  const source = useRef<Source | null>(null);
  const turn = useRef(0);

  const close = useCallback(() => {
    turn.current++;
    shut.current?.();
    shut.current = null;
    source.current = null;
  }, []);

  const stop = useCallback(() => {
    close();
    setPhase('idle');
    setLive(null);
  }, [close]);

  /** quietEnough: the student chose to go on in a loud room, so use its measured level. */
  const start = useCallback(
    async (quietEnough?: number): Promise<Source | null> => {
      close();
      const mine = turn.current;
      setPhase('opening');
      setLive(null);
      try {
        const opened = await openSource(demo);
        const release = await keepScreenOn();
        if (mine !== turn.current) {
          // Stopped while the permission box was open.
          opened.close();
          release();
          return null;
        }
        if (document.hidden) {
          // Locked while it was opening. Checked only now, since the permission box can hide the page too.
          opened.close();
          release();
          stop();
          return null;
        }
        source.current = opened;
        const room = demo ? DEMO_ROOM_DB : quietEnough;
        const end = (next: Phase) => {
          close();
          setPhase(next);
          setLive(null);
        };
        const stopListening = listen(
          opened,
          {
            onRoom: (db, loud) => {
              setRoomDb(db);
              if (loud) end('loud');
              else setPhase('listening');
            },
            onPluck: (e) => {
              if (e.kind === 'start') return setPhase('hearing');
              setPhase('listening');
              handler.current(e.kind === 'clear' ? e.hz : null);
            },
            onLive: setLive,
            onTimeout: () => end('timeout'),
            onSilent: () => end('silent'),
          },
          room,
        );
        shut.current = () => {
          stopListening();
          release();
          opened.close();
        };
        if (room !== undefined) setRoomDb(room);
        setPhase(room === undefined ? 'room' : 'listening');
        return opened;
      } catch (e) {
        if (mine === turn.current) {
          const name = e instanceof DOMException ? e.name : '';
          // Busy: another app holds the microphone.
          setPhase(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : name === 'NotReadableError' ? 'silent' : 'missing');
        }
        return null;
      }
    },
    [demo, close, stop],
  );

  useEffect(() => {
    const hidden = () => {
      if (!document.hidden || !shut.current) return;
      stop();
      hiddenHandler.current();
    };
    document.addEventListener('visibilitychange', hidden);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      close();
    };
  }, [stop, close]);

  /** The demo's wire, opened on the first pluck (browsers need a tap before sound). */
  const play = useCallback(
    async (make: (sampleRate: number) => Float32Array<ArrayBuffer>) => {
      const s = source.current ?? (await start());
      s?.play?.(make(s.sampleRate));
    },
    [start],
  );

  return { phase, live, roomDb, start, stop, play };
}
