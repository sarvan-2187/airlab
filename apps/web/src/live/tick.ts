// A short tick and buzz for each full swing AirLab counts, so the student can
// hear that the phone is watching without looking at it. Web Audio and the
// Vibration API: both optional, and silence is the fallback.

import { toggleOn } from '../state/toggles';

let ctx: AudioContext | null = null;

/** Opens the audio on the Start press: browsers only allow sound after a tap. */
export function primeTick(): void {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    ctx ??= new Ctx();
    void ctx.resume();
  } catch {
    ctx = null;
  }
}

export function tick(): void {
  try {
    if (toggleOn('tickBuzz')) navigator.vibrate?.(25);
  } catch {
    // no vibration on this device
  }
  if (!ctx || ctx.state !== 'running' || !toggleOn('tickSound')) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = 1320;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.25, t + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.09);
}
