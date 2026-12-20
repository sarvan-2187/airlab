import { labCoachBanner } from '@airlab/content';
import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { speak, stopSpeaking } from "@airlab/ai";
import { coachLine, springT, t } from "@airlab/content";
import type { StringKey } from "@airlab/contracts";
import { STRONG_RELEASE_DEG, WIDE_RELEASE_DEG } from "@airlab/physics";
import { createCoach } from "../live/coach";
import type { Coach, CoachLine } from "../live/coach";
import { createFrameStats } from "../camera/frameStats";
import { Icon } from "../components/Icon";
import { Notice } from "../components/Notice";
import {
  cameraErrorKey,
  openBackCamera,
  supportsFrameCallback,
} from "../camera/openBackCamera";
import { releaseDemoBob } from "../camera/demoPendulum";
import { releaseDemoSpring } from "../camera/demoSpring";
import { primeTick, tick } from "../live/tick";
import { setupChecks } from "../live/checks";
import { watchMotion } from "../live/motion";
import type { MotionWatch } from "../live/motion";
import { SetupChecks } from "../components/SetupChecks";
import { loadDetail } from "../state/detail";
import { sceneCheck } from "../tracking/tracker";
import type { Point, SceneCheck } from "../tracking/tracker";
import { toggleOn } from "../state/toggles";
import { fingertipDistancePx, loadHands } from "../tracking/hands";
import type { HandMark } from "../tracking/handPush";
import type { HandLandmarker } from "@mediapipe/tasks-vision";
import { AngleCurve, paintCurve } from "../components/AngleCurve";
import { Demo3D } from "../components/Demo3D";
import { openVideoFile, showFirstFrame } from "../camera/openVideoFile";
import { keepScreenOn } from "../camera/wakeLock";
import { analysisSize, fitAnalysisSize } from "../state/run";
import type { RecordedRun } from "../state/run";
import type { Settings } from "../state/settings";
import { createFrameRun, TARGET_SWINGS } from "../tracking/frameRun";
import { detectPoints } from "../tracking/autoDetect";
import type { Detection } from "../tracking/autoDetect";
import type { FrameRun } from "../tracking/frameRun";

const UI_REFRESH_MS = 200;
/** How often to look for the pivot and bob while the student has not tapped. */
const GUESS_EVERY_MS = 500;
/** The overlay canvas is drawn at this multiple of the analysis frame so marks stay sharp on screen. */
const OVERLAY_SCALE = 3;
const HALO = "rgba(16, 22, 37, 0.85)";
const MARK = "#f3f4f1";
const MARK_OK = "#4ade80";
const MARK_LOST = "#ff8f85";
/** The coach's arc: strong enough to see from where the student stands. */
const ARC_WIDE = "#ff4d3d";
const ARC_FILL_OK = "rgba(74, 222, 128, 0.28)";
const ARC_FILL_WIDE = "rgba(255, 77, 61, 0.38)";
const MARK_GUIDE = "rgba(74, 222, 128, 0.9)";
const DEG = 180 / Math.PI;
/** Frames in the tracking-confidence window: one second at 30 fps. */
const CONF_FRAMES = 30;
/** Bob positions kept for the trail. */
const TRAIL_N = 24;
/** Seconds of swing on the live curve. */
const CURVE_S = 8;
/** The scene check runs every this many frames before Start. */
const SCENE_EVERY = 6;

/** Which band the held bob is in, from the same thresholds the wide_release rule uses. */
function gaugeZone(angleDeg: number): "good" | "wide" | "tooWide" {
  if (angleDeg <= WIDE_RELEASE_DEG) return "good";
  return angleDeg <= STRONG_RELEASE_DEG ? "wide" : "tooWide";
}

