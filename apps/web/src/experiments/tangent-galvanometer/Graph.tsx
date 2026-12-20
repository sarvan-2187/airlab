import { tangentGalvanometerT as T } from '@airlab/content/experiments/tangent-galvanometer';
import type { TgResult } from '@airlab/physics/experiments/tangent-galvanometer';
import { amps } from './working';

const W = 320;
const H = 220;
const PAD = { l: 46, r: 14, t: 12, b: 34 };

/** A round scale from zero with about five divisions. */
function scale(largest: number) {
  const most = largest > 0 ? largest * 1.05 : 1;
  const raw = most / 5;
  const ten = 10 ** Math.floor(Math.log10(raw));
  const step = ten * ([1, 2, 5, 10].find((m) => m * ten >= raw * 0.999) ?? 10);
  const n = Math.ceil(most / step - 1e-9);
  return { max: n * step, ticks: Array.from({ length: n + 1 }, (_, k) => Number((k * step).toPrecision(6))) };
}

/** I up and tan θ across. The line from zero has the slope K. */
export function Graph({ result: r }: { result: TgResult }) {
  const rows = r.rows.filter((x) => x.k !== null);
  if (rows.length === 0 || r.k === null) return null;
  const xs = scale(Math.max(...rows.map((p) => p.tan)));
  const ys = scale(Math.max(...rows.map((p) => p.i)));
  const x = (v: number) => PAD.l + (v / xs.max) * (W - PAD.l - PAD.r);
  const y = (v: number) => H - PAD.b - (v / ys.max) * (H - PAD.t - PAD.b);
  const end = Math.min(xs.max, ys.max / r.k);
  return (
    <figure className="lt-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={T('graph.alt', 'en', { n: rows.length, k: amps(r.k) })}>
        {xs.ticks.map((t) => (
          <g key={`x${t}`}>
            <line className="lt-grid" x1={x(t)} x2={x(t)} y1={y(0)} y2={PAD.t} />
            <text className="lt-tick" x={x(t)} y={y(0) + 14} textAnchor="middle">
              {t}
            </text>
          </g>
        ))}
        {ys.ticks.map((t) => (
          <g key={`y${t}`}>
            <line className="lt-grid" x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} />
            <text className="lt-tick" x={PAD.l - 6} y={y(t) + 4} textAnchor="end">
              {t}
            </text>
          </g>
        ))}
        <line className="lt-axis" x1={PAD.l} x2={W - PAD.r} y1={y(0)} y2={y(0)} />
        <line className="lt-axis" x1={PAD.l} x2={PAD.l} y1={y(0)} y2={PAD.t} />
        <text className="lt-label" x={(PAD.l + W - PAD.r) / 2} y={H - 4} textAnchor="middle">
          tan θ
        </text>
        <text className="lt-label" x="12" y={y(ys.max / 2)} textAnchor="middle" transform={`rotate(-90 12 ${y(ys.max / 2)})`}>
          I (A)
        </text>
        <line className="lt-fit" x1={x(0)} y1={y(0)} x2={x(end)} y2={y(end * r.k)} />
        {rows.map((p, k) => (
          <circle key={k} className="lt-point" cx={x(p.tan)} cy={y(p.i)} r="4.5" />
        ))}
      </svg>
    </figure>
  );
}
