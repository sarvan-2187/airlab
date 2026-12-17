import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, PointerEvent } from "react";
import { t } from "@airlab/content";
import type { StringKey } from "@airlab/contracts";
import { STRONG_RELEASE_DEG, WIDE_RELEASE_DEG } from "@airlab/physics";
import { createFrameStats } from "../camera/frameStats";
import { Icon } from "../components/Icon";
import { Notice } from "../components/Notice";
import {
  cameraErrorKey,
  openBackCamera,
  supportsFrameCallback,
} from "../camera/openBackCamera";
import { releaseDemoBob } from "../camera/demoPendulum";
import { openVideoFile, showFirstFrame } from "../camera/openVideoFile";
import { keepScreenOn } from "../camera/wakeLock";
import { analysisSize, fitAnalysisSize } from "../state/run";
import type { RecordedRun } from "../state/run";
import type { Settings } from "../state/settings";
import { createFrameRun, TARGET_SWINGS } from "../tracking/frameRun";
import type { FrameRun } from "../tracking/frameRun";

const UI_REFRESH_MS = 200;
/** The overlay canvas is drawn at this multiple of the analysis frame so marks stay sharp on screen. */
const OVERLAY_SCALE = 3;
const HALO = "rgba(16, 22, 37, 0.85)";
const MARK = "#f3f4f1";
const MARK_OK = "#4ade80";
const MARK_LOST = "#ff8f85";
const MARK_GUIDE = "rgba(74, 222, 128, 0.9)";
const DEG = 180 / Math.PI;
const GAUGE_MAX_DEG = 45; // the gauge runs 0° to 45°; wider still reads at the end

/** Which band the held bob is in, from the same thresholds the wide_release rule uses. */
function gaugeZone(angleDeg: number): "good" | "wide" | "tooWide" {
  if (angleDeg <= WIDE_RELEASE_DEG) return "good";
  return angleDeg <= STRONG_RELEASE_DEG ? "wide" : "tooWide";
}

type Phase =
  | "starting"
  | "tapPivot"
  | "tapBob"
  | "ready"
  | "recording"
  | "error";

/** Where the frames come from. Both go through the same tracker and analysis. */
type Source = "camera" | "video";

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
  run: FrameRun | null;
  frame: ImageData | null;
  source: Source;
  looping: boolean; // frames are arriving: always for the camera, only during a run for a video
  firstFrameT: number; // media time of a video's first frame
  stats: ReturnType<typeof createFrameStats>;
  lastUiUpdate: number;
  releaseWakeLock: () => void;
};

const NO_READING = {
  found: false,
  swings: 0,
  periodS: null as number | null,
  angleDeg: null as number | null, // bob's angle from vertical, shown before Start
  msPerFrame: 0,
  fps: 0,
};

function newEngine(): Engine {
  return {
    width: 320,
    height: 240,
    ctx: null,
    run: null,
    frame: null,
    source: "camera",
    looping: false,
    firstFrameT: 0,
    stats: createFrameStats(),
    lastUiUpdate: 0,
    releaseWakeLock: () => undefined,
  };
}

