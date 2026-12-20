import { useEffect, useMemo, useRef, useState } from 'react';
import { narrationIntro, professorName, t } from '@airlab/content';
import { speak, stopSpeaking } from '@airlab/ai';
import type { Lang, Sample } from '@airlab/contracts';
import { Icon } from './Icon';

type Step = { label: string; line: string };

type Props = {
  title?: string;
  lang: Lang;
  /** The run's own frames and pivot: the first scene replays them. Without them (mic or typed experiments) the reel opens on the first step. */
  samples?: Sample[];
  pivot?: { x: number; y: number };
  /** One professor pose (1 to 8) per step; default: the pendulum's order. */
  poses?: number[];
  steps: Step[];
  /** What the phone says for each step, in the student's language, same order as steps. */
  narration: string[];
  /** The last scene, in the student's language. */
  meaning?: string;
  onClose(): void;
};

/** Seconds of the real swing to replay: long enough for two or three swings. */
const REPLAY_S = 6;

type Scene = { kind: 'swing' } | { kind: 'step'; i: number } | { kind: 'meaning' };

/**
 * The language's professor presents each scene: a wave for the swing, one pose per step
 * of the sum, seated for what it means. Poses 2 to 7 follow the steps in order; a seventh
 * step (the gap from 9.78) points again rather than repeat the pose before it.
 */
const STEP_POSES = [2, 3, 4, 5, 6, 7, 3];
const poseFor = (s: Scene, poses?: number[]) => (s.kind === 'swing' ? 1 : s.kind === 'meaning' ? 8 : (poses?.[s.i] ?? STEP_POSES[s.i] ?? 7));
const artBase = (lang: Lang) => `${import.meta.env.BASE_URL}professors/${lang}/`;

/** A rough length for a spoken line, only for the story bar's fill. */
const estimateMs = (text: string) => 1500 + text.length * 70;

/**
 * "Play the working" as a 9:16 reel: replays the student's swing, then shows
 * each step of the sum while the phone reads it aloud in the student's
 * language, with the line as a subtitle. Tap the left or right of the frame
 * to go back or on, the middle to pause. Every number comes from the run.
 */
