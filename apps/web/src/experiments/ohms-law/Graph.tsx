import { ohmsLawT as T } from '@airlab/content/experiments/ohms-law';
import type { OhmsResult } from '@airlab/physics/experiments/ohms-law';
import type { Unit } from './table';
import { fixed, inUnit } from './working';

const W = 320;
const PAD = { l: 42, r: 14, t: 12, b: 34 };

/** A round scale from zero with about five divisions. */
function scale(largest: number): { ticks: number[]; max: number } {
  const most = largest > 0 ? largest * 1.04 : 1;
  const raw = most / 5;
  const ten = 10 ** Math.floor(Math.log10(raw));
  const step = ten * ([1, 2, 5, 10].find((m) => m * ten >= raw * 0.999) ?? 10);
  const n = Math.ceil(most / step - 1e-9);
  return { ticks: Array.from({ length: n + 1 }, (_, k) => Number((k * step).toPrecision(6))), max: n * step };
}

/** V up and I across, both from zero. Readings left out of the line are ringed and named. */
export function Graph({ result: r, unit, height = 232, showGap }: { result: OhmsResult; unit: Unit; height?: number; showGap?: boolean }) {
  if (r.rows.length === 0) return null;
  const is = scale(inUnit(Math.max(...r.rows.map((x) => x.i)), unit));
  const vs = scale(Math.max(...r.rows.map((x) => x.v)));
  const x = (i: number) => PAD.l + (inUnit(i, unit) / is.max) * (W - PAD.l - PAD.r);
  const y = (v: number) => height - PAD.b - (v / vs.max) * (height - PAD.t - PAD.b);
  const right = W - PAD.r;
  const floor = y(0);
  const topA = unit === 'mA' ? is.max / 1000 : is.max;

  // V = R I + c, drawn only where it lies on the graph.
  let line: { from: number; to: number } | null = null;
  const { ohms, offsetV: c } = r;
  if (ohms !== null && c !== null) line = { from: Math.max(0, -c / ohms), to: Math.min(topA, (vs.max - c) / ohms) };
  const on = (i: number) => (ohms ?? 0) * i + (c ?? 0);

  return (
    <figure className="lt-chart">
      <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={T('graph.alt', 'en', { n: r.rows.length, ohms: ohms === null ? '–' : fixed(ohms), c: c === null ? '–' : fixed(c) })}>
        {is.ticks.map((t) => {
          const px = PAD.l + (t / is.max) * (W - PAD.l - PAD.r);
          return (
            <g key={`i${t}`}>
              <line className="lt-grid" x1={px} x2={px} y1={floor} y2={PAD.t} />
              <text className="lt-tick" x={px} y={floor + 14} textAnchor="middle">
                {t}
              </text>
            </g>
          );
        })}
        {vs.ticks.map((t) => (
          <g key={`v${t}`}>
            <line className="lt-grid" x1={PAD.l} x2={right} y1={y(t)} y2={y(t)} />
            <text className="lt-tick" x={PAD.l - 6} y={y(t) + 4} textAnchor="end">
              {t}
            </text>
          </g>
        ))}
        <line className="lt-axis" x1={PAD.l} x2={right} y1={floor} y2={floor} />
        <line className="lt-axis" x1={PAD.l} x2={PAD.l} y1={floor} y2={PAD.t} />
        <text className="lt-label" x={(PAD.l + right) / 2} y={height - 4} textAnchor="middle">
          <tspan className="ohm-v">I</tspan> ({unit})
        </text>
        <text className="lt-label" x="12" y={y(vs.max / 2)} textAnchor="middle" transform={`rotate(-90 12 ${y(vs.max / 2)})`}>
          <tspan className="ohm-v">V</tspan> (V)
        </text>
        {line && line.to > line.from && <line className="lt-fit" x1={x(line.from)} y1={y(on(line.from))} x2={x(line.to)} y2={y(on(line.to))} />}
        {r.rows.map((p, k) => {
          const px = x(p.i);
          const py = y(p.v);
          const toLeft = px > W / 2;
          return (
            <g key={k}>
              <circle className="lt-point" cx={px} cy={py} r="4.5" />
              {p.odd && (
                <>
                  <circle className="ohm-odd-ring" cx={px} cy={py} r="10" />
                  <text className="lt-label" x={px + (toLeft ? -16 : 16)} y={Math.max(PAD.t + 8, py + (ohms !== null && p.v > on(p.i) ? -4 : 12))} textAnchor={toLeft ? 'end' : 'start'}>
                    {T('graph.reading', 'en', { r: k + 1 })}
                  </text>
                </>
              )}
            </g>
          );
        })}
        {showGap && line && c !== null && (
          <>
            <circle className="ohm-odd-ring" cx={x(line.from)} cy={y(on(line.from))} r="7" />
            <text className="lt-label" x={PAD.l + 14} y={PAD.t + 14}>
              {T('graph.starts', 'en', { c: fixed(c) })}
            </text>
          </>
        )}
      </svg>
    </figure>
  );
}
