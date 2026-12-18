import type { LengthGraph } from '@airlab/physics';

type Props = {
  points: { lengthM: number; t2: number }[];
  fit: LengthGraph | null;
  summary: string; // read by screen readers in place of the picture
};

const W = 320;
const H = 240;
const PAD = { l: 40, r: 12, t: 12, b: 34 };

/** L up, T² across, both axes from 0, with the fitted line and a mark at T² = 4 s². Plain SVG. */
export function LtChart({ points, fit, summary }: Props) {
  const xMax = Math.max(4.4, Math.ceil(Math.max(0, ...points.map((p) => p.t2)) * 1.1));
  const yMax = Math.max(1.2, Math.ceil(Math.max(0, ...points.map((p) => p.lengthM)) * 1.1 * 5) / 5);
  const x = (t2: number) => PAD.l + (t2 / xMax) * (W - PAD.l - PAD.r);
  const y = (l: number) => H - PAD.b - (l / yMax) * (H - PAD.t - PAD.b);
  const xTicks = Array.from({ length: Math.floor(xMax) + 1 }, (_, i) => i);
  const yTicks = Array.from({ length: Math.round(yMax / 0.2) + 1 }, (_, i) => Math.round(i * 0.2 * 10) / 10);
  const lineAt = (t2: number) => (fit ? fit.slope * t2 + fit.interceptM : 0);
  return (
    <figure className="lt-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary}>
        {xTicks.map((v) => (
          <g key={`x${v}`}>
            <line className="lt-grid" x1={x(v)} x2={x(v)} y1={y(0)} y2={y(yMax)} />
            <text className="lt-tick" x={x(v)} y={H - PAD.b + 14} textAnchor="middle">{v}</text>
          </g>
        ))}
        {yTicks.map((v) => (
          <g key={`y${v}`}>
            <line className="lt-grid" x1={x(0)} x2={x(xMax)} y1={y(v)} y2={y(v)} />
            <text className="lt-tick" x={PAD.l - 6} y={y(v) + 4} textAnchor="end">{v.toFixed(1)}</text>
          </g>
        ))}
        <line className="lt-axis" x1={x(0)} x2={x(xMax)} y1={y(0)} y2={y(0)} />
        <line className="lt-axis" x1={x(0)} x2={x(0)} y1={y(0)} y2={y(yMax)} />
        <text className="lt-label" x={(x(0) + x(xMax)) / 2} y={H - 4} textAnchor="middle">T² (s²)</text>
        <text className="lt-label" x={12} y={(y(0) + y(yMax)) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(y(0) + y(yMax)) / 2})`}>L (m)</text>
        <line className="lt-mark" x1={x(4)} x2={x(4)} y1={y(0)} y2={y(yMax)} />
        {fit && (
          <>
            <line
              className="lt-fit"
              x1={x(Math.max(0, -fit.interceptM / fit.slope))}
              y1={y(Math.max(0, lineAt(0)))}
              x2={x(Math.min(xMax, (yMax - fit.interceptM) / fit.slope))}
              y2={y(Math.min(yMax, lineAt(xMax)))}
            />
            <circle className="lt-seconds" cx={x(4)} cy={y(fit.secondsLengthM)} r={5} />
          </>
        )}
        {points.map((p) => (
          <circle key={`${p.lengthM}-${p.t2}`} className="lt-point" cx={x(p.t2)} cy={y(p.lengthM)} r={4.5} />
        ))}
      </svg>
    </figure>
  );
}
