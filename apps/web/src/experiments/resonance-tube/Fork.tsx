import { useCallback, useEffect, useRef, useState } from 'react';
import { tubeT as T } from '@airlab/content/experiments/resonance-tube';
import { openMic } from '../../sensors/audioInput';
import { pitch } from '../../sensors/pitch';
import { Live, MicProblem } from './Live';
import { FORKS, readField } from './tube';
import { micProblem } from './useTone';

type Props = { onUse(hz: number): void; onDemo(): void; onBack(): void };
type Phase = 'idle' | 'listening' | 'denied' | 'missing' | 'silent';

const BLOCK = 4096;
const EVERY_MS = 60;
const CLEAR = 0.9; // a fork is very nearly a pure note
const AGREE = 9; // clear blocks in a row, about half a second
const SPREAD = 0.01;
const NEAR = 0.01; // of a fork's stamped number

/** Measures the student's own fork: the middle of half a second of steady notes. */
export function Fork({ onUse, onDemo, onBack }: Props) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [hz, setHz] = useState<number | null>(null);
  const shut = useRef<(() => void) | null>(null);
  const turn = useRef(0);

  const close = useCallback(() => {
    turn.current++;
    shut.current?.();
    shut.current = null;
  }, []);

  useEffect(() => {
    const hidden = () => {
      if (!document.hidden || !shut.current) return;
      close();
      setPhase('idle');
    };
    document.addEventListener('visibilitychange', hidden);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      close();
    };
  }, [close]);

  async function listen() {
    close();
    const mine = turn.current;
    setHz(null);
    setPhase('listening');
    try {
      const mic = await openMic(BLOCK);
      if (mine !== turn.current || document.hidden) {
        mic.close();
        if (mine === turn.current) setPhase('idle');
        return;
      }
      mic.context.resume().catch(() => undefined);
      const x = new Float32Array(BLOCK);
      let steady: number[] = [];
      const timer = setInterval(() => {
        mic.read(x);
        const p = pitch(x, mic.sampleRate);
        steady = p.clarity >= CLEAR ? [...steady, p.hz].slice(-AGREE) : [];
        if (steady.length < AGREE) return;
        const s = [...steady].sort((a, b) => a - b);
        const middle = s[AGREE >> 1]!;
        if (s[AGREE - 1]! - s[0]! > SPREAD * middle) return;
        setHz(middle);
        setPhase('idle');
        close();
      }, EVERY_MS);
      shut.current = () => {
        clearInterval(timer);
        mic.close();
      };
    } catch (e) {
      if (mine === turn.current) setPhase(micProblem(e));
    }
  }

  if (phase === 'denied' || phase === 'missing' || phase === 'silent') return <MicProblem kind={phase} onRetry={() => void listen()} onDemo={onDemo} onBack={onBack} />;

  const text = hz?.toFixed(1) ?? '';
  const usable = hz !== null && readField('hz', text) !== null;
  const stamped = hz === null ? undefined : FORKS.find((f) => Math.abs(hz / f - 1) <= NEAR);
  const say = phase === 'listening' ? T('fork.hearing') : hz === null ? T('fork.how') : !usable ? T('fork.range') : stamped ? T('fork.near', 'en', { hz: stamped }) : T('fork.later');
  const again = (
    <button type="button" className={`btn ${hz === null ? 'btn-primary' : 'btn-secondary'}`} disabled={phase === 'listening'} onClick={() => void listen()}>
      {T(hz === null ? 'fork.listen' : 'fork.again')}
    </button>
  );
  return (
    <Live
      title={T('fork.title')}
      onBack={onBack}
      actions={
        <>
          {again}
          {hz !== null && (
            <button type="button" className="btn btn-primary" disabled={!usable} onClick={() => onUse(Number(text))}>
              {T('fork.use', 'en', { hz: text })}
            </button>
          )}
        </>
      }
    >
      <section className="lcard rt-card">
        <span className="label">{T('fork.label')}</span>
        <p className="rt-hz">
          {text || '–'} <small>Hz</small>
        </p>
      </section>
      <p className="rt-say" role="status">
        {say}
      </p>
      <section className="lcard rt-card">
        <p className="rt-note">{T('fork.later')}</p>
      </section>
    </Live>
  );
}
