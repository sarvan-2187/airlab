import { tubeT as T } from '@airlab/content/experiments/resonance-tube';
import type { Heard } from './hear';

const BELOW_DB = 8;
const SPAN_DB = 24;
const W = 320;
const H = 104;
const FLOOR = 92;

type Props = { title: string; heard: Heard | null; trace: number[]; fork?: boolean; compact?: boolean };

/** Loudness at the tone's own frequency: now, the loudest so far, and the last seconds. */
export function Meter({ title, heard, trace, fork, compact }: Props) {
  const s = heard?.search;
  // A fork fades, so its bar runs from the room up; a tone's bar runs from its usual level.
  const low = fork ? (heard?.roomDb ?? 0) : (s?.away ?? 0) - BELOW_DB;
  const high = Math.max(low + (fork ? 45 : SPAN_DB), (s?.best ?? -Infinity) + 2);
  const share = (db: number) => Math.max(0.02, Math.min(1, (db - low) / (high - low)));
  const marked = !fork && s && s.best !== null && s.riseDb !== null ? share(s.best) : null;
  const at = s?.state === 'at' && !fork;
  const points = trace.map((db, i) => `${(10 + (i / Math.max(1, trace.length - 1)) * (W - 20)).toFixed(1)} ${(FLOOR - share(db) * 74).toFixed(1)}`);
  const last = trace[trace.length - 1];
  return (
    <div className="rt-meter">
      <p className="rt-meter-title" role="status">
        {title}
      </p>
      <div className={`rt-loud${at ? ' is-at' : ''}`} role="img" aria-label={T('meter.now')}>
        <span style={{ width: `${s ? share(s.now) * 100 : 0}%` }} />
        {marked !== null && (
          <>
            <u style={{ left: `${marked * 100}%` }} />
            <b style={{ left: `${Math.min(marked * 100, 78)}%` }}>{T('meter.best')}</b>
          </>
        )}
      </div>
      <p className="rt-ends" aria-hidden="true">
        <span>{T('meter.lo')}</span>
        <span>{T('meter.hi')}</span>
      </p>
      {!compact && points.length > 1 && last !== undefined && (
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={T('meter.trace')} className="rt-trace">
          <path d={`M10 ${FLOOR}H${W - 10}`} className="rt-base" />
          {marked !== null && <path d={`M10 ${FLOOR - marked * 74}H${W - 10}`} className="rt-best" />}
          <path d={`M${points.join('L')}`} className="rt-line" />
          <circle cx={W - 10} cy={FLOOR - share(last) * 74} r="5" fill="currentColor" />
        </svg>
      )}
    </div>
  );
}
