import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { tangentGalvanometerT as T } from '@airlab/content/experiments/tangent-galvanometer';
import type { Lang } from '@airlab/contracts';
import { analyseTangent } from '@airlab/physics/experiments/tangent-galvanometer';
import type { TgCoil } from '@airlab/physics/experiments/tangent-galvanometer';
import { cameraErrorKey, openBackCamera } from '../../camera/openBackCamera';
import { ExpIcon } from '../../components/exp/ExpIcon';
import { Notice } from '../../components/Notice';
import { tapToFrame } from '../../sensors/tapPoints';
import { NEEDLE_FRAME_PX, createNeedleReader, startNeedleFrames } from '../../tracking/needle';
import { sceneCheck } from '../../tracking/tracker';
import type { Frame, Point } from '../../tracking/tracker';
import { readAmps } from './coil';
import { Live, Table, say, useCoach, useOffline } from './Parts';
import { act, begin, measured, tick } from './session';
import type { Action, Session } from './session';

type Props = { lang: Lang; coil: TgCoil; onDone(s: Session): void; onType(): void; onDemo(): void; onBack(): void };
type Stage = 'opening' | 'denied' | 'missing' | 'pivot' | 'tip' | 'reading';

/** The middle half of the picture: a compass 25 cm away is about 5 cm across. */
const ZOOM = 2;
const SIDE = { width: NEEDLE_FRAME_PX, height: NEEDLE_FRAME_PX };
/** Mean brightness, 0 to 255, below which the needle reader was up to 3 degrees out. */
const DARK_LUMA = 85; // tune

