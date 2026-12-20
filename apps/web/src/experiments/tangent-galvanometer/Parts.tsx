// Small pieces shared by this experiment's screens.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { speak, stopSpeaking } from '@airlab/ai';
import { labT } from '@airlab/content';
import { tangentGalvanometerT as T } from '@airlab/content/experiments/tangent-galvanometer';
import type { Lang } from '@airlab/contracts';
import type { TgResult } from '@airlab/physics/experiments/tangent-galvanometer';
import { Icon } from '../../components/Icon';
import { toggleOn } from '../../state/toggles';
import { forwardDeg } from './session';
import type { Session } from './session';
import { START, W, H, drawFlat, drawModel, turn } from './views';
import type { Bench, Look } from './views';
import { HEAD, cells } from './working';

type LiveProps = { title: string; demo?: boolean; onBack(): void; actions: ReactNode; children: ReactNode };

/** The frame of the measuring screens: it scrolls, with its buttons held above the tab bar. */
export function Live({ title, demo, onBack, actions, children }: LiveProps) {
  return (
    <main className="live tg-live" lang="en">
      <header className="topbar">
        <button type="button" className="round" onClick={onBack} aria-label={labT('lab.back')}>
          <Icon name="back" className="" />
        </button>
        <h1 className="topbar-title">{title}</h1>
        {demo ? <span className="pill">{T('demo.tag')}</span> : <span className="round" style={{ visibility: 'hidden' }} aria-hidden="true" />}
      </header>
      {children}
      <div className="live-actions tg-actions">{actions}</div>
    </main>
  );
}

export function Table({ result }: { result: TgResult }) {
  if (result.rows.length === 0) return <p className="text-muted">{T('noRows')}</p>;
  return (
    <div className="tg-table">
      <table className="obs5">
        <thead>
          <tr>
            {HEAD.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cells(result).map((row) => (
            <tr key={row[0]}>
              {row.map((c, k) => (k === 0 ? <th key={k} scope="row">{c}</th> : <td key={k}>{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The coil and compass, redrawn while `bench` moves. Flat from above, or a model that turns under the finger. */
export function Instrument({ bench, flat, label }: { bench: RefObject<Omit<Bench, 'dark'>>; flat: boolean; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const look = useRef<Look>(START);
  const drag = useRef<{ id: number; x: number; y: number; from: Look } | null>(null);

  useEffect(() => {
    const g = canvas.current?.getContext('2d');
    if (!g) return;
    const theme = window.matchMedia('(prefers-color-scheme: dark)');
    let id = 0;
    let drawn = '';
    const draw = () => {
      id = requestAnimationFrame(draw);
      const s = { ...bench.current, dark: theme.matches };
      // Nothing moved: leave the picture alone.
      const now = JSON.stringify([s, flat || look.current]);
      if (now === drawn) return;
      drawn = now;
      g.setTransform(3, 0, 0, 3, 0, 0);
      if (flat) drawFlat(g, s);
      else drawModel(g, s, look.current);
    };
    draw();
    return () => cancelAnimationFrame(id);
  }, [bench, flat]);

  const reset = () => {
    look.current = START;
  };
  if (flat) return <canvas className="tg-canvas" width={W * 3} height={H * 3} ref={canvas} role="img" aria-label={label} />;
  return (
    <>
      <canvas
        className="tg-canvas is-model"
        width={W * 3}
        height={H * 3}
        ref={canvas}
        role="img"
        aria-label={label}
        aria-describedby="tg-orbit"
        tabIndex={0}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: look.current };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (d?.id === e.pointerId) look.current = turn(d.from, e.clientX - d.x, e.clientY - d.y);
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        onDoubleClick={reset}
        onKeyDown={(e) => {
          const by = ({ ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] } as Record<string, [number, number]>)[e.key];
          if (!by) return;
          e.preventDefault();
          look.current = turn(look.current, ...by);
        }}
      />
      <div className="tg-orbit">
        <p id="tg-orbit" className="lcard-note">
          {T('demo.orbit')}
        </p>
        <button type="button" className="btn btn-quiet" onClick={reset}>
          {T('demo.reset')}
        </button>
      </div>
    </>
  );
}

/** Says each step in the student's language as the run moves on. */
export function useCoach(s: Session | null, lang: Lang) {
  const phase = s?.phase;
  const n = s?.pairs.length ?? 0;
  const last = useRef<{ phase?: string; n: number }>({ n: 0 });
  useEffect(() => {
    const was = last.current;
    last.current = { phase, n };
    if (!toggleOn('coachVoice')) return;
    const line = phase === 'reverse' && was.phase === 'forward' ? 'coach.reverse' : n > was.n ? (n >= 4 ? 'coach.enough' : 'coach.saved') : phase === 'current' && was.phase === 'zero' ? 'coach.range' : null;
    if (line) void speak(T(line, lang), lang);
  }, [phase, n, lang]);
  useEffect(() => () => stopSpeaking(), []);
}

/** The line at the top: what to do now. `demo` words it for the slider. */
export function say(s: Session, demo: boolean): string {
  const size = Math.abs(s.deg ?? 0).toFixed(0);
  const n = s.pairs.length;
  switch (s.phase) {
    case 'zero':
      return T(s.deg === null ? 'say.lost' : s.steady ? 'say.zero' : 'say.zeroWait');
    case 'current':
      if (demo) return n === 0 ? T('demo.say') : T(n >= 3 ? 'say.enough' : 'demo.next', 'en', { r: n, n });
      return n === 0 ? T('say.current') : T(n >= 3 ? 'say.enough' : 'say.saved', 'en', { r: n, n });
    case 'forward':
      if (s.deg === null) return T('say.lost');
      if (s.steady && Math.abs(s.deg) < 30) return T('say.low', 'en', { deg: size });
      if (s.steady && Math.abs(s.deg) > 60) return T('say.high', 'en', { deg: size });
      return T('say.forward');
    case 'reverse':
      return s.deg === null ? T('say.lost') : demo ? T('demo.reverse') : T('say.reverse', 'en', { deg: forwardDeg(s)!.toFixed(0) });
    case 'end':
    case 'done':
      return T(demo ? 'demo.off' : 'say.end');
  }
}

export function useOffline(): boolean {
  const [off, setOff] = useState(() => !navigator.onLine);
  useEffect(() => {
    const look = () => setOff(!navigator.onLine);
    window.addEventListener('online', look);
    window.addEventListener('offline', look);
    return () => {
      window.removeEventListener('online', look);
      window.removeEventListener('offline', look);
    };
  }, []);
  return off;
}