export function PlayWorking({ title, lang, samples, pivot, poses, steps, narration, meaning, onClose }: Props) {
  const replay = samples && pivot ? { samples, pivot } : null;
  const hasReplay = replay !== null;
  const scenes = useMemo<Scene[]>(
    () => [...(hasReplay ? [{ kind: 'swing' as const }] : []), ...steps.map((_, i) => ({ kind: 'step' as const, i })), ...(meaning ? [{ kind: 'meaning' as const }] : [])],
    [steps, meaning, hasReplay],
  );
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const [ended, setEnded] = useState(false);
  const [talking, setTalking] = useState(false);
  // The art is cached on first play; offline before that, the reel shows without it.
  const [art, setArt] = useState(true);
  const closeRef = useRef<HTMLButtonElement>(null);
  const last = scenes.length - 1;
  const scene = scenes[at]!;
  const said = scene.kind === 'swing' ? narrationIntro(lang) : scene.kind === 'step' ? (narration[scene.i] ?? steps[scene.i]!.line) : meaning!;

  // Load every pose up front, so a scene never waits for its picture.
  useEffect(() => {
    for (let i = 1; i <= 8; i++) new Image().src = `${artBase(lang)}pose-${i}.webp`;
  }, [lang]);

  // Focus the reel, close on Escape, keep the page behind it still.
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
    if (paused || ended) return;
    let alive = true;
    const minMs = scene.kind === 'swing' ? REPLAY_S * 1000 : 0;
    const started = performance.now();
    (async () => {
      setTalking(true);
      const spoke = await speak(said, lang);
      setTalking(false);
      if (!alive) return;
      if (!spoke) setNoVoice(true);
      // No voice: give the student time to read the subtitle.
      const readMs = spoke ? 700 : 2500 + said.length * 45;
      const wait = Math.max(readMs, minMs - (performance.now() - started));
      await new Promise((r) => setTimeout(r, wait));
      if (!alive) return;
      if (at < last) setAt((a) => a + 1);
      else setEnded(true);
    })();
    return () => {
      alive = false;
      setTalking(false);
      stopSpeaking();
    };
  }, [at, paused, ended, scene, said, lang, last]);

  const go = (next: number) => {
    stopSpeaking();
    setEnded(false);
    setAt(Math.max(0, Math.min(last, next)));
  };
  const togglePause = () => {
    if (ended) return go(0);
    if (!paused) stopSpeaking();
    setPaused((p) => !p);
  };
  const barMs = scene.kind === 'swing' ? Math.max(REPLAY_S * 1000, estimateMs(said)) : estimateMs(said);

  return (
    <div className="reel-backdrop" role="dialog" aria-modal="true" aria-labelledby="reel-title">
      <div className={`reel${paused ? ' is-paused' : ''}${art ? ' has-prof' : ''}`}>
        {art && <img className="reel-prof-bg" src={`${artBase(lang)}bg.webp`} alt="" aria-hidden="true" onError={() => setArt(false)} />}
        <div className="reel-bars" aria-hidden="true">
          {scenes.map((_, i) => (
            <span key={i} className={i < at || (ended && i === at) ? 'is-done' : ''}>
              {i === at && !ended && <i key={`${at}-${paused}`} style={{ animationDuration: `${barMs}ms` }} />}
            </span>
          ))}
        </div>

        <header className="reel-top">
          <h2 id="reel-title">{title ?? t('play.title')}</h2>
          <button type="button" className="reel-btn" onClick={togglePause} aria-pressed={paused} aria-label={t(paused ? 'play.resume' : 'play.pause')}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              {paused || ended ? <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /> : <path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" />}
            </svg>
          </button>
          <button ref={closeRef} type="button" className="reel-btn" onClick={onClose} aria-label={t('play.close')}>
            <Icon name="cross" className="" />
          </button>
        </header>

        <section className="reel-stage" aria-live="polite">
          {scene.kind === 'swing' && (
            <div className="reel-scene">
              <p className="reel-kicker">{t('play.swing')}</p>
              {replay && <Replay samples={replay.samples} pivot={replay.pivot} paused={paused} />}
            </div>
          )}
          {scene.kind === 'step' && (
            <div key={scene.i} className="reel-scene reel-in">
              <p className="reel-kicker">
                {t('play.step')} {scene.i + 1} {t('play.of')} {steps.length}
              </p>
              <p className="reel-label">{steps[scene.i]!.label}</p>
              <p className="reel-line num">{steps[scene.i]!.line}</p>
            </div>
          )}
          {scene.kind === 'meaning' && (
            <div className="reel-scene reel-in">
              <p className="reel-kicker">{t('play.meaning')}</p>
              <p className="reel-meaning" lang={lang}>
                {meaning}
              </p>
            </div>
          )}

          {art && (
            <div className="reel-prof-slot" aria-hidden="true">
              <span className="reel-prof-name">{professorName(lang)}</span>
              <img
                key={poseFor(scene, poses)}
                className={`reel-prof${scene.kind === 'meaning' ? ' is-seated' : ''}${talking && !paused ? ' is-talking' : ''}`}
                src={`${artBase(lang)}pose-${poseFor(scene, poses)}.webp`}
                alt=""
                onError={() => setArt(false)}
              />
            </div>
          )}

          {/* Tap zones, as in a reel: left goes back, right goes on, the middle pauses. */}
          <button type="button" className="reel-tap reel-tap-back" onClick={() => go(at - 1)} disabled={at === 0} aria-label={t('play.back')} />
          <button type="button" className="reel-tap reel-tap-mid" onClick={togglePause} tabIndex={-1} aria-hidden="true" />
          <button type="button" className="reel-tap reel-tap-next" onClick={() => go(at + 1)} disabled={at === last} aria-label={t('play.next')} />
        </section>

        {scene.kind !== 'meaning' && (
          <p key={at} className="reel-caption reel-in" lang={lang}>
            {said}
          </p>
        )}
        {noVoice && <p className="reel-novoice">{t('play.noVoice')}</p>}
        {ended && (
          <button type="button" className="btn btn-primary reel-again" onClick={() => go(0)}>
            {t('play.again')}
          </button>
        )}
      </div>
    </div>
  );
}

/** The first seconds of the run, played back at real speed from the tracked bob positions. */
function Replay({ samples, pivot, paused }: { samples: Sample[]; pivot: { x: number; y: number }; paused: boolean }) {
  const found = useMemo(() => samples.filter((s) => s.found), [samples]);
  const [idx, setIdx] = useState(0);
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Fit the pivot and every bob position into a tall drawing, with a margin.
  const box = useMemo(() => {
    const xs = [pivot.x, ...found.map((s) => s.x)];
    const ys = [pivot.y, ...found.map((s) => s.y)];
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const pad = 30;
    const scale = Math.min((300 - 2 * pad) / Math.max(1, maxX - minX), (360 - 2 * pad) / Math.max(1, maxY - minY));
    const ox = 150 - ((minX + maxX) / 2) * scale;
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
  // Reduced motion: no playback, the whole path and the last position.
  const shown = reduce ? found.length - 1 : idx;
  const [px, py] = P(pivot.x, pivot.y);
  const bob = found[shown]!;
  const [bx, by] = P(bob.x, bob.y);
  const trail = found
    .slice(reduce ? 0 : Math.max(0, shown - 40), shown + 1)
    .map((s) => P(s.x, s.y).join(','))
    .join(' ');
  return (
    <svg className="reel-replay" viewBox="0 0 300 360" role="img" aria-label={t('play.swing')}>
      <line x1={px - 70} y1={py} x2={px + 70} y2={py} className="replay-rail" />
      <polyline points={trail} className="replay-trail" />
      <line x1={px} y1={py} x2={bx} y2={by} className="replay-string" />
      <circle cx={px} cy={py} r={4} className="replay-pivot" />
      <circle cx={bx} cy={by} r={13} className="replay-bob" />
      <text x={292} y={352} textAnchor="end" className="replay-time">
        {(bob.t - found[0]!.t).toFixed(1)} s
      </text>
    </svg>
  );
}
