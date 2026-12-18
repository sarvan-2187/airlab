// The ideal pendulum the run is compared with (the "digital twin"): the same
// length, no friction, swinging at the small-angle period for the local g.
// Pure functions, SI units; degrees only where the name says so.
import { agm } from './correction';

/** Local reference g for Chennai, m/s² (CONTEXT.md section 7). */
export const LOCAL_G = 9.78;

/** Small-angle period of an ideal pendulum: 2π√(L / g). */
export function idealPeriodS(lengthM: number, g: number = LOCAL_G): number {
  return 2 * Math.PI * Math.sqrt(lengthM / g);
}

/** True period of an ideal pendulum released at theta0Deg: the small-angle period ÷ AGM. */
export function periodAtAngleS(lengthM: number, theta0Deg: number, g: number = LOCAL_G): number {
  return idealPeriodS(lengthM, g) / agm((theta0Deg * Math.PI) / 180);
}

/** What 4π²L/T² gives for an ideal pendulum released at theta0Deg: g × AGM². */
export function smallAngleG(theta0Deg: number, g: number = LOCAL_G): number {
  return g * agm((theta0Deg * Math.PI) / 180) ** 2;
}

/** How far that g comes out low, as a percentage: (1 − AGM²) × 100. */
export function smallAngleBiasPercent(theta0Deg: number): number {
  return (1 - agm((theta0Deg * Math.PI) / 180) ** 2) * 100;
}

/**
 * Seconds the real bob is behind the ideal one after `elapsedS` seconds of
 * swinging: each real period is periodS − idealS longer. Negative: ahead.
 */
export function lagBehindIdealS(elapsedS: number, periodS: number, idealS: number): number {
  return (elapsedS / periodS) * (periodS - idealS);
}
