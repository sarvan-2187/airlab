import { useState } from 'react';
import { screwGaugeT as t } from '@airlab/content/experiments/screw-gauge';
import { toggleOn } from '../../state/toggles';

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

/** Use the clamped spindle position in divisions from the simulator. No timers or queued
 * ticks. A stop has priority over the last tick, with a short jitter guard. */
export function gaugePulses(send: Send = vibrate) {
  let nextTick = 0, nextStop = 0;
  return (from: number, to: number, contact: number, maximum: number, divisions: number, now = performance.now()) => {
    if (from === to) return;
    const stop = to === contact;
    if (now < (stop ? nextStop : nextTick)) return;
    // tune: leave a quiet interval between short pulses during a fast drag.
    nextTick = now + (stop ? 140 : 80);
    if (stop) nextStop = now + 140;
    const boundary = to > from ? Math.floor : Math.ceil;
    const landmark = to === maximum || boundary(from / divisions) !== boundary(to / divisions);
    try {
      send(stop ? [14, 36, 22] : landmark ? 16 : 8);
    } catch {
      // Vibration is optional. The contact indicator still works.
    }
  };
}

export function useGaugeFeedback() {
  const supported = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  const [enabled, setEnabled] = useState(() => supported && enabledInitially());
  const [notify] = useState(() => gaugePulses());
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
  const control = supported && (
    <label className="set-row set-toggle">
      <span>{t('vibration')}<small>{t('vibrationHint')}</small></span>
      <input type="checkbox" role="switch" className="switch" aria-label={t('vibration')}
        checked={enabled} onChange={e => change(e.currentTarget.checked)} />
    </label>
  );
  return { control, motion: enabled ? notify : undefined };
}