/** The bob's angle from vertical in the last frame, or null when it was not found. */
function heldAngleDeg({ found, pivot, last }: FrameRun): number | null {
  return found && pivot && last ? Math.abs(Math.atan2(last.x - pivot.x, last.y - pivot.y)) * DEG : null;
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
  /** A recorded swing picked on the Lab screen: tracked in place of the camera. */
  video?: File;
  labCoach?: { progress: string; label: string; leave(): void };
  onRecorded(run: RecordedRun): void;
  onBack(): void;
};

/** Everything the frame loop reads and writes, kept out of React state so each frame costs no render. */
type Engine = {
  width: number;
  height: number;
  ctx: CanvasRenderingContext2D | null;
  run: FrameRun | null;
  coach: Coach;
  frame: ImageData | null;
  source: Source;
  looping: boolean; // frames are arriving: always for the camera, only during a run for a video
  firstFrameT: number; // media time of a video's first frame
  stats: ReturnType<typeof createFrameStats>;
  lastUiUpdate: number;
  hist: Uint8Array; // 1 = bob found, last CONF_FRAMES frames after calibration
  histI: number;
  histN: number;
  trail: Point[];
  curve: Array<{ t: number; v: number }>; // angle in degrees, or the spring's distance in px
  scene: SceneCheck | null;
  frameNo: number;
  hands: HandMark[]; // early looks for a hand on the bob, push check only
  releaseWakeLock: () => void;
};

/** Hand looks happen only this long after Start, every HAND_EVERY frames, to keep the frame budget. */
const HAND_WINDOW_S = 2.5;
const HAND_EVERY = 3;

const NO_READING = {
  found: false,
  swings: 0,
  periodS: null as number | null,
  angleDeg: null as number | null, // bob's angle from vertical, shown before Start
  coach: null as CoachLine | null, // the coach's line for the student holding the bob
  msPerFrame: 0,
  fps: 0,
  confidence: 1, // share of recent frames with the bob found
  luma: null as number | null,
  strayPx: null as number | null,
  steady: null as boolean | null,
};

function newEngine(): Engine {
  return {
    width: 320,
    height: 240,
    ctx: null,
    run: null,
    coach: createCoach(),
    frame: null,
    source: "camera",
    looping: false,
    firstFrameT: 0,
    stats: createFrameStats(),
    lastUiUpdate: 0,
    hist: new Uint8Array(CONF_FRAMES),
    histI: 0,
    histN: 0,
    trail: [],
    curve: [],
    scene: null,
    frameNo: 0,
    hands: [],
    releaseWakeLock: () => undefined,
  };
}

