import { analyseRun } from '@airlab/physics';
import { describe, expect, it } from 'vitest';
import { fitAnalysisSize } from '../state/run';
import { createFrameRun, MAX_RUN_S, TARGET_SWINGS } from './frameRun';
import type { FrameRun } from './frameRun';
import type { Frame, Point } from './tracker';

// The clips themselves are git-ignored and Node cannot decode video, so these
// tests draw the same frames analysis/make_synthetic.py draws, from the
// calibration files it writes: same pendulum equation, scale, colours and size.
type Calib = {
  lengthM: number;
  pivot: Point;
  truth?: { g: number; lengthM: number; releaseDeg: number; periodS: number; pxPerM: number; fps: number };
};
const clips = Object.entries(
  import.meta.glob<Calib>('../../../../analysis/calib/synth_*.json', { eager: true, import: 'default' }),
).map(([path, c]): [string, Calib] => [path.split('/').at(-1)!.replace('.json', ''), c]);

const W = 320;
const H = 240;
const WALL = [220, 215, 205] as const;
const BOB = [255, 128, 0] as const;
const BOB_R = 7;

/** Bob centre in every frame, from release at rest: theta'' = -(g/L) sin(theta), RK4. */
function bobPath(c: Calib, seconds: number): Point[] {
  const { g, releaseDeg, pxPerM, fps } = c.truth!;
  const lengthM = c.truth!.lengthM; // the real string; a calib may type it wrong on purpose
  const k = g / lengthM;
  const sub = 20;
  const dt = 1 / (fps * sub);
  let th = (releaseDeg * Math.PI) / 180;
  let om = 0;
  const out: Point[] = [];
  for (let i = 0; i <= seconds * fps * sub; i++) {
    if (i % sub === 0) {
      const r = lengthM * pxPerM;
      out.push({ x: c.pivot.x + r * Math.sin(th), y: c.pivot.y + r * Math.cos(th) });
    }
    const f = (a: number) => -k * Math.sin(a);
    const [t1, o1] = [om, f(th)];
    const [t2, o2] = [om + (dt / 2) * o1, f(th + (dt / 2) * t1)];
    const [t3, o3] = [om + (dt / 2) * o2, f(th + (dt / 2) * t2)];
    const [t4, o4] = [om + dt * o3, f(th + dt * t3)];
    th += (dt / 6) * (t1 + 2 * t2 + 2 * t3 + t4);
    om += (dt / 6) * (o1 + 2 * o2 + 2 * o3 + o4);
  }
  return out;
}

/** One analysis frame: the wall and a soft-edged bob (none if `bob` is null). */
function draw(bob: Point | null): Frame {
  const data = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const cover = bob ? Math.min(1, Math.max(0, BOB_R + 0.5 - Math.hypot(x - bob.x, y - bob.y))) : 0;
      const i = (y * W + x) * 4;
      for (let ch = 0; ch < 3; ch++) data[i + ch] = WALL[ch]! + (BOB[ch]! - WALL[ch]!) * cover;
      data[i + 3] = 255;
    }
  }
  return { data, width: W, height: H };
}

function calibrate(run: FrameRun, frame: Frame, pivot: Point, bob: Point) {
  run.setPivot(pivot);
  expect(run.setBob(frame, bob)).toBe(true);
}

