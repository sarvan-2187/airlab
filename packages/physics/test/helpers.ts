import type { Calibration, Sample } from '@airlab/contracts';
import { agm } from '../src/correction';

export const PIVOT = { x: 160, y: 20 };
export const CAL: Calibration = { pivot: PIVOT, lengthM: 1.0 };

export type SwingOpts = {
  lengthM?: number;
  g?: number;
  releaseDeg?: number;
  seconds?: number;
  fps?: number;
  radiusPx?: number;
  /** Fraction of the radius added as a sinusoidal wobble (fakes circling). */
  wobble?: number;
};

/**
 * A pendulum series with the exact large-angle period. The shape is a cosine,
 * which is close enough for period and peak tests.
 */
export function swing(o: SwingOpts = {}): Sample[] {
  const { lengthM = 1, g = 9.81, releaseDeg = 5, seconds = 30, fps = 30, radiusPx = 190, wobble = 0 } = o;
  const th0 = (releaseDeg * Math.PI) / 180;
  const period = (2 * Math.PI * Math.sqrt(lengthM / g)) / agm(th0);
  const out: Sample[] = [];
  for (let i = 0; i <= seconds * fps; i++) {
    const t = i / fps;
    const th = th0 * Math.cos((2 * Math.PI * t) / period);
    const r = radiusPx * (1 + wobble * Math.sin((2 * Math.PI * t) / 0.7));
    out.push({ t, x: PIVOT.x + r * Math.sin(th), y: PIVOT.y + r * Math.cos(th), found: true });
  }
  return out;
}

export function periodFor(lengthM: number, releaseDeg: number, g = 9.81): number {
  return (2 * Math.PI * Math.sqrt(lengthM / g)) / agm((releaseDeg * Math.PI) / 180);
}
