// Is the phone still? Reads the gyroscope through the devicemotion event:
// the largest rotation rate over the last second. No event at all means no
// sensor (most laptops), and the check is left out.

/** A phone resting on something turns slower than this, in degrees a second. */
export const STEADY_DEG_PER_S = 3;
const WINDOW_MS = 1000;

export type MotionWatch = {
  /** true still, false moving, null no sensor reading yet. */
  steady(): boolean | null;
  stop(): void;
};

export function watchMotion(): MotionWatch {
  const readings: Array<{ at: number; rate: number }> = [];
  const onMotion = (e: DeviceMotionEvent) => {
    const r = e.rotationRate;
    if (!r || r.alpha === null || r.beta === null || r.gamma === null) return;
    const now = performance.now();
    readings.push({ at: now, rate: Math.hypot(r.alpha, r.beta, r.gamma) });
    while (readings.length && now - readings[0]!.at > WINDOW_MS) readings.shift();
  };
  if (typeof window !== 'undefined') window.addEventListener('devicemotion', onMotion);
  return {
    steady() {
      const now = performance.now();
      const recent = readings.filter((x) => now - x.at <= WINDOW_MS);
      if (recent.length === 0) return null;
      return Math.max(...recent.map((x) => x.rate)) < STEADY_DEG_PER_S;
    },
    stop() {
      if (typeof window !== 'undefined') window.removeEventListener('devicemotion', onMotion);
    },
  };
}
