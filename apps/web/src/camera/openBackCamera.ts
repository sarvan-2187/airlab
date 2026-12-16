import type { StringKey } from '@airlab/contracts';
import { isFakeCameraRequested, openFakePendulum } from './fakePendulum';

// Back camera at 640x480, 30 fps. Errors map to copy keys so the screen can
// say what went wrong and what to do.

export const CAMERA_CONSTRAINTS: MediaStreamConstraints = {
  audio: false,
  video: {
    facingMode: { ideal: 'environment' },
    width: { ideal: 640 },
    height: { ideal: 480 },
    frameRate: { ideal: 30 },
  },
};

export function supportsFrameCallback(): boolean {
  return typeof HTMLVideoElement !== 'undefined' && 'requestVideoFrameCallback' in HTMLVideoElement.prototype;
}

export function cameraErrorKey(err: unknown): StringKey {
  const name = err instanceof DOMException || err instanceof Error ? err.name : '';
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'camera.denied';
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'camera.notFound';
    case 'NotReadableError':
    case 'AbortError':
      return 'camera.inUse';
    default:
      return 'common.error';
  }
}

export async function openBackCamera(): Promise<MediaStream> {
  if (isFakeCameraRequested()) return openFakePendulum();
  if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('no getUserMedia', 'NotFoundError');
  return navigator.mediaDevices.getUserMedia(CAMERA_CONSTRAINTS);
}
