import { useEffect, useMemo, useRef, useState } from 'react';
import { t } from '@airlab/content';
import { speak, stopSpeaking } from '@airlab/ai';
import type { Sample } from '@airlab/contracts';
import { Icon } from './Icon';

type Step = { label: string; line: string };

type Props = {
  /** The run's own frames and pivot: the first scene replays them. */
  samples: Sample[];
  pivot: { x: number; y: number };
  steps: Step[];
  /** What the phone says for each step, same order as steps. */
  narration: string[];
  /** The last scene: the explanation, reworded by the on-device model when one is loaded. */
  meaning?: string;
  onClose(): void;
};

/** Seconds of the real swing to replay: long enough for two or three swings. */
const REPLAY_S = 6;

type Scene = { kind: 'swing' } | { kind: 'step'; i: number } | { kind: 'meaning' };

/**
 * "Play the working": replays the student's swing, then shows each step of the
 * sum one at a time while the phone reads it aloud. Every number comes from the
 * run; with no voice it waits long enough to read, and the text is on screen.
 */
export function PlayWorking({ samples, pivot, steps, narration, meaning, onClose }: Props) {
  const scenes = useMemo<Scene[]>(
    () => [{ kind: 'swing' }, ...steps.map((_, i) => ({ kind: 'step' as const, i })), ...(meaning ? [{ kind: 'meaning' as const }] : [])],
    [steps, meaning],
  );
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const done = at >= scenes.length - 1;
  const scene = scenes[at]!;

  // Focus the dialog, close on Escape, keep the page behind it still.
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      stopSpeaking();
    };
  }, [onClose]);

  // Each scene: say its line, wait a beat, move on. A new scene or a pause cancels the old one.
  useEffect(() => {
    if (paused) return;
    let alive = true;
    const text = scene.kind === 'swing' ? t('play.swingSaid') : scene.kind === 'step' ? (narration[scene.i] ?? steps[scene.i]!.line) : meaning!;
    const minMs = scene.kind === 'swing' ? REPLAY_S * 1000 : 0;
    const started = performance.now();
    (async () => {
      const spoke = await speak(text, 'en');
      if (!alive) return;
      if (!spoke) setNoVoice(true);
      // No voice: give the student time to read the line.
      const readMs = spoke ? 700 : 2500 + text.length * 45;
      const wait = Math.max(readMs, minMs - (performance.now() - started));
      await new Promise((r) => setTimeout(r, wait));
      if (alive && at < scenes.length - 1) setAt((a) => a + 1);
    })();
    return () => {
      alive = false;
      stopSpeaking();
    };
  }, [at, paused, scene, scenes.length, narration, steps, meaning]);

  const go = (next: number) => {
    stopSpeaking();
    setAt(Math.max(0, Math.min(scenes.length - 1, next)));
  };

  return (
    <div className="player" role="dialog" aria-modal="true" aria-labelledby="player-title">
      <div className="player-inner">
        <header className="player-top">
          <h2 id="player-title">{t('play.title')}</h2>
          <button ref={closeRef} type="button" className="round" onClick={onClose} aria-label={t('play.close')}>
            <Icon name="cross" className="" />
          </button>
        </header>

        <div className="player-dots" aria-hidden="true">
          {scenes.map((_, i) => (
            <span key={i} className={i < at ? 'is-done' : i === at ? 'is-on' : ''} />
          ))}
        </div>

        <section className="player-stage" aria-live="polite">
          {scene.kind === 'swing' && (
            <>
              <p className="player-kicker">{t('play.swing')}</p>
              <Replay samples={samples} pivot={pivot} paused={paused} />
            </>
          )}
          {scene.kind === 'step' && (
            <div key={scene.i} className="player-card">
              <p className="player-kicker">
                {t('play.step')} {scene.i + 1} {t('play.of')} {steps.length} · {steps[scene.i]!.label}
              </p>
              <p className="player-line num">{steps[scene.i]!.line}</p>
              <p className="player-said">{narration[scene.i]}</p>
            </div>
          )}
          {scene.kind === 'meaning' && (
            <div className="player-card">
              <p className="player-kicker">{t('play.meaning')}</p>
              <p className="player-said player-meaning">{meaning}</p>
            </div>
          )}
        </section>

        {noVoice && <p className="player-novoice">{t('play.noVoice')}</p>}

        <div className="player-controls">
          <button type="button" className="btn btn-secondary" onClick={() => go(at - 1)} disabled={at === 0}>
            {t('play.back')}
          </button>
          {done && !paused ? (
            <button type="button" className="btn btn-primary" onClick={() => go(0)}>
              {t('play.again')}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              aria-pressed={paused}
              onClick={() => {
                if (!paused) stopSpeaking();
                setPaused((p) => !p);
              }}
            >
              {t(paused ? 'play.resume' : 'play.pause')}
            </button>
          )}
          <button type="button" className="btn btn-secondary" onClick={() => go(at + 1)} disabled={done}>
            {t('play.next')}
          </button>
        </div>
      </div>
    </div>
  );
}

