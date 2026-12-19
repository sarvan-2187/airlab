// What this phone reports about itself, and which model that suggests.
// Browsers say little: Chrome caps deviceMemory at 8 (so 12 and 16 GB phones
// read 8), gives the CPU core count, and WebGPU gives the GPU family and the
// largest buffer it accepts. The suggestion is only a starting point: the
// speed test after a download has the last word (CONTEXT.md section 9).
import type { ModelId } from './models';

export type DeviceInfo = {
  /** navigator.deviceMemory: 0.25 to 8, rounded; null when the browser hides it. */
  ramGb: number | null;
  /** navigator.hardwareConcurrency; null when hidden. */
  cores: number | null;
  webgpu: boolean;
  /** e.g. "qualcomm adreno-8xx"; null without WebGPU or when the browser hides it. */
  gpu: string | null;
  /** Largest single GPU buffer, bytes; the 2 GB model needs room for its weights. */
  maxBufferBytes: number | null;
};

export type Suggestion = {
  model: ModelId | 'none';
  /** Short English reason, for the settings screen and the team's notes. */
  reason: string;
};

export const MODEL_SIZE_MB: Record<ModelId, number> = { mini: 280, lite: 700, full: 2000 };

// Thresholds. Full needs a phone that reports the most memory a browser shows
// and a flagship-class CPU; Lite needs a mid-range phone.
const FULL_MIN_RAM_GB = 8;
const FULL_MIN_CORES = 8;
const FULL_MIN_BUFFER_BYTES = 1024 ** 3; // 1 GB: Gemma 4 E2B's largest tensors need big buffers
/** Under this the 1B model crowds the phone's memory; Mini (270M) is offered instead. */
const LITE_MIN_RAM_GB = 6;
/** Under this no model is offered at all. */
const MINI_MIN_RAM_GB = 2;

type GpuAdapter = {
  info?: { vendor?: string; architecture?: string };
  limits?: { maxBufferSize?: number };
};
type DeviceNavigator = Navigator & {
  gpu?: { requestAdapter(): Promise<GpuAdapter | null> };
  deviceMemory?: number;
};

export async function describeDevice(): Promise<DeviceInfo> {
  const nav = globalThis.navigator as DeviceNavigator | undefined;
  const ramGb = typeof nav?.deviceMemory === 'number' ? nav.deviceMemory : null;
  const cores = typeof nav?.hardwareConcurrency === 'number' && nav.hardwareConcurrency > 0 ? nav.hardwareConcurrency : null;
  const adapter = nav?.gpu ? await nav.gpu.requestAdapter().catch(() => null) : null;
  if (!adapter) return { ramGb, cores, webgpu: false, gpu: null, maxBufferBytes: null };
  const gpu = [adapter.info?.vendor, adapter.info?.architecture].filter(Boolean).join(' ') || null;
  return { ramGb, cores, webgpu: true, gpu, maxBufferBytes: adapter.limits?.maxBufferSize ?? null };
}

/** The model to offer on this phone. Pure, so it is easy to test and to reason about. */
export function suggestModel(d: DeviceInfo): Suggestion {
  if (!d.webgpu) return { model: 'none', reason: 'no WebGPU, so no on-phone model can run' };
  if (d.ramGb !== null && d.ramGb < MINI_MIN_RAM_GB) {
    return { model: 'none', reason: `${d.ramGb} GB RAM is under ${MINI_MIN_RAM_GB} GB` };
  }
  if (d.ramGb !== null && d.ramGb < LITE_MIN_RAM_GB) {
    return { model: 'mini', reason: `${d.ramGb} GB RAM: the smallest model fits best` };
  }
  const bigRam = d.ramGb !== null && d.ramGb >= FULL_MIN_RAM_GB;
  const bigCpu = d.cores !== null && d.cores >= FULL_MIN_CORES;
  const bigBuffer = d.maxBufferBytes === null || d.maxBufferBytes >= FULL_MIN_BUFFER_BYTES;
  if (bigRam && bigCpu && bigBuffer) {
    return { model: 'full', reason: `${d.ramGb} GB or more RAM and ${d.cores} cores` };
  }
  const why = !bigRam
    ? d.ramGb === null ? 'RAM not reported' : `${d.ramGb} GB RAM`
    : !bigCpu ? `${d.cores ?? 'unknown'} CPU cores` : 'GPU buffer too small for the 2 GB model';
  return { model: 'lite', reason: `${why}: the smaller model fits better` };
}