export function Live({ settings, onRecorded, onBack }: Props) {
  const { lang } = settings;
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoUrlRef = useRef<string | null>(null);
  const frameCbRef = useRef<number | null>(null);
  const engine = useRef<Engine>(newEngine());
  const phaseRef = useRef<Phase>("starting");
  const sourceGen = useRef(0); // bumps on every stop, so a camera or video that opens late is dropped
  const onRecordedRef = useRef(onRecorded);
  const settingsRef = useRef(settings);
  useEffect(() => {
    onRecordedRef.current = onRecorded;
    settingsRef.current = settings;
  });

  const [phase, setPhaseState] = useState<Phase>(() =>
    supportsFrameCallback() ? "starting" : "error",
  );
  const [source, setSource] = useState<Source>("camera");
  const [errorKey, setErrorKey] = useState<StringKey | null>(() =>
    supportsFrameCallback() ? null : "camera.unsupported",
  );
  // The frame callback re-schedules itself through this ref.
  const tickRef = useRef<VideoFrameRequestCallback | null>(null);
  const [notice, setNotice] = useState<StringKey | null>(null);
  const [size, setSize] = useState({ width: 320, height: 240 });
  const [live, setLive] = useState(NO_READING);

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  }, []);

  const drawOverlay = useCallback(() => {
    const canvas = overlayRef.current;
    const e = engine.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    g.setTransform(OVERLAY_SCALE, 0, 0, OVERLAY_SCALE, 0, 0);
    g.clearRect(0, 0, e.width, e.height);
    g.lineCap = "round";
    // Every mark is a light stroke over a dark halo, so it reads on any camera picture.
    const stroke = (draw: () => void, colour: string, width: number) => {
      g.strokeStyle = HALO;
      g.lineWidth = width + 2;
      g.beginPath();
      draw();
      g.stroke();
      g.strokeStyle = colour;
      g.lineWidth = width;
      g.beginPath();
      draw();
      g.stroke();
    };
    const run = e.run;
    if (!run) return;
    if (phaseRef.current === "ready" && run.pivot && run.last) {
      // The 10° either side of vertical where a release gives a true g.
      const p = run.pivot;
      const r = Math.hypot(run.last.x - p.x, run.last.y - p.y);
      const a = WIDE_RELEASE_DEG / DEG;
      g.setLineDash([4, 4]);
      stroke(
        () => {
          g.moveTo(p.x, p.y);
          g.lineTo(p.x - r * Math.sin(a), p.y + r * Math.cos(a));
          g.moveTo(p.x, p.y);
          g.lineTo(p.x + r * Math.sin(a), p.y + r * Math.cos(a));
        },
        MARK_GUIDE,
        1.25,
      );
      g.setLineDash([]);
    }
    if (run.pivot && run.last && run.target) {
      const p = run.pivot;
      const b = run.last;
      const colour = run.found ? MARK : MARK_LOST;
      stroke(
        () => {
          g.moveTo(p.x, p.y);
          g.lineTo(b.x, b.y);
        },
        colour,
        1.25,
      );
      stroke(
        () => g.arc(b.x, b.y, 9, 0, Math.PI * 2),
        run.found ? MARK_OK : MARK_LOST,
        2.25,
      );
    }
    if (run.pivot) {
      const { x, y } = run.pivot;
      stroke(
        () => {
          g.moveTo(x - 7, y);
          g.lineTo(x + 7, y);
          g.moveTo(x, y - 7);
          g.lineTo(x, y + 7);
        },
        MARK,
        1.5,
      );
    }
  }, []);

  const showReading = useCallback(() => {
    const e = engine.current;
    if (!e.run) return;
    const { fps, msPerFrame } = e.stats.snapshot();
    const { found, swings, periodS, pivot, last } = e.run;
    const angleDeg =
      found && pivot && last
        ? Math.abs(Math.atan2(last.x - pivot.x, last.y - pivot.y)) * DEG
        : null;
    setLive({ found, swings, periodS, angleDeg, msPerFrame, fps });
  }, []);

  /** Draws the current picture into the analysis frame and tracks it. True once the run is complete. */
  const processFrame = useCallback(
    (mediaTimeS: number) => {
      const video = videoRef.current;
      const e = engine.current;
      if (!video || !e.ctx || !e.run) return false;
      e.ctx.drawImage(video, 0, 0, e.width, e.height);
      e.frame = e.ctx.getImageData(0, 0, e.width, e.height);
      const done = e.run.push(e.frame, mediaTimeS);
      drawOverlay();
      return done;
    },
    [drawOverlay],
  );

  const stopFrames = useCallback(() => {
    engine.current.looping = false;
    if (frameCbRef.current !== null)
      videoRef.current?.cancelVideoFrameCallback(frameCbRef.current);
    frameCbRef.current = null;
  }, []);

  const startFrames = useCallback(() => {
    const video = videoRef.current;
    if (!video || !tickRef.current) return;
    engine.current.looping = true;
    frameCbRef.current = video.requestVideoFrameCallback(tickRef.current);
  }, []);

  const closeSource = useCallback(() => {
    sourceGen.current++;
    stopFrames();
    videoRef.current?.pause();
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    if (videoUrlRef.current) URL.revokeObjectURL(videoUrlRef.current);
    videoUrlRef.current = null;
    const e = engine.current;
    e.releaseWakeLock();
    e.releaseWakeLock = () => undefined;
    e.run = null;
    e.frame = null;
  }, [stopFrames]);

  const fail = useCallback(
    (key: StringKey) => {
      closeSource();
      drawOverlay();
      setErrorKey(key);
      setPhase("error");
    },
    [closeSource, drawOverlay, setPhase],
  );

  const finishRecording = useCallback(
    (reason: "done" | "hidden") => {
      const e = engine.current;
      const { run } = e;
      if (!run?.recording) return;
      run.stop();
      e.releaseWakeLock();
      e.releaseWakeLock = () => undefined;
      if (reason === "done") {
        const current = settingsRef.current;
        onRecordedRef.current({
          settings: current,
          calibration: { pivot: run.pivot!, lengthM: current.lengthM },
          frame: { width: e.width, height: e.height },
          samples: run.samples,
        });
        return;
      }
      // Frames stopped while the page was hidden, so the timing has a gap: ask for a new run.
      setNotice("live.incomplete");
      const video = videoRef.current;
      if (e.source === "camera" || !video) {
        setPhase("ready");
        return;
      }
      stopFrames();
      run.rewind();
      setPhase("starting");
      const gen = sourceGen.current;
      showFirstFrame(video)
        .then((firstFrameT) => {
          if (gen !== sourceGen.current) return;
          e.firstFrameT = firstFrameT;
          processFrame(firstFrameT);
          showReading();
          setPhase("ready");
        })
        .catch(() => {
          if (gen === sourceGen.current) fail("live.videoError");
        });
    },
    [fail, processFrame, setPhase, showReading, stopFrames],
  );

  const onFrame = useCallback(
    (_now: number, meta: VideoFrameCallbackMetadata) => {
      const video = videoRef.current;
      const e = engine.current;
      if (!video || !e.looping) return;

      const t0 = performance.now();
      const done = processFrame(meta.mediaTime);
      e.stats.record(
        meta.mediaTime,
        meta.presentedFrames,
        performance.now() - t0,
      );
      if (done) finishRecording("done");

      if (t0 - e.lastUiUpdate > UI_REFRESH_MS) {
        e.lastUiUpdate = t0;
        showReading();
      }

      if (e.looping && tickRef.current)
        frameCbRef.current = video.requestVideoFrameCallback(tickRef.current);
    },
    [finishRecording, processFrame, showReading],
  );
  useEffect(() => {
    tickRef.current = onFrame;
  }, [onFrame]);

  /** A fresh analysis canvas and tracker for a source that has just opened. */
  const prepare = useCallback((dims: { width: number; height: number }) => {
    const work = document.createElement("canvas");
    work.width = dims.width;
    work.height = dims.height;
    const e = engine.current;
    e.width = dims.width;
    e.height = dims.height;
    e.ctx = work.getContext("2d", { willReadFrequently: true });
    e.run = createFrameRun(dims.width, dims.height);
    e.stats = createFrameStats();
    setSize(dims);
    setLive(NO_READING);
    if (!e.ctx) throw new Error("no 2d context");
  }, []);

  const startCamera = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !supportsFrameCallback()) return;
    const gen = sourceGen.current;
    try {
      const stream = await openBackCamera(settingsRef.current.demo);
      if (gen !== sourceGen.current) {
        stream.getTracks().forEach((tr) => tr.stop());
        return;
      }
      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();
      if (gen !== sourceGen.current) return;

      prepare(analysisSize(video.videoWidth, video.videoHeight));
      engine.current.source = "camera";
      startFrames();
      setPhase("tapPivot");
    } catch (err) {
      if (gen !== sourceGen.current) return; // stopped while opening: not an error
      fail(cameraErrorKey(err));
    }
  }, [fail, prepare, setPhase, startFrames]);

  const startVideo = useCallback(
    async (file: File) => {
      const video = videoRef.current;
      if (!video) return;
      const gen = sourceGen.current;
      const url = URL.createObjectURL(file);
      videoUrlRef.current = url;
      try {
        const firstFrameT = await openVideoFile(video, url);
        if (gen !== sourceGen.current) return;
        prepare(fitAnalysisSize(video.videoWidth, video.videoHeight));
        const e = engine.current;
        e.source = "video";
        e.firstFrameT = firstFrameT;
        processFrame(firstFrameT);
        setPhase("tapPivot");
      } catch {
        if (gen === sourceGen.current) fail("live.videoError");
      }
    },
    [fail, prepare, processFrame, setPhase],
  );

  /** Closes what is open and shows the opening state for the next source. */
  function switchTo(next: Source) {
    closeSource();
    drawOverlay();
    setSource(next);
    setErrorKey(null);
    setNotice(null);
    setPhase("starting");
  }

  function onPickVideo(ev: ChangeEvent<HTMLInputElement>) {
    const file = ev.currentTarget.files?.[0];
    ev.currentTarget.value = ""; // so the same file can be picked again
    if (!file) return;
    switchTo("video");
    void startVideo(file);
  }

  function onUseCamera() {
    switchTo("camera");
    void startCamera();
  }

  useEffect(() => {
    void startCamera();
    return closeSource;
  }, [startCamera, closeSource]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") finishRecording("hidden");
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [finishRecording]);

  function onTap(ev: PointerEvent<HTMLCanvasElement>) {
    const canvas = ev.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const e = engine.current;
    const { run } = e;
    if (!run) return;
    const x = ((ev.clientX - rect.left) / rect.width) * e.width;
    const y = ((ev.clientY - rect.top) / rect.height) * e.height;
    setNotice(null);

    if (phaseRef.current === "tapPivot") {
      run.setPivot({ x, y });
      setPhase("tapBob");
    } else if (phaseRef.current === "tapBob" && e.frame) {
      if (!run.setBob(e.frame, { x, y })) {
        // Too pale or grey to track by colour: the student needs a coloured bob.
        setNotice("live.bobNotFound");
        return;
      }
      if (e.source === "video") {
        // The video is paused, so no new frame will come to find the bob in.
        processFrame(e.firstFrameT);
        showReading();
      }
      setPhase("ready");
    }
    drawOverlay();
  }

  async function startRecording() {
    const e = engine.current;
    const { run } = e;
    const video = videoRef.current;
    if (!run || !video) return;
    const gen = sourceGen.current;
    setNotice(null);
    const release = await keepScreenOn();
    if (gen !== sourceGen.current) {
      release();
      return;
    }
    e.releaseWakeLock = release;
    run.start();
    setPhase("recording");
    if (e.source === "video") {
      // The paused first frame is the release, so it is the first sample.
      processFrame(e.firstFrameT);
      startFrames();
      try {
        await video.play();
      } catch {
        if (gen === sourceGen.current && run.recording) fail("live.videoError");
      }
    }
    else if (settingsRef.current.demo) releaseDemoBob();
  }

  function recalibrate() {
    engine.current.run?.clearCalibration();
    setNotice(null);
    setPhase("tapPivot");
    drawOverlay();
  }

  const bobLost = (phase === "ready" || phase === "recording") && !live.found;
  let status: { key: StringKey; tone: "plain" | "error" | "rec" } | null = null;
  if (phase === "starting")
    status = {
      key: source === "video" ? "common.loading" : "camera.starting",
      tone: "plain",
    };
  else if (notice) status = { key: notice, tone: "error" };
  else if (phase === "tapPivot")
    status = { key: "live.tapPivot", tone: "plain" };
  else if (phase === "tapBob") status = { key: "live.tapBob", tone: "plain" };
  else if (bobLost) status = { key: "live.bobNotFound", tone: "error" };
  else if (phase === "ready")
    status = {
      key: source === "video" ? "live.videoReady" : "live.ready",
      tone: "plain",
    };
  else if (phase === "recording")
    status = { key: "live.recording", tone: "rec" };
  const tapping = phase === "tapPivot" || phase === "tapBob";

  return (
    <main className="live" lang={lang}>
      <div className="live-bar">
        {phase !== "recording" ? (
          <button type="button" className="btn btn-quiet" onClick={onBack}>
            <Icon name="back" />
            {t("common.back", lang)}
          </button>
        ) : (
          <span />
        )}
        {(phase === "tapBob" || phase === "ready") && (
          <button type="button" className="btn btn-quiet" onClick={recalibrate}>
            {t("live.recalibrate", lang)}
          </button>
        )}
      </div>

      <div>
        {settings.demo && <p className="demo-tag">{t("demo.banner", lang)}</p>}
        <div aria-live="polite">
          {status && (
            <p
              className={`status${status.tone === "error" ? " status-error" : ""}${status.tone === "rec" ? " status-rec" : ""}`}
            >
              {status.tone === "error" && <Icon name="alert" />}
              {status.tone === "rec" && (
                <span className="rec-dot" aria-hidden="true" />
              )}
              {t(status.key, lang)}
            </p>
          )}
        </div>
      </div>

      <div className="stage-wrap">
        <div
          className="stage"
          style={{
            aspectRatio: `${size.width} / ${size.height}`,
            ["--ar" as string]: size.width / size.height,
          }}
        >
          <video ref={videoRef} className="stage-layer" playsInline muted onEnded={() => finishRecording("done")} />
          <canvas
            ref={overlayRef}
            className={`stage-layer${tapping ? " stage-tap" : ""}`}
            width={size.width * OVERLAY_SCALE}
            height={size.height * OVERLAY_SCALE}
            onPointerDown={onTap}
            aria-label={tapping && status ? t(status.key, lang) : undefined}
          />
          {phase === "error" && errorKey && (
            <div className="stage-empty">
              <div className="actions">
                <Notice kind="error" live="assertive">
                  {t(errorKey, lang)}
                </Notice>
                {source === "camera" && errorKey !== "camera.unsupported" && (
                  <button
                    type="button"
                    className="btn btn-panel btn-block"
                    onClick={onUseCamera}
                  >
                    {t("common.retry", lang)}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {phase === "ready" && live.angleDeg !== null && (
        <div className={`readout gauge gauge-${gaugeZone(live.angleDeg)}`}>
          <div>
            <p className="readout-label">{t("gauge.label", lang)}</p>
            <p className="readout-value">
              {Math.round(live.angleDeg)}
              <span className="unit">°</span>
            </p>
          </div>
          <div className="gauge-track" aria-hidden="true">
            <span className="gauge-ok" style={{ width: `${(WIDE_RELEASE_DEG / GAUGE_MAX_DEG) * 100}%` }} />
            <span
              className="gauge-mark"
              style={{ left: `${(Math.min(live.angleDeg, GAUGE_MAX_DEG) / GAUGE_MAX_DEG) * 100}%` }}
            />
          </div>
          <p className="gauge-hint" aria-live="polite">
            {t(`gauge.${gaugeZone(live.angleDeg)}`, lang)}
          </p>
        </div>
      )}
      {phase !== "error" && !(phase === "ready" && live.angleDeg !== null) && (
        <div className="readout">
          <div>
            <p className="readout-label">{t("live.swings", lang)}</p>
            <p className="readout-value">
              {live.swings}
              <span className="of"> / {TARGET_SWINGS}</span>
            </p>
            <div className="ticks" aria-hidden="true">
              {Array.from({ length: TARGET_SWINGS }, (_, i) => (
                <span key={i} className={i < live.swings ? "on" : undefined} />
              ))}
            </div>
          </div>
          <div>
            <p className="readout-label">{t("live.period", lang)}</p>
            <p className="readout-value small">
              {live.periodS === null ? "–" : live.periodS.toFixed(2)}
              {live.periodS !== null && <span className="unit">&nbsp;s</span>}
            </p>
          </div>
          <p
            className="diag"
            aria-label={`${t("cameraTest.msPerFrame", lang)} ${live.msPerFrame.toFixed(1)} ms, ${t("cameraTest.fps", lang)} ${live.fps.toFixed(0)}`}
          >
            {live.msPerFrame.toFixed(1)}&nbsp;ms · {live.fps.toFixed(0)}
            &nbsp;fps
          </p>
        </div>
      )}

      <div className="live-actions">
        {phase === "recording" && (
          <button
            type="button"
            className="btn btn-panel btn-block"
            onClick={() => finishRecording("done")}
          >
            {t("live.stop", lang)}
          </button>
        )}
        {phase !== "recording" && phase !== "error" && (
          <button
            type="button"
            className="btn btn-panel btn-block"
            disabled={phase !== "ready"}
            onClick={() => void startRecording()}
          >
            {t("live.start", lang)}
          </button>
        )}
        {errorKey !== "camera.unsupported" && (
          // Hidden, not removed, during a run: the picture must not change size while it is tracked.
          <div
            className="live-source"
            style={{ visibility: phase === "recording" ? "hidden" : "visible" }}
          >
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => fileRef.current?.click()}
            >
              {t("live.useVideo", lang)}
            </button>
            {source === "video" && (
              <button
                type="button"
                className="btn btn-quiet"
                onClick={onUseCamera}
              >
                {t("cameraTest.start", lang)}
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="video/mp4"
              hidden
              onChange={onPickVideo}
            />
          </div>
        )}
      </div>
    </main>
  );
}
