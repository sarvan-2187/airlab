import type { StringKey } from '@airlab/contracts';
import { openDemoPendulum } from './demoPendulum';
import type { DemoKind } from './demoPendulum';
import { openDemoSpring } from './demoSpring';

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

/** In dev, ?fake=1 swaps the camera for the wide-release demo pendulum. */
function devFake(): DemoKind | undefined {
  return import.meta.env.DEV && new URLSearchParams(window.location.search).get('fake') === '1' ? 'wide' : undefined;
}

/** The back camera, or the simulated pendulum in demo mode. */
export async function openBackCamera(demo?: DemoKind, demoDeg?: number, spring?: { massKg: number; springMassKg: number }, lengthM?: number): Promise<MediaStream> {
  if (demo && spring) return openDemoSpring(spring.massKg, spring.springMassKg);
  const fake = demo ?? devFake();
  if (fake) return openDemoPendulum(fake, demo ? demoDeg : undefined, demo ? lengthM : undefined);
  if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('no getUserMedia', 'NotFoundError');
  return navigator.mediaDevices.getUserMedia(CAMERA_CONSTRAINTS);
}