export function Capture({ lang, coil, onDone, onType, onDemo, onBack }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const reader = useRef(createNeedleReader(NEEDLE_FRAME_PX, NEEDLE_FRAME_PX));
  const last = useRef<Frame | null>(null);
  const pivot = useRef<Point | null>(null);
  const live = useRef<Session | null>(null);
  const [stage, setStage] = useState<Stage>('opening');
  const [attempt, setAttempt] = useState(0);
  const [s, setS] = useState<Session | null>(null);
  const [dark, setDark] = useState(false);
  const [badTip, setBadTip] = useState(false);
  const [text, setText] = useState('');
  const [badAmps, setBadAmps] = useState(false);
  const offline = useOffline();
  useCoach(s, lang);

  const onFrame = useCallback((t: number, frame: Frame) => {
    last.current = frame;
    const tip = live.current ? reader.current.read(frame) : null;
    if (live.current) live.current = tick(live.current, t, tip);
    const g = overlay.current?.getContext('2d');
    if (!g) return;
    draw(g, live.current?.pivot ?? pivot.current, tip);
  }, []);

  useEffect(() => {
    let stop: (() => void) | null = null;
    let gone = false;
    openBackCamera()
      .then((stream) => {
        if (gone || !video.current) return stream.getTracks().forEach((track) => track.stop());
        return startNeedleFrames(video.current, stream, ZOOM, onFrame).then((end) => {
          if (gone) return end();
          stop = end;
          setStage(live.current ? 'reading' : 'pivot');
        });
      })
      .catch((err: unknown) => {
        if (!gone) setStage(cameraErrorKey(err) === 'camera.denied' ? 'denied' : 'missing');
      });
    return () => {
      gone = true;
      stop?.();
    };
  }, [attempt, onFrame]);

  // The screen follows the frames a few times a second; the readings use every frame.
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);
  useEffect(() => {
    const id = setInterval(() => {
      if (last.current) setDark(sceneCheck(last.current, null, null).luma < DARK_LUMA);
      setS(live.current);
      if (live.current?.phase === 'done') {
        clearInterval(id);
        done.current(live.current);
      }
    }, 120);
    return () => clearInterval(id);
  }, []);

  function put(a: Action) {
    if (!live.current) return;
    live.current = act(live.current, a);
    setS(live.current);
  }

  function tap(e: PointerEvent<HTMLElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const at = tapToFrame(e.clientX - box.left, e.clientY - box.top, box, SIDE, 'cover');
    if (!at || !last.current) return;
    if (stage === 'pivot') {
      pivot.current = at;
      setStage('tip');
    } else if (stage === 'tip' && pivot.current) {
      const ok = reader.current.pick(last.current, pivot.current, at);
      setBadTip(!ok);
      if (!ok) return;
      live.current = begin(pivot.current);
      setS(live.current);
      setStage('reading');
    }
  }
  function again() {
    live.current = null;
    pivot.current = null;
    setS(null);
    setBadTip(false);
    setStage('pivot');
  }
  function submitAmps() {
    const i = readAmps(text);
    setBadAmps(i === null);
    if (i === null) return;
    put({ type: 'current', i });
    setText('');
  }

  if (stage === 'denied' || stage === 'missing') {
    return (
      <Live
        title={T('title')}
        onBack={onBack}
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={onDemo}>
              {T('demo.tag')}
            </button>
            <button type="button" className="btn btn-primary" onClick={onType}>
              {T('typeInstead')}
            </button>
          </>
        }
      >
        <div className="tg-state" role="alert">
          <span className="exp-head-icon">
            <ExpIcon id="tangent-galvanometer" />
          </span>
          <h2>{T(`cam.${stage}.title`)}</h2>
          <p>{T(`cam.${stage}.text`)}</p>
          <button
            type="button"
            className="btn btn-secondary btn-block"
            onClick={() => {
              setStage('opening');
              setAttempt(attempt + 1);
            }}
          >
            {T('cam.retry')}
          </button>
        </div>
      </Live>
    );
  }

  const n = s?.pairs.length ?? 0;
  const result = analyseTangent(s ? measured(s).readings : [], coil);
  const line = stage === 'opening' ? T('say.opening') : stage === 'pivot' ? T('say.pivot') : stage === 'tip' ? T(badTip ? 'say.badTip' : 'say.tip') : s ? say(s, false) : '';
  const phase = stage === 'reading' ? s?.phase : undefined;
  const canForce = phase === 'forward' && s!.steady && s!.deg !== null && Math.abs(s!.deg) > 10;

  return (
    <Live
      title={phase === undefined || phase === 'zero' ? T('top.setup') : T('top.count', 'en', { n })}
      onBack={onBack}
      actions={
        phase === 'zero' ? (
          <>
            <button type="button" className="btn btn-secondary" onClick={again}>
              {T('restart')}
            </button>
            <button type="button" className="btn btn-primary" disabled={!s!.steady} onClick={() => put({ type: 'zero' })}>
              {T('setZero')}
            </button>
          </>
        ) : phase === 'end' || phase === 'done' ? (
          <button type="button" className="btn btn-secondary btn-block" onClick={() => put({ type: 'finish' })}>
            {T('skipEnd')}
          </button>
        ) : phase ? (
          <>
            {canForce ? (
              <button type="button" className="btn btn-secondary" onClick={() => put({ type: 'take' })}>
                {T('take')}
              </button>
            ) : (
              <button type="button" className="btn btn-secondary" onClick={again}>
                {T('restart')}
              </button>
            )}
            <button type="button" className="btn btn-primary" disabled={n === 0 || phase === 'reverse'} onClick={() => put({ type: 'end' })}>
              {T('endCheck')}
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-secondary btn-block" onClick={onType}>
            {T('typeInstead')}
          </button>
        )
      }
    >
      {offline && <Notice kind="info">{T('offline')}</Notice>}
      <p className="tg-say" role="status">
        {line}
      </p>
      {dark && stage !== 'opening' && (
        <Notice kind="warn" live="polite">
          {T('dark')}
        </Notice>
      )}
      <section className="lcard tg-card">
        <div className={`tg-cam${stage === 'pivot' || stage === 'tip' ? ' is-tapping' : ''}`} onPointerDown={tap}>
          <video ref={video} style={{ transform: `scale(${ZOOM})` }} playsInline muted />
          <canvas ref={overlay} width={NEEDLE_FRAME_PX * 2} height={NEEDLE_FRAME_PX * 2} aria-hidden="true" />
        </div>
        {phase && phase !== 'zero' && (
          <div className="tg-figures">
            <p>
              <b className="num">{s!.deg === null ? '–' : `${Math.abs(s!.deg).toFixed(1)}°`}</b>
              <small>{T('angle')} θ</small>
            </p>
            <p>
              <b className="num">{s!.i === null ? '–' : `${s!.i} A`}</b>
              <small>{T('demo.current')} I</small>
            </p>
          </div>
        )}
        {(phase === 'current' || phase === 'forward') && (
          <form
            className="tg-amps"
            onSubmit={(e) => {
              e.preventDefault();
              submitAmps();
            }}
          >
            <label htmlFor="tg-amps">{T('amps')}</label>
            <input id="tg-amps" className="input num" inputMode="decimal" autoComplete="off" enterKeyHint="done" value={text} aria-invalid={badAmps} aria-describedby={badAmps ? 'tg-amps-bad' : undefined} onChange={(e) => setText(e.target.value)} />
            <button type="submit" className="btn btn-primary">
              {T('start')}
            </button>
            {badAmps && (
              <p id="tg-amps-bad" className="tg-error" role="alert">
                {T('ampsBad')}
              </p>
            )}
          </form>
        )}
      </section>
      {phase && phase !== 'zero' && (
        <section className="lcard tg-card" aria-label={T('tableTitle')}>
          <Table result={result} />
          {n > 0 && phase === 'current' && (
            <button type="button" className="btn btn-quiet btn-block" onClick={() => put({ type: 'remove' })}>
              {T('remove')}
            </button>
          )}
        </section>
      )}
    </Live>
  );
}

/** The line the coil should lie along, and the needle as the reader sees it. */
function draw(g: CanvasRenderingContext2D, pivot: Point | null, tip: Point | null) {
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.clearRect(0, 0, NEEDLE_FRAME_PX, NEEDLE_FRAME_PX);
  if (!pivot) return;
  g.lineCap = 'round';
  const stroke = (from: Point, to: Point, colour: string, dash: number[] = []) => {
    for (const [c, w] of [['#000000aa', 4], [colour, 2]] as const) {
      g.setLineDash(dash);
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(from.x, from.y);
      g.lineTo(to.x, to.y);
      g.stroke();
    }
  };
  if (tip) {
    // Through the needle and on past it: the plane of the coil should lie along this line at zero.
    const size = Math.hypot(tip.x - pivot.x, tip.y - pivot.y) || 1;
    const u = { x: (tip.x - pivot.x) / size, y: (tip.y - pivot.y) / size };
    stroke({ x: pivot.x - u.x * 170, y: pivot.y - u.y * 170 }, { x: pivot.x + u.x * 170, y: pivot.y + u.y * 170 }, '#ffffff', [6, 8]);
    stroke(pivot, { x: pivot.x + u.x * size * 1.25, y: pivot.y + u.y * size * 1.25 }, '#ff9a3c');
  }
  g.setLineDash([]);
  g.fillStyle = '#ffffff';
  g.strokeStyle = '#000000';
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(pivot.x, pivot.y, 4, 0, Math.PI * 2);
  g.fill();
  g.stroke();
}
