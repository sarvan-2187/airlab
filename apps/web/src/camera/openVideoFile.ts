// A recorded video picked from the phone, shown in the same <video> element as
// the camera. The file is read on the phone only; nothing is uploaded.

/** The browser does not always report the paused frame; its time is then 0. */
const FIRST_FRAME_WAIT_MS = 300;

function once(video: HTMLVideoElement, event: 'loadedmetadata' | 'seeked'): Promise<void> {
  return new Promise((resolve, reject) => {
    const done = (act: () => void) => () => {
      video.removeEventListener(event, onEvent);
      video.removeEventListener('error', onError);
      act();
    };
    const onEvent = done(resolve);
    const onError = done(() => reject(video.error ?? new Error('video error')));
    video.addEventListener(event, onEvent);
    video.addEventListener('error', onError);
  });
}

/**
 * Pauses on the first frame and returns its media time. Setting the time makes
 * the browser decode the frame, so it can be drawn without playing.
 */
export async function showFirstFrame(video: HTMLVideoElement): Promise<number> {
  video.pause();
  const seeked = once(video, 'seeked');
  const shown = new Promise<number>((resolve) => {
    video.requestVideoFrameCallback((_now, meta) => resolve(meta.mediaTime));
  });
  video.currentTime = 0;
  await seeked;
  const mediaTime = await Promise.race([shown, new Promise<number>((r) => setTimeout(() => r(0), FIRST_FRAME_WAIT_MS))]);
  // A frame from before the jump can still arrive here; only a time near the start is the first frame.
  return mediaTime < 0.2 ? mediaTime : 0;
}

/** Loads the file, pauses on its first frame and returns that frame's media time. Rejects if the browser cannot play it. */
export async function openVideoFile(video: HTMLVideoElement, url: string): Promise<number> {
  const loaded = once(video, 'loadedmetadata');
  video.srcObject = null;
  video.preload = 'auto';
  video.src = url;
  await loaded;
  // Sound only, or a picture format this browser cannot decode.
  if (video.videoWidth === 0) throw new Error('no video picture');
  return showFirstFrame(video);
}
