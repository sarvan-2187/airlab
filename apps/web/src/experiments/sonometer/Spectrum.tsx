import { sonometerT as T } from '@airlab/content/experiments/sonometer';
import { SPECTRUM_MAX_HZ } from './listen';

const W = 334;

/** The sound by frequency, 0 to 1000 Hz, with the note the app picked in orange. */
export function Spectrum({ data, hz, height = 124 }: { data: number[] | null; hz: number | null; height?: number }) {
  const base = height - 24;
  const x = (f: number) => (f / SPECTRUM_MAX_HZ) * W;
  const line = data ? data.map((v, i) => `L${((i / (data.length - 1)) * W).toFixed(1)} ${(base - v * (base - 20)).toFixed(1)}`).join('') : `L${W} ${base}`;
  const shown = hz !== null && hz <= SPECTRUM_MAX_HZ;
  const right = shown && x(hz) > W - 90;
  return (
    <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={hz === null ? T('spectrum.quiet') : T('spectrum.note', 'en', { hz: Math.round(hz) })}>
      <path d={`M0 ${base}${line}L${W} ${base}Z`} fill="var(--live-muted)" fillOpacity=".28" stroke="var(--live-muted)" strokeWidth="1.4" />
      {shown && (
        <>
          <line x1={x(hz)} x2={x(hz)} y1="14" y2={base} stroke="#ff7a1a" strokeWidth="2.5" />
          <circle cx={x(hz)} cy="14" r="5" fill="#ff7a1a" />
          <text x={x(hz) + (right ? -11 : 11)} y="18" fontSize="13" fontWeight="600" fill="var(--live-ink)" textAnchor={right ? 'end' : 'start'}>
            {T('spectrum.mark')}
          </text>
        </>
      )}
      <line x1="0" x2={W} y1={base} y2={base} stroke="var(--live-muted)" />
      {[0, 200, 400, 600, 800, 1000].map((f) => (
        <text key={f} x={x(f)} y={height - 7} fontSize="12" fill="var(--live-muted)" textAnchor={f === 0 ? 'start' : f === SPECTRUM_MAX_HZ ? 'end' : 'middle'}>
          {f === SPECTRUM_MAX_HZ ? `${f} Hz` : f}
        </text>
      ))}
    </svg>
  );
}