export function Live({ settings, video, onRecorded, onBack, labCoach }: Props) {
  const { lang } = settings;
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoUrlRef = useRef<string | null>(null);
  // Hand tracker for the pushed-release check: loaded only when that switch is on.
  const handsRef = useRef<HandLandmarker | null>(null);
  useEffect(() => {
    if (!toggleOn("pushCheck")) return;
    let alive = true;
    void loadHands().then((h) => {
      if (alive) handsRef.current = h;
    });
    return () => {
      alive = false;
    };
  }, []);
  const frameCbRef = useRef<number | null>(null);
  const engine = useRef<Engine>(newEngine());
  const curveRef = useRef<HTMLCanvasElement>(null);
  const motionRef = useRef<MotionWatch | null>(null);
  const [detail] = useState(loadDetail);
  const ticked = useRef(0); // full swings already ticked
  const phaseRef = useRef<Phase>("starting");
  const coachShow = useRef<CoachLine | null>(null); // the coach's line now; the state copy follows every UI_REFRESH_MS
  const sourceGen = useRef(0); // bumps on every stop, so a camera or video that opens late is dropped
  const onRecordedRef = useRef(onRecorded);
  const settingsRef = useRef(settings);
  useEffect(() => {
    onRecordedRef.current = onRecorded;
    settingsRef.current = settings;
  });
  // The gyroscope, for the "phone steady" check. No sensor: the check is left out.
  useEffect(() => {
    const m = watchMotion();
    motionRef.current = m;
    return () => {
      m.stop();
      motionRef.current = null;
    };
  }, []);

  const [phase, setPhaseState] = useState<Phase>(() =>
    supportsFrameCallback() ? "starting" : "error",
  );
  const [source, setSource] = useState<Source>(video ? "video" : "camera");
  const videoFileRef = useRef(video);
  const [errorKey, setErrorKey] = useState<StringKey | null>(() =>
    supportsFrameCallback() ? null : "camera.unsupported",
  );
  // The frame callback re-schedules itself through this ref.
  const tickRef = useRef<VideoFrameRequestCallback | null>(null);
  const [notice, setNotice] = useState<StringKey | null>(null);
  // Suggested pivot and bob, found in the picture. The student confirms them or taps by hand.
  const guessRef = useRef<Detection | null>(null);
  const guessOff = useRef(false); // the student chose to tap by hand
  const lastTry = useRef(-Infinity);
  const [hasGuess, setHasGuess] = useState(false);
  const [size, setSize] = useState({ width: 320, height: 240 });
  /** Demo only: the 3D view, shown once the pivot and bob are set (taps need the flat view). */
  const [view, setView] = useState<"2d" | "3d">("3d");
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
    if (phaseRef.current === "ready" && run.pivot && run.last && settingsRef.current.experiment !== "spring") {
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
      if (run.found) {
        // The coach's arc, from vertical to the string. Canvas angles: straight down is π/2.
        const theta = Math.atan2(run.last.x - p.x, run.last.y - p.y);
        const wide = Math.abs(theta) * DEG > WIDE_RELEASE_DEG;
        const arc = () => g.arc(p.x, p.y, r * 0.45, Math.PI / 2, Math.PI / 2 - theta, theta > 0);
        g.fillStyle = wide ? ARC_FILL_WIDE : ARC_FILL_OK;
        g.beginPath();
        g.moveTo(p.x, p.y);
        arc();
        g.closePath();
        g.fill();
        stroke(arc, wide ? ARC_WIDE : MARK_OK, 3);
      }
    }
    const guess = guessRef.current;
    if (guess && phaseRef.current === "tapPivot") {
      g.setLineDash([3, 3]);
      stroke(() => {
        g.moveTo(guess.pivot.x, guess.pivot.y);
        g.lineTo(guess.bob.x, guess.bob.y);
      }, MARK_GUIDE, 1.25);
      g.setLineDash([]);
      stroke(() => g.arc(guess.pivot.x, guess.pivot.y, 5, 0, Math.PI * 2), MARK_GUIDE, 2);
      stroke(() => g.arc(guess.bob.x, guess.bob.y, 11, 0, Math.PI * 2), MARK_GUIDE, 2);
    }
    if (e.trail.length > 1 && (phaseRef.current === "ready" || phaseRef.current === "recording")) {
      // The trail: the bob's last positions, fading out behind it.
      for (let i = 1; i < e.trail.length; i++) {
        g.strokeStyle = `rgba(255, 154, 72, ${((i / e.trail.length) * 0.85).toFixed(2)})`;
        g.lineWidth = 1 + (i / e.trail.length) * 2.5;
        g.beginPath();
        g.moveTo(e.trail[i - 1]!.x, e.trail[i - 1]!.y);
        g.lineTo(e.trail[i]!.x, e.trail[i]!.y);
        g.stroke();
      }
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

  /** The live curve: the last CURVE_S seconds of angle (or the spring's stretch) against time. */
  const drawCurve = useCallback(() => {
    paintCurve(curveRef.current, engine.current.curve, { windowS: CURVE_S, spring: settingsRef.current.experiment === "spring" });
  }, []);

  /** Looks for the pivot and bob in the latest frame, once, while the student has not tapped. */
  const tryGuess = useCallback(() => {
    const e = engine.current;
    if (phaseRef.current !== "tapPivot" || guessOff.current || guessRef.current || !e.frame) return;
    const found = detectPoints(e.frame, settingsRef.current.experiment === "spring" ? "spring" : "pendulum");
    if (!found) return;
    guessRef.current = found;
    setHasGuess(true);
    drawOverlay();
  }, [drawOverlay]);

  const showReading = useCallback(() => {
    const e = engine.current;
    if (!e.run) return;
    const { fps, msPerFrame } = e.stats.snapshot();
    const { found, swings, periodS } = e.run;
    let hits = 0;
    for (let i = 0; i < e.histN; i++) hits += e.hist[i]!;
    setLive({
      found,
      swings,
      periodS,
      angleDeg: heldAngleDeg(e.run),
      coach: coachShow.current,
      msPerFrame,
      fps,
      confidence: e.histN ? hits / e.histN : 1,
      luma: e.scene?.luma ?? null,
      strayPx: e.scene ? e.scene.strayPx : null,
      // A video file was not filmed by this phone, so its motion says nothing about it. The demo
      // keeps the check: the student still holds this phone.
      steady: e.source === "video" ? null : (motionRef.current?.steady() ?? null),
    });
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
      const run = e.run;
      const hands = handsRef.current;
      const first = hands && run.recording && run.found && run.last && run.samples.length % HAND_EVERY === 0 && mediaTimeS - run.samples[0]!.t < HAND_WINDOW_S ? run.samples.find((s) => s.found) : undefined;
      if (hands && run.last && first) {
        e.hands.push({
          t: mediaTimeS,
          dPx: fingertipDistancePx(hands, video, mediaTimeS * 1000, run.last, e),
          movedPx: Math.hypot(run.last.x - first.x, run.last.y - first.y),
        });
      }
      if (run.pivot && run.target) {
        e.hist[e.histI] = run.found ? 1 : 0;
        e.histI = (e.histI + 1) % CONF_FRAMES;
        e.histN = Math.min(CONF_FRAMES, e.histN + 1);
        if (run.found && run.last) {
          e.trail.push({ x: run.last.x, y: run.last.y });
          if (e.trail.length > TRAIL_N) e.trail.shift();
          const dx = run.last.x - run.pivot.x;
          const dy = run.last.y - run.pivot.y;
          const v = settingsRef.current.experiment === "spring" ? Math.hypot(dx, dy) : Math.atan2(dx, dy) * DEG;
          e.curve.push({ t: mediaTimeS, v });
        } else if (e.curve.length && !Number.isNaN(e.curve[e.curve.length - 1]!.v)) {
          // A lost frame breaks the line: the curve shows a gap, not a guess.
          e.curve.push({ t: mediaTimeS, v: Number.NaN });
        }
        while (e.curve.length && mediaTimeS - e.curve[0]!.t > CURVE_S) e.curve.shift();
      }
      if (phaseRef.current === "ready" && ++e.frameNo % SCENE_EVERY === 0) {
        e.scene = sceneCheck(e.frame, run.target, run.found ? run.last : null);
      }
      // One tick for each new full swing while recording; a new run starts the count again.
      if (e.run.recording && e.run.swings > ticked.current) tick();
      ticked.current = e.run.recording ? e.run.swings : 0;
      drawOverlay();
      drawCurve();
      return done;
    },
    [drawOverlay, drawCurve],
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
    stopSpeaking();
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
          hands: handsRef.current ? e.hands : undefined,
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

      if (phaseRef.current === "ready" && e.run && settingsRef.current.experiment !== "spring") {
        const { say, show } = e.coach.push(heldAngleDeg(e.run), meta.mediaTime);
        coachShow.current = show;
        const { lang: voice } = settingsRef.current;
        // Not awaited: the line is on screen too, so a missing voice costs nothing.
        if (say && toggleOn("coachVoice")) void speak(coachLine(say, voice), voice);
      }

      if (t0 - lastTry.current > GUESS_EVERY_MS) {
        lastTry.current = t0;
        tryGuess();
      }

      if (t0 - e.lastUiUpdate > UI_REFRESH_MS) {
        e.lastUiUpdate = t0;
        showReading();
      }

      if (e.looping && tickRef.current)
        frameCbRef.current = video.requestVideoFrameCallback(tickRef.current);
    },
    [finishRecording, processFrame, showReading, tryGuess],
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
    e.run = createFrameRun(dims.width, dims.height, settingsRef.current.experiment === "spring" ? "spring" : "pendulum");
    // The demo bob cannot be moved by hand, so one spoken warning is enough there.
    e.coach = createCoach(settingsRef.current.demo ? 1 : undefined);
    coachShow.current = null;
    guessRef.current = null;
    guessOff.current = false;
    setHasGuess(false);
    e.stats = createFrameStats();
    e.histN = 0;
    e.histI = 0;
    e.trail = [];
    e.curve = [];
    e.scene = null;
    setSize(dims);
    setLive(NO_READING);
    if (!e.ctx) throw new Error("no 2d context");
  }, []);

  const startCamera = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !supportsFrameCallback()) return;
    const gen = sourceGen.current;
    try {
      const st = settingsRef.current;
      const spring = st.experiment === "spring" ? { massKg: (st.massG ?? 200) / 1000, springMassKg: (st.springMassG ?? 0) / 1000 } : undefined;
      const stream = await openBackCamera(st.demo, st.demoDeg, spring, st.lengthM);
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
        tryGuess();
      } catch {
        if (gen === sourceGen.current) fail("live.videoError");
      }
    },
    [fail, prepare, processFrame, setPhase, tryGuess],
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

  function onUseCamera() {
    switchTo("camera");
    void startCamera();
  }

  useEffect(() => {
    if (videoFileRef.current) void startVideo(videoFileRef.current);
    else void startCamera();
    return closeSource;
  }, [startCamera, startVideo, closeSource]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState !== "hidden") return;
      stopSpeaking();
      finishRecording("hidden");
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [finishRecording]);

  /** Forgets the suggestion. off: the student wants to tap, so stop looking. */
  function dropGuess(off: boolean) {
    guessRef.current = null;
    guessOff.current = off;
    lastTry.current = -Infinity;
    setHasGuess(false);
  }

  /** Takes the suggested points, exactly as if the student had tapped them. */
  function acceptGuess() {
    const e = engine.current;
    const guess = guessRef.current;
    if (!e.run || !guess || !e.frame) return;
    dropGuess(true);
    e.run.setPivot(guess.pivot);
    if (!e.run.setBob(e.frame, guess.bob)) {
      e.run.clearCalibration();
      setNotice("live.bobNotFound");
      drawOverlay();
      return;
    }
    if (e.source === "video") {
      processFrame(e.firstFrameT);
      showReading();
    }
    setPhase("ready");
    drawOverlay();
  }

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
      dropGuess(true);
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
    primeTick(); // inside the tap, so the browser allows the ticks
    stopSpeaking(); // before the swing, so the voice never runs into it
    setNotice(null);
    const release = await keepScreenOn();
    if (gen !== sourceGen.current) {
      release();
      return;
    }
    e.releaseWakeLock = release;
    run.start();
    e.hands = [];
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
    else if (settingsRef.current.demo) {
      if (settingsRef.current.experiment === "spring") releaseDemoSpring();
      else releaseDemoBob();
    }
  }

  function recalibrate() {
    engine.current.run?.clearCalibration();
    dropGuess(false);
    engine.current.coach.reset();
    coachShow.current = null;
    stopSpeaking();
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
    status = { key: hasGuess ? "live.autoFound" : "live.tapPivot", tone: "plain" };
  else if (phase === "tapBob") status = { key: "live.tapBob", tone: "plain" };
  else if (bobLost && phase === "ready") status = { key: "live.bobNotFound", tone: "error" };
  // The checks panel says what to do before Start; no second line for it up here.
  else if (phase === "ready") status = null;
  else if (phase === "recording")
    status = { key: "live.recording", tone: "rec" };
  const tapping = phase === "tapPivot" || phase === "tapBob";
  const calibrated = phase === "ready" || phase === "recording";
  const isSpring = settings.experiment === "spring";
  const show3d = Boolean(settings.demo) && view === "3d" && calibrated;

  const zoneNow = live.angleDeg === null || isSpring ? null : gaugeZone(live.angleDeg);
  // Anything over the limit is red, like the arc; the words still tell a bit wide from too wide.
  const zoneTone = zoneNow && zoneNow !== "good" ? "tooWide" : zoneNow;
  const coach = phase === "ready" && !notice && live.found ? live.coach : null;
  const detailed = detail === "detailed";
  const lostRec = phase === "recording" && !live.found;
  const checks = setupChecks({
    luma: live.luma,
    strayPx: live.strayPx,
    bobFound: live.found,
    steady: live.steady,
    angleDeg: isSpring ? null : live.angleDeg,
  });
  const conf = live.confidence;
  const confTone = lostRec || conf < 0.6 ? "bad" : conf < 0.9 ? "mid" : "ok";
  const speed = `${live.msPerFrame.toFixed(1)} ms · ${live.fps.toFixed(0)} fps`;
  let note: { text: string; tone?: string } = { text: detailed ? speed : "" };
  // The coach's line takes the place of "Press Start", and the demo bob cannot be lowered: keep saying what to press.
  if (settings.demo && coach === "lower") note = { text: t("live.ready", lang) };
  else if (phase === "ready" && zoneNow && zoneTone) note = { text: t(`gauge.${zoneNow}`, lang), tone: zoneTone };
  else if (show3d) note = { text: t("demo.view3dHint", lang) };
  else if (settings.demo) note = { text: isSpring ? springT("spring.demoBanner") : labCoachBanner(t("demo.banner", lang), settings.lengthM) };

  return (
    <main className={`live${labCoach ? " lab-coach-live" : ""}${show3d ? " live-3d" : ""}`} lang={lang}>
      {show3d && <Demo3D lang={lang} spring={isSpring} />}
      <div className="topbar">
        {phase === "recording" ? (
          <span className="pill rec-pill">
            <span className="dot" aria-hidden="true" />
            {t(settings.demo ? "live.demoTag" : "live.recording", lang)}
          </span>
        ) : (
          <button type="button" className="round" onClick={onBack} aria-label={t("common.back", lang)}>
            <Icon name="back" />
          </button>
        )}
        {calibrated && (
          <span className={`pill track-chip is-${confTone}`} role="status">
            <span className="track-dot" aria-hidden="true" />
            {lostRec
              ? t("live.lost", lang)
              : detailed
                ? `${t("live.tracking", lang)} ${Math.round(conf * 100)}%`
                : <span className="visually-hidden">{t("live.tracking", lang)} {Math.round(conf * 100)}%</span>}
          </span>
        )}
        {settings.demo && (
          <div className="seg" role="group" aria-label={t("demo.viewLabel", lang)}>
            {(["2d", "3d"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} disabled={!calibrated} onClick={() => setView(v)}>
                {t(v === "2d" ? "demo.view2d" : "demo.view3d", lang)}
              </button>
            ))}
          </div>
        )}
      </div>

      {labCoach && <div className="lab-coach-strip">
        <span>{labCoach.progress}</span>
        <button type="button" onClick={labCoach.leave}>{labCoach.label}</button>
      </div>}
      <div aria-live="polite">
        {coach ? (
          <p className={`pill status-pill${coach === "lower" ? " is-error" : ""}`}>
            <Icon name={coach === "lower" ? "alert" : "check"} />
            {coachLine(coach, lang)}
          </p>
        ) : lostRec ? (
          <div className="lost-banner" role="alert">
            <Icon name="alert" />
            <span>
              <b>{t("live.lostBanner", lang)}</b>
              <small>{t("live.lostHint", lang)}</small>
            </span>
          </div>
        ) : status && status.tone !== "rec" && (
          <p className={`pill status-pill${status.tone === "error" ? " is-error" : ""}`}>
            {status.tone === "error" && <Icon name="alert" />}
            {t(status.key, lang)}
          </p>
        )}
      </div>

      <div className="stage-wrap">
        <div
          className="stage"
          style={{
            aspectRatio: `${size.width} / ${size.height}`,
            ["--ar" as string]: size.width / size.height,
            // Hidden, not removed, in 3D: the tracker still reads this view.
            visibility: show3d ? "hidden" : "visible",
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
                  <button type="button" className="btn btn-primary btn-block" onClick={onUseCamera}>
                    {t("common.retry", lang)}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {phase === "ready" ? (
        <section className="lcard lcard-checks" aria-label={t("check.title", lang)}>
          <SetupChecks checks={checks} lang={lang} open={detailed} angleDeg={isSpring ? null : live.angleDeg} />
          {note.text && note.text !== speed && (
            <p className={`lcard-note${note.tone ? ` ${note.tone}` : ""}`} aria-live={note.tone ? "polite" : undefined}>
              {note.text}
            </p>
          )}
          <p className="lcard-note">
            {t("check.warnOnly", lang)}
            {detailed && <> · {speed}</>}
          </p>
        </section>
      ) : phase !== "error" ? (
        <section className="lcard" aria-label={isSpring ? springT("spring.cycles") : t("live.swings", lang)}>
          {phase === "recording" && (
            <AngleCurve canvasRef={curveRef} label={isSpring ? springT("spring.curve") : t("live.curve", lang)} />
          )}
          <div className="stat">
            <span className="label">{isSpring ? springT("spring.cycles") : t("live.swings", lang)}</span>
            <span className="stat-value">
              {live.swings}/{TARGET_SWINGS}
            </span>
          </div>
          {!isSpring && (
            <div className="stat">
              <span className="label">{t(phase === "recording" ? "live.angleNow" : "gauge.label", lang)}</span>
              <span className="stat-value">{live.angleDeg === null ? "–" : `${live.angleDeg.toFixed(1)}°`}</span>
            </div>
          )}
          <div className="stat">
            <span className="label">{t("live.period", lang)}</span>
            <span className="stat-value">{live.periodS === null ? "–" : `${live.periodS.toFixed(2)} s`}</span>
          </div>
          <div className="progress" aria-hidden="true">
            <span style={{ width: `${(Math.min(live.swings, TARGET_SWINGS) / TARGET_SWINGS) * 100}%` }} />
          </div>
          {note.text && (
            <p className={`lcard-note${note.tone ? ` ${note.tone}` : ""}`} aria-live={note.tone ? "polite" : undefined}>
              {note.text}
            </p>
          )}
        </section>
      ) : (
        <span />
      )}

      <div className={`live-actions${phase === "tapBob" || phase === "ready" ? " with-round" : ""}`}>
        {phase === "recording" ? (
          <button type="button" className="btn btn-danger btn-block" onClick={() => finishRecording("done")}>
            <span className="stop-sq" aria-hidden="true" />
            {t("live.stopAnalyse", lang)}
          </button>
        ) : phase === "tapPivot" && hasGuess ? (
          <button type="button" className="btn btn-primary btn-block" onClick={acceptGuess}>
            {t("live.useFound", lang)}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={phase !== "ready"}
            onClick={() => void startRecording()}
          >
            {t("live.start", lang)}
          </button>
        )}
        {(phase === "tapBob" || phase === "ready") && (
          <button type="button" className="round" onClick={recalibrate} aria-label={t("live.recalibrate", lang)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v3.8h3.8" />
            </svg>
          </button>
        )}
      </div>
    </main>
  );
}