/** The first seconds of the run, played back at real speed from the tracked bob positions. */
function Replay({ samples, pivot, paused }: { samples: Sample[]; pivot: { x: number; y: number }; paused: boolean }) {
  const found = useMemo(() => samples.filter((s) => s.found), [samples]);
  const [idx, setIdx] = useState(0);
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Fit the pivot and every bob position into the drawing, with a margin.
  const box = useMemo(() => {
    const xs = [pivot.x, ...found.map((s) => s.x)];
    const ys = [pivot.y, ...found.map((s) => s.y)];
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const pad = 24;
    const scale = Math.min((320 - 2 * pad) / Math.max(1, maxX - minX), (220 - 2 * pad) / Math.max(1, maxY - minY));
    const ox = 160 - ((minX + maxX) / 2) * scale;
    const oy = pad - minY * scale;
    return { scale, ox, oy };
  }, [found, pivot]);
  const P = (x: number, y: number) => [box.ox + x * box.scale, box.oy + y * box.scale] as const;

  useEffect(() => {
    if (found.length === 0 || paused || reduce) return;
    const t0 = found[0]!.t;
    const start = performance.now() - (found[idx]!.t - t0) * 1000;
    let raf = 0;
    const tick = () => {
      const media = (performance.now() - start) / 1000;
      let i = 0;
      while (i < found.length - 1 && found[i + 1]!.t - t0 <= media) i++;
      setIdx(i);
      if (media < REPLAY_S && i < found.length - 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // idx is read once on resume; it must not restart the loop each frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [found, paused, reduce]);

  if (found.length === 0) return null;
  const [px, py] = P(pivot.x, pivot.y);
  // Reduced motion: no playback, the whole path and the last position.
  const shown = reduce ? found.length - 1 : idx;
  const bob = found[shown]!;
  const [bx, by] = P(bob.x, bob.y);
  const trail = found
    .slice(reduce ? 0 : Math.max(0, shown - 40), shown + 1)
    .map((s) => P(s.x, s.y).join(','))
    .join(' ');
  return (
    <svg className="player-replay" viewBox="0 0 320 220" role="img" aria-label={t('play.swing')}>
      <line x1={px - 60} y1={py} x2={px + 60} y2={py} className="replay-rail" />
      <polyline points={trail} className="replay-trail" />
      <line x1={px} y1={py} x2={bx} y2={by} className="replay-string" />
      <circle cx={px} cy={py} r={3.5} className="replay-pivot" />
      <circle cx={bx} cy={by} r={11} className="replay-bob" />
      <text x={312} y={212} textAnchor="end" className="replay-time">
        {(bob.t - found[0]!.t).toFixed(1)} s
      </text>
    </svg>
  );
}