describe('a synthetic clip', () => {
  it('has calibration files to test with', () => expect(clips.length).toBeGreaterThanOrEqual(3));

  it.each(clips)('%s gives the same samples from a video file and from the camera', (_name, c) => {
    const { fps, g, periodS } = c.truth!;
    const path = bobPath(c, MAX_RUN_S + 0.5);
    const frames = path.map((p) => draw(p));
    const at = (i: number) => i / fps;

    // Video file: paused on the first frame, calibrated, then played from 0.
    const video = createFrameRun(W, H);
    video.push(frames[0]!, 0);
    calibrate(video, frames[0]!, c.pivot, path[0]!);
    video.push(frames[0]!, 0);
    video.start();
    video.push(frames[0]!, 0);
    let end = 0;
    // The browser can hand over the paused first frame again when play starts.
    for (let i = 0; !video.push(frames[i]!, at(i)); i++) end = i + 1;

    // Camera: the clock is already running when the student calibrates and presses Start.
    const camera = createFrameRun(W, H);
    const t0 = 812.4;
    calibrate(camera, frames[0]!, c.pivot, path[0]!);
    for (let i = 5; i > 0; i--) camera.push(frames[0]!, t0 - at(i));
    camera.start();
    for (let i = 0; !camera.push(frames[i]!, t0 + at(i)); i++);

    expect(video.samples).toHaveLength(end + 1);
    expect(video.samples).toHaveLength(camera.samples.length);
    video.samples.forEach((s, i) => {
      const live = camera.samples[i]!;
      expect([s.x, s.y, s.found]).toEqual([live.x, live.y, live.found]);
      expect(s.t).toBeCloseTo(live.t, 9);
      // And both are where the bob really was.
      expect(Math.hypot(s.x - path[i]!.x, s.y - path[i]!.y)).toBeLessThan(0.3);
    });

    const result = analyseRun(video.samples, { pivot: c.pivot, lengthM: c.lengthM });
    expect(Math.abs(result.periodS - periodS) / periodS).toBeLessThan(0.0025);
    // A wrongly typed length scales g by the same factor; that is what length_suspect catches.
    const expectedG = (g * c.lengthM) / c.truth!.lengthM;
    expect(Math.abs(result.gCorrected - expectedG) / expectedG).toBeLessThan(0.005);
  });
});

describe('createFrameRun', () => {
  const c = clips.find(([n]) => n.endsWith('_45deg'))![1];
  const path = bobPath(c, 12);
  const first = draw(path[0]!);

  it(`stops at ${TARGET_SWINGS} full swings`, () => {
    const long = bobPath(c, MAX_RUN_S);
    const run = createFrameRun(W, H);
    calibrate(run, first, c.pivot, long[0]!);
    run.start();
    let i = 0;
    while (!run.push(draw(long[i]!), i / 30)) i++;
    expect(run.swings).toBe(TARGET_SWINGS);
    expect(i / 30).toBeLessThan(MAX_RUN_S);
  });

  it(`stops at ${MAX_RUN_S} s when the bob never swings`, () => {
    const run = createFrameRun(W, H);
    calibrate(run, first, c.pivot, path[0]!);
    run.start();
    let i = 0;
    while (!run.push(first, 5 + i / 30)) i++;
    expect(run.samples.at(-1)!.t).toBeCloseTo(MAX_RUN_S, 6);
  });

  it('marks frames with no bob and keeps the last position', () => {
    const run = createFrameRun(W, H);
    calibrate(run, first, c.pivot, path[0]!);
    run.start();
    run.push(first, 0);
    run.push(draw(null), 1 / 30);
    const [a, b] = run.samples;
    expect(b).toMatchObject({ x: a!.x, y: a!.y, found: false });
  });

  it('refuses a grey bob', () => {
    const run = createFrameRun(W, H);
    expect(run.setBob(draw(null), { x: 100, y: 100 })).toBe(false);
    expect(run.target).toBeNull();
  });

  it('goes back to the tapped bob for a second try, with no old samples', () => {
    const run = createFrameRun(W, H);
    calibrate(run, first, c.pivot, path[0]!);
    run.start();
    for (let i = 0; i < 40; i++) run.push(draw(path[i]!), i / 30);
    run.rewind();
    expect(run.recording).toBe(false);
    run.start();
    run.push(first, 0);
    expect(run.samples).toHaveLength(1);
    expect(run.samples[0]).toMatchObject({ t: 0, found: true });
    expect(run.samples[0]!.x).toBeCloseTo(path[0]!.x, 0);
  });
});

describe('fitAnalysisSize', () => {
  it.each([
    [640, 480, 320, 240],
    [1920, 1080, 320, 180],
    [1080, 1920, 135, 240],
    [0, 0, 320, 240],
  ])('fits %i x %i into %i x %i', (w, h, width, height) => {
    expect(fitAnalysisSize(w, h)).toEqual({ width, height });
  });
});
