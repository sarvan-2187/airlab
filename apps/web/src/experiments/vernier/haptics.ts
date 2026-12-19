import { useState } from 'react';
import { toggleOn } from '../../state/toggles';
import { maxGapMm } from '@airlab/physics/experiments/vernier';

// The two instrument screens share a preference, independent of the swing setting.
const preference = 'airlab.instrumentHaptics';
type Send = (pattern: number | number[]) => void;

function enabledInitially() {
  try {
    const saved = localStorage.getItem(preference);
    if (saved !== null) return saved === '1';
  } catch {
    // Storage may be blocked. The switch still works for this screen.
  }
  return toggleOn('tickBuzz') && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

const vibrate: Send = pattern => navigator.vibrate?.(pattern);

/** Use the clamped jaw position from the simulator. No timers or queued
 * ticks. A stop has priority over the last tick, with a short jitter guard. */
export function jawPulses(send: Send = vibrate) {
  let nextTick = 0, nextStop = 0;
  return (fromMm: number, toMm: number, contactMm: number, now = performance.now()) => {
    if (fromMm === toMm) return;
    const stop = toMm === contactMm;
    if (now < (stop ? nextStop : nextTick)) return;
    // tune: leave a quiet interval between short pulses during a fast drag.
    nextTick = now + (stop ? 140 : 80);
    if (stop) nextStop = now + 140;
    const boundary = toMm > fromMm ? Math.floor : Math.ceil;
    const landmark = toMm === maxGapMm || boundary(fromMm) !== boundary(toMm);
    try {
      send(stop ? 28 : landmark ? 16 : 8);
    } catch {
      // Vibration is optional. The contact indicator still works.
    }
  };
}

export function useJawFeedback() {
  const supported = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  const [enabled, setEnabled] = useState(() => supported && enabledInitially());
  const [notify] = useState(() => jawPulses());
  function change(on: boolean) {
    setEnabled(on);
    try {
      localStorage.setItem(preference, on ? '1' : '0');
    } catch {
      // Keep the in-memory value.
    }
    try {
      vibrate(on ? 12 : 0);
    } catch {
      // A browser may expose the API but block the request.
    }
  }
  return { supported, enabled, change, motion: enabled ? notify : undefined };
}
