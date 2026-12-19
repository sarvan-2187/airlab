// Camera frames for a new experiment, the way the pendulum gets them: a
// 320x240 analysis frame per video frame, timed by the frame's own media
// time (never Date.now()), with the screen kept on.

import { supportsFrameCallback } from '../camera/openBackCamera';
import { keepScreenOn } from '../camera/wakeLock';

export const FRAME_W = 320;
export const FRAME_H = 240;

export type Frame = { t: number; image: ImageData };

/** Plays `stream` in `video` and calls onFrame for every new frame until the returned stop() is called. */
export async function startFrames(video: HTMLVideoElement, stream: MediaStream, onFrame: (f: Frame) => void): Promise<() => void> {
  video.srcObject = stream;
  video.muted = true;
  video.playsInline = true;
  await video.play();
  const canvas = document.createElement('canvas');
  canvas.width = FRAME_W;
  canvas.height = FRAME_H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('no 2d canvas');
  const release = await keepScreenOn();
  let stopped = false;
  let handle = 0;

  const grab = (t: number) => {
    ctx.drawImage(video, 0, 0, FRAME_W, FRAME_H);
    onFrame({ t, image: ctx.getImageData(0, 0, FRAME_W, FRAME_H) });
  };
  if (supportsFrameCallback()) {
    const tick = (_now: number, meta: VideoFrameCallbackMetadata) => {
      if (stopped) return;
      grab(meta.mediaTime);
      handle = video.requestVideoFrameCallback(tick);
    };
    handle = video.requestVideoFrameCallback(tick);
  } else {
    // Old browsers: currentTime still comes from the video, not the wall clock.
    let last = -1;
    const tick = () => {
      if (stopped) return;
      if (video.currentTime !== last) grab((last = video.currentTime));
      handle = requestAnimationFrame(tick);
    };
    handle = requestAnimationFrame(tick);
  }

  return () => {
    stopped = true;
    if (supportsFrameCallback()) video.cancelVideoFrameCallback(handle);
    else cancelAnimationFrame(handle);
    release();
    stream.getTracks().forEach((tr) => tr.stop());
    video.srcObject = null;
  };
}
