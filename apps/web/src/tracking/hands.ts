// Optional hand tracking for the pushed-release check. Loaded only when the switch in
// Settings is on, so the frame loop pays nothing otherwise. Any failure gives null and
// the check falls back to the bob's path alone.
import type { HandLandmarker } from '@mediapipe/tasks-vision';
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url';
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url';

// Google's hand landmark model, Apache 2.0, about 7.8 MB. Cached on the phone after the first load.
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const CACHE = 'airlab-models-v1';
const FINGERTIPS = [4, 8, 12, 16, 20];

async function modelBytes(): Promise<Uint8Array> {
  const cache = await caches.open(CACHE);
  let res = await cache.match(MODEL_URL);
  if (!res) {
    const net = await fetch(MODEL_URL);
    if (!net.ok) throw new Error(`hand model download failed: HTTP ${net.status}`);
    await cache.put(MODEL_URL, net.clone());
    res = net;
  }
  return new Uint8Array(await res.arrayBuffer());
}

let loading: Promise<HandLandmarker | null> | null = null;

/** The hand tracker, loaded once. Tries the GPU, then the CPU; null if neither works. */
export function loadHands(): Promise<HandLandmarker | null> {
  loading ??= (async () => {
    try {
      const { HandLandmarker } = await import('@mediapipe/tasks-vision');
      const bytes = await modelBytes();
      for (const delegate of ['GPU', 'CPU'] as const) {
        try {
          return await HandLandmarker.createFromOptions(
            { wasmLoaderPath, wasmBinaryPath },
            { baseOptions: { modelAssetBuffer: bytes, delegate }, runningMode: 'VIDEO', numHands: 2 },
          );
        } catch {
          // try the next delegate
        }
      }
    } catch {
      // no network on first use, or the runtime failed: the path check still runs
    }
    loading = null; // let a later visit try again
    return null;
  })();
  return loading;
}

/**
 * Distance in analysis-frame pixels from the bob to the nearest fingertip, or Infinity
 * when no hand is seen. The video and the analysis frame share an aspect ratio.
 */
export function fingertipDistancePx(
  hands: HandLandmarker,
  video: HTMLVideoElement,
  mediaTimeMs: number,
  bob: { x: number; y: number },
  frame: { width: number; height: number },
): number {
  let best = Infinity;
  try {
    const found = hands.detectForVideo(video, mediaTimeMs);
    for (const hand of found.landmarks) {
      for (const i of FINGERTIPS) {
        const p = hand[i];
        if (p) best = Math.min(best, Math.hypot(p.x * frame.width - bob.x, p.y * frame.height - bob.y));
      }
    }
  } catch {
    // a timestamp out of order after a rewind, or a lost GPU: treat as no hand
  }
  return best;
}
