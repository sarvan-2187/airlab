import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { t } from '@airlab/content';
import type { Sample, StringKey } from '@airlab/contracts';
import { createFrameStats } from '../camera/frameStats';
import { cameraErrorKey, openBackCamera, supportsFrameCallback } from '../camera/openBackCamera';
import { keepScreenOn } from '../camera/wakeLock';
import { analysisSize } from '../state/run';
import type { RecordedRun } from '../state/run';
import type { Settings } from '../state/settings';
import { createSwingCounter } from '../tracking/swings';
import type { SwingCounter } from '../tracking/swings';
import { createTracker, MIN_TARGET_SAT, sampleHsv } from '../tracking/tracker';
import type { Hsv, Point, Tracker } from '../tracking/tracker';

/** Stop after this many full swings or this many seconds, whichever comes first. */
const TARGET_SWINGS = 10;
const MAX_RUN_S = 30;
/** After this many frames without the bob, search the whole frame instead of near the last position. */
const LOST_FRAMES_BEFORE_FULL_SEARCH = 5;
const UI_REFRESH_MS = 200;

type Phase = 'starting' | 'tapPivot' | 'tapBob' | 'ready' | 'recording' | 'error';

type Props = {
  settings: Settings;
  onRecorded(run: RecordedRun): void;
  onBack(): void;
};

/** Everything the frame loop reads and writes, kept out of React state so each frame costs no render. */
type Engine = {
  width: number;
  height: number;
  ctx: CanvasRenderingContext2D | null;
  tracker: Tracker | null;
  frame: ImageData | null;
  pivot: Point | null;
  target: Hsv | null;
  last: Point | null;
  lostStreak: number;
  found: boolean;
  recording: boolean;
  startMediaT: number | null;
  samples: Sample[];
  counter: SwingCounter;
  swings: number;
  periodS: number | null;
  stats: ReturnType<typeof createFrameStats>;
  lastUiUpdate: number;
  releaseWakeLock: () => void;
};

function newEngine(): Engine {
  return {
    width: 320,
    height: 240,
    ctx: null,
    tracker: null,
    frame: null,
    pivot: null,
    target: null,
    last: null,
    lostStreak: 0,
    found: false,
    recording: false,
    startMediaT: null,
    samples: [],
    counter: createSwingCounter(),
    swings: 0,
    periodS: null,
    stats: createFrameStats(),
    lastUiUpdate: 0,
    releaseWakeLock: () => undefined,
  };
}

