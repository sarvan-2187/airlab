import { sonometerT as T } from '@airlab/content/experiments/sonometer';
import type { SonometerResult } from '@airlab/physics/experiments/sonometer';

const W = 320;
const H = 232;
const PAD = { l: 40, r: 14, t: 12, b: 34 };

/** A round step that gives about five divisions up to `max`. */
export function niceStep(max: number): number {
  const raw = max / 5;
  const ten = 10 ** Math.floor(Math.log10(raw));
  return ten * ([1, 2, 5, 10].find((m) => m * ten >= raw * 0.999) ?? 10);
}

/** Puts the label of a marked reading clear of the line and inside the graph. `off` is n over the n the line gives. */
function labelAt(x: number, y: number, off: number) {
  if (off < 0.95) return { x: x - 10, y: y - 10, textAnchor: x > 110 ? ('end' as const) : ('start' as const) };
  const tight = x > W - 76;
  return { x: x + (tight ? 8 : 10), y: y + (tight && off < 1.05 ? -12 : 20), textAnchor: tight ? ('end' as const) : ('start' as const) };
}

/** 1/ℓ up and n across, both from zero, as the NCERT and Tamil Nadu manuals plot them. Marked readings are ringed in red. */
export function Graph({ result }: { result: SonometerResult }) {
  const { rows, slope } = result;
  if (rows.length === 0) return null;
  const top = (v: number) => {
    const step = niceStep(v);
    return { step, max: step * Math.ceil((v * 1.04) / step) };
  };
  const nx = top(Math.max(...rows.map((r) => r.nHz)));
  const ly = top(Math.max(...rows.map((r) => r.invL)));
  const x = (v: number) => PAD.l + (v / nx.max) * (W - PAD.l - PAD.r);
  const y = (v: number) => H - PAD.b - (v / ly.max) * (H - PAD.t - PAD.b);
  const ticks = ({ step, max }: { step: number; max: number }) => Array.from({ length: Math.round(max / step) + 1 }, (_, i) => Number((i * step).toFixed(4)));
  // n = k (1/ℓ), drawn until it leaves the graph.
  const endN = slope === null ? 0 : Math.min(nx.max, ly.max * slope);
  return (
    <figure className="lt-chart sono-graph">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={T('graph.alt', 'en', { n: rows.length })}>
        {ticks(nx).map((v) => (
          <g key={`x${v}`}>
            <line className="lt-grid" x1={x(v)} x2={x(v)} y1={y(0)} y2={y(ly.max)} />
            <text className="lt-tick" x={x(v)} y={H - PAD.b + 14} textAnchor="middle">
              {v}
            </text>
          </g>
        ))}
        {ticks(ly).map((v) => (
          <g key={`y${v}`}>
            <line className="lt-grid" x1={x(0)} x2={x(nx.max)} y1={y(v)} y2={y(v)} />
            <text className="lt-tick" x={PAD.l - 6} y={y(v) + 4} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        <line className="lt-axis" x1={x(0)} x2={x(nx.max)} y1={y(0)} y2={y(0)} />
        <line className="lt-axis" x1={x(0)} x2={x(0)} y1={y(0)} y2={y(ly.max)} />
        <text className="lt-label" x={(x(0) + x(nx.max)) / 2} y={H - 4} textAnchor="middle">
          <tspan className="sono-v">n</tspan> (Hz)
        </text>
        <text className="lt-label" x="12" y={y(ly.max / 2)} textAnchor="middle" transform={`rotate(-90 12 ${y(ly.max / 2)})`}>
          1/<tspan className="sono-v">ℓ</tspan> (m⁻¹)
        </text>
        {slope !== null && <line className="lt-fit" x1={x(0)} y1={y(0)} x2={x(endN)} y2={y(endN / slope)} />}
        {rows.map((r, i) =>
          r.mark ? (
            <g key={i}>
              <circle className="sono-bad-ring" cx={x(r.nHz)} cy={y(r.invL)} r="7" />
              <circle className="sono-bad-dot" cx={x(r.nHz)} cy={y(r.invL)} r="3" />
              <text className="lt-label" {...labelAt(x(r.nHz), y(r.invL), slope === null ? 1 : r.nHz / (slope * r.invL))}>
                {T('graph.reading', 'en', { r: i + 1 })}
              </text>
            </g>
          ) : (
            <circle key={i} className="lt-point" cx={x(r.nHz)} cy={y(r.invL)} r="4.5" />
          ),
        )}
      </svg>
    </figure>
  );
}
