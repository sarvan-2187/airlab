import type { Sample } from '@airlab/contracts';
import { createSwingCounter } from './swings';
import { createTracker, MIN_TARGET_SAT, sampleHsv } from './tracker';
import type { Frame, Hsv, Point } from './tracker';

// One run, frame by frame: calibration, tracking, samples and the auto stop.
// The camera and a recorded video both push their frames through this, so the
// same pictures always give the same samples. No DOM, so it runs in tests.

/** Stop after this many full swings or this many seconds, whichever comes first. */
export const TARGET_SWINGS = 10;
export const MAX_RUN_S = 30;
/** After this many frames without the bob, search the whole frame instead of near the last position. */
const LOST_FRAMES_BEFORE_FULL_SEARCH = 5;

export type FrameRun = {
  readonly pivot: Point | null;
  readonly target: Hsv | null;
  readonly last: Point | null;
  readonly found: boolean;
  readonly recording: boolean;
  readonly samples: Sample[];
  readonly swings: number;
  readonly periodS: number | null;
  setPivot(p: Point): void;
  /** Takes the bob colour at the tap. False if it is too pale or grey to track. */
  setBob(frame: Frame, tap: Point): boolean;
  clearCalibration(): void;
  start(): void;
  stop(): void;
  /** Ends the run and looks for the bob where it was tapped: a video going back to its first frame. */
  rewind(): void;
  /** Tracks the bob in one frame. True once the run has all it needs. */
  push(frame: Frame, mediaTimeS: number): boolean;
};

/**
 * mode 'spring': the bob moves up and down under the pivot, so swings are
 * counted from its distance to the pivot about the mean so far, not from the angle.
 */
export function createFrameRun(width: number, height: number, mode: 'pendulum' | 'spring' = 'pendulum'): FrameRun {
  const tracker = createTracker(width, height);
  let pivot: Point | null = null;
  let target: Hsv | null = null;
  let tapped: Point | null = null;
  let last: Point | null = null;
  let lostStreak = 0;
  let found = false;
  let recording = false;
  let startT: number | null = null;
  let lastT = -Infinity;
  let samples: Sample[] = [];
  let counter = createSwingCounter();
  let swings = 0;
  let periodS: number | null = null;
  let rSum = 0;
  let rCount = 0;

  return {
    get pivot() { return pivot; },
    get target() { return target; },
    get last() { return last; },
    get found() { return found; },
    get recording() { return recording; },
    get samples() { return samples; },
    get swings() { return swings; },
    get periodS() { return periodS; },

    setPivot(p) {
      pivot = p;
    },
    setBob(frame, tap) {
      const hsv = sampleHsv(frame, tap.x, tap.y);
      if (hsv.s < MIN_TARGET_SAT) return false;
      target = hsv;
      tapped = tap;
      last = tap;
      lostStreak = 0;
      return true;
    },
    clearCalibration() {
      pivot = target = tapped = last = null;
      found = false;
    },
    start() {
      samples = [];
      counter = createSwingCounter();
      swings = 0;
      periodS = null;
      rSum = rCount = 0;
      startT = null;
      lastT = -Infinity;
      recording = true;
    },
    stop() {
      recording = false;
    },
    rewind() {
      recording = false;
      last = tapped;
      lostStreak = 0;
    },
    push(frame, mediaTimeS) {
      // A video can show its paused first frame again when it starts to play.
      if (recording && mediaTimeS <= lastT) return false;

      let hit: Point | null = null;
      if (target) {
        hit = tracker.find(frame, target, lostStreak < LOST_FRAMES_BEFORE_FULL_SEARCH ? last : null);
        if (hit) {
          last = { x: hit.x, y: hit.y };
          lostStreak = 0;
        } else {
          lostStreak++;
        }
        found = hit !== null;
      }
      if (!recording || !pivot) return false;

      startT ??= mediaTimeS;
      lastT = mediaTimeS;
      const t = mediaTimeS - startT;
      // A lost frame keeps the last known position so the JSON stays numeric; found = false marks it.
      const pos = last ?? pivot;
      samples.push({ t, x: pos.x, y: pos.y, found: hit !== null });
      if (hit && mode === 'spring') {
        // Distance from the pivot about its mean so far, scaled to a small "angle" so the swing counter's gates apply.
        const r = Math.hypot(hit.x - pivot.x, hit.y - pivot.y);
        rSum += r;
        rCount++;
        ({ swings, periodS } = counter.push(t, (r - rSum / rCount) / Math.max(1, rSum / rCount)));
      } else if (hit) ({ swings, periodS } = counter.push(t, Math.atan2(hit.x - pivot.x, hit.y - pivot.y)));
      return swings >= TARGET_SWINGS || t >= MAX_RUN_S;
    },
  };
}