export function Live({ settings, onRecorded, onBack }: Props) {
  const { lang } = settings;
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameCbRef = useRef<number | null>(null);
  const engine = useRef<Engine>(newEngine());
  const phaseRef = useRef<Phase>('starting');
  const cameraGen = useRef(0); // bumps on every stop, so a camera that opens late is closed again
  const onRecordedRef = useRef(onRecorded);
  const settingsRef = useRef(settings);
  useEffect(() => {
    onRecordedRef.current = onRecorded;
    settingsRef.current = settings;
  });

  const [phase, setPhaseState] = useState<Phase>(() => (supportsFrameCallback() ? 'starting' : 'error'));
  const [errorKey, setErrorKey] = useState<StringKey | null>(() =>
    supportsFrameCallback() ? null : 'camera.unsupported',
  );
  // The frame callback re-schedules itself through this ref.
  const tickRef = useRef<VideoFrameRequestCallback | null>(null);
  const [notice, setNotice] = useState<StringKey | null>(null);
  const [size, setSize] = useState({ width: 320, height: 240 });
  const [live, setLive] = useState({ found: false, swings: 0, periodS: null as number | null, msPerFrame: 0, fps: 0 });

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  }, []);

  const drawOverlay = useCallback(() => {
    const canvas = overlayRef.current;
    const e = engine.current;
    const g = canvas?.getContext('2d');
    if (!canvas || !g) return;
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.lineWidth = 2;
    if (e.pivot) {
      g.strokeStyle = '#ffffff';
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(e.pivot.x, e.pivot.y, 4, 0, Math.PI * 2);
      g.fill();
    }
    if (e.pivot && e.last && e.target) {
      g.strokeStyle = e.found ? '#ffffff' : '#ff8a80';
      g.beginPath();
      g.moveTo(e.pivot.x, e.pivot.y);
      g.lineTo(e.last.x, e.last.y);
      g.stroke();
      g.fillStyle = e.found ? '#00e676' : '#ff8a80';
      g.strokeStyle = '#000000';
      g.beginPath();
      g.arc(e.last.x, e.last.y, 6, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
  }, []);

  const finishRecording = useCallback(
    (reason: 'done' | 'hidden') => {
      const e = engine.current;
      if (!e.recording) return;
      e.recording = false;
      e.releaseWakeLock();
      e.releaseWakeLock = () => undefined;
      if (reason === 'hidden') {
        // Frames stopped while the page was hidden, so the timing has a gap: ask for a new run.
        setNotice('live.incomplete');
        setPhase('ready');
        return;
      }
      const current = settingsRef.current;
      onRecordedRef.current({
        settings: current,
        calibration: { pivot: e.pivot!, lengthM: current.lengthM },
        frame: { width: e.width, height: e.height },
        samples: e.samples,
      });
    },
    [setPhase],
  );

  const onFrame = useCallback(
    (_now: number, meta: VideoFrameCallbackMetadata) => {
      const video = videoRef.current;
      const e = engine.current;
      if (!video || !e.ctx || !e.tracker) return;

      const t0 = performance.now();
      e.ctx.drawImage(video, 0, 0, e.width, e.height);
      const frame = e.ctx.getImageData(0, 0, e.width, e.height);
      e.frame = frame;

      let hit: Point | null = null;
      if (e.target) {
        const near = e.lostStreak < LOST_FRAMES_BEFORE_FULL_SEARCH ? e.last : null;
        hit = e.tracker.find(frame, e.target, near);
        if (hit) {
          e.last = { x: hit.x, y: hit.y };
          e.lostStreak = 0;
        } else {
          e.lostStreak++;
        }
        e.found = hit !== null;
      }
      e.stats.record(meta.mediaTime, meta.presentedFrames, performance.now() - t0);

      if (e.recording && e.pivot) {
        if (e.startMediaT === null) e.startMediaT = meta.mediaTime;
        const tS = meta.mediaTime - e.startMediaT;
        // A lost frame keeps the last known position so the JSON stays numeric; found = false marks it.
        const pos = e.last ?? e.pivot;
        e.samples.push({ t: tS, x: pos.x, y: pos.y, found: hit !== null });
        if (hit) {
          const state = e.counter.push(tS, Math.atan2(hit.x - e.pivot.x, hit.y - e.pivot.y));
          e.swings = state.swings;
          e.periodS = state.periodS;
        }
        if (e.swings >= TARGET_SWINGS || tS >= MAX_RUN_S) finishRecording('done');
      }

      drawOverlay();

      if (t0 - e.lastUiUpdate > UI_REFRESH_MS) {
        e.lastUiUpdate = t0;
        const s = e.stats.snapshot();
        setLive({ found: e.found, swings: e.swings, periodS: e.periodS, msPerFrame: s.msPerFrame, fps: s.fps });
      }

      if (streamRef.current && tickRef.current) frameCbRef.current = video.requestVideoFrameCallback(tickRef.current);
    },
    [drawOverlay, finishRecording],
  );
  useEffect(() => {
    tickRef.current = onFrame;
  }, [onFrame]);

  const stopCamera = useCallback(() => {
    cameraGen.current++;
    const video = videoRef.current;
    if (video && frameCbRef.current !== null) video.cancelVideoFrameCallback(frameCbRef.current);
    frameCbRef.current = null;
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    engine.current.releaseWakeLock();
    engine.current.recording = false;
  }, []);

  const startCamera = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !supportsFrameCallback()) return;
    const gen = cameraGen.current;
    try {
      const stream = await openBackCamera();
      if (gen !== cameraGen.current) {
        stream.getTracks().forEach((tr) => tr.stop());
        return;
      }
      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();
      if (gen !== cameraGen.current) return;

      const dims = analysisSize(video.videoWidth, video.videoHeight);
      const work = document.createElement('canvas');
      work.width = dims.width;
      work.height = dims.height;
      const e = engine.current;
      e.width = dims.width;
      e.height = dims.height;
      e.ctx = work.getContext('2d', { willReadFrequently: true });
      e.tracker = createTracker(dims.width, dims.height);
      setSize(dims);
      if (!e.ctx) throw new Error('no 2d context');

      frameCbRef.current = video.requestVideoFrameCallback(onFrame);
      setPhase(e.pivot ? (e.target ? 'ready' : 'tapBob') : 'tapPivot');
    } catch (err) {
      if (gen !== cameraGen.current) return; // stopped while opening: not an error
      stopCamera();
      setErrorKey(cameraErrorKey(err));
      setPhase('error');
    }
  }, [onFrame, setPhase, stopCamera]);

  useEffect(() => {
    void startCamera();
    return stopCamera;
  }, [startCamera, stopCamera]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') finishRecording('hidden');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [finishRecording]);

  function onTap(ev: PointerEvent<HTMLCanvasElement>) {
    const canvas = ev.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((ev.clientY - rect.top) / rect.height) * canvas.height;
    const e = engine.current;
    setNotice(null);

    if (phaseRef.current === 'tapPivot') {
      e.pivot = { x, y };
      setPhase('tapBob');
    } else if (phaseRef.current === 'tapBob' && e.frame) {
      const target = sampleHsv(e.frame, x, y);
      if (target.s < MIN_TARGET_SAT) {
        // Too pale or grey to track by colour: the student needs a coloured bob.
        setNotice('live.bobNotFound');
        return;
      }
      e.target = target;
      e.last = { x, y };
      e.lostStreak = 0;
      setPhase('ready');
    }
    drawOverlay();
  }

  async function startRecording() {
    const e = engine.current;
    e.samples = [];
    e.counter = createSwingCounter();
    e.swings = 0;
    e.periodS = null;
    e.startMediaT = null;
    setNotice(null);
    e.releaseWakeLock = await keepScreenOn();
    e.recording = true;
    setPhase('recording');
  }

  function recalibrate() {
    const e = engine.current;
    e.pivot = null;
    e.target = null;
    e.last = null;
    e.found = false;
    setNotice(null);
    setPhase('tapPivot');
    drawOverlay();
  }

  const instruction: StringKey | null =
    phase === 'tapPivot' ? 'live.tapPivot' : phase === 'tapBob' ? 'live.tapBob' : phase === 'ready' ? 'live.ready' : null;

  return (
    <main>
      <p className="instruction" aria-live="polite">
        {phase === 'starting' && t('camera.starting', lang)}
        {instruction && t(instruction, lang)}
        {phase === 'recording' && t('live.recording', lang)}
      </p>

      <div className="stage" style={{ aspectRatio: `${size.width} / ${size.height}` }}>
        <video ref={videoRef} className="stage-layer" playsInline muted />
        <canvas
          ref={overlayRef}
          className="stage-layer"
          width={size.width}
          height={size.height}
          onPointerDown={onTap}
          aria-label={instruction ? t(instruction, lang) : undefined}
        />
      </div>

      {phase === 'error' && errorKey && (
        <p className="error" role="alert">
          {t(errorKey, lang)}
        </p>
      )}
      {notice && (
        <p className="error" role="alert">
          {t(notice, lang)}
        </p>
      )}
      {(phase === 'ready' || phase === 'recording') && !live.found && (
        <p className="error" role="status">
          {t('live.bobNotFound', lang)}
        </p>
      )}

      <dl className="stats">
        <dt>{t('live.swings', lang)}</dt>
        <dd>
          {live.swings} / {TARGET_SWINGS}
        </dd>
        <dt>{t('live.period', lang)}</dt>
        <dd>{live.periodS === null ? '–' : `${live.periodS.toFixed(3)} s`}</dd>
        <dt>{t('cameraTest.msPerFrame', lang)}</dt>
        <dd>{live.msPerFrame.toFixed(1)} ms</dd>
        <dt>{t('cameraTest.fps', lang)}</dt>
        <dd>{live.fps.toFixed(1)}</dd>
      </dl>

      <div className="actions">
        {phase === 'error' && errorKey !== 'camera.unsupported' && (
          <button
            type="button"
            onClick={() => {
              setErrorKey(null);
              setPhase('starting');
              void startCamera();
            }}
          >
            {t('common.retry', lang)}
          </button>
        )}
        {phase === 'ready' && (
          <button type="button" onClick={() => void startRecording()}>
            {t('live.start', lang)}
          </button>
        )}
        {phase === 'recording' && (
          <button type="button" onClick={() => finishRecording('done')}>
            {t('live.stop', lang)}
          </button>
        )}
        {(phase === 'tapBob' || phase === 'ready') && (
          <button type="button" className="secondary" onClick={recalibrate}>
            {t('live.recalibrate', lang)}
          </button>
        )}
        {phase !== 'recording' && (
          <button type="button" className="secondary" onClick={onBack}>
            {t('common.back', lang)}
          </button>
        )}
      </div>
    </main>
  );
}
