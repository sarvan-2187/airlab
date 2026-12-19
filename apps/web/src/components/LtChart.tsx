import type { LengthGraph } from '@airlab/physics';

type Props = {
  points: { lengthM: number; t2: number }[];
  fit: LengthGraph | null;
  summary: string; // read by screen readers in place of the picture
};

const W = 320;
const H = 240;
const PAD = { l: 40, r: 12, t: 12, b: 34 };

/** L across, T² up (as the NCERT kit manual plots it), both axes from 0, with the fitted line and a mark at T² = 4 s². Plain SVG. */
export function LtChart({ points, fit, summary }: Props) {
  const tMax = Math.max(4.4, Math.ceil(Math.max(0, ...points.map((p) => p.t2)) * 1.1));
  const lMax = Math.max(1.2, Math.ceil(Math.max(0, ...points.map((p) => p.lengthM)) * 1.1 * 5) / 5);
  const x = (l: number) => PAD.l + (l / lMax) * (W - PAD.l - PAD.r);
  const y = (t2: number) => H - PAD.b - (t2 / tMax) * (H - PAD.t - PAD.b);
  const yTicks = Array.from({ length: Math.floor(tMax) + 1 }, (_, i) => i);
  const xTicks = Array.from({ length: Math.round(lMax / 0.2) + 1 }, (_, i) => Math.round(i * 0.2 * 10) / 10);
  // The fit is L = slope × T² + intercept; on these axes T² = (L − intercept) / slope.
  const t2At = (l: number) => (fit ? (l - fit.interceptM) / fit.slope : 0);
  const l0 = fit ? Math.max(0, fit.interceptM) : 0;
  const l1 = fit ? Math.min(lMax, fit.slope * tMax + fit.interceptM) : 0;
  return (
    <figure className="lt-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary}>
        {xTicks.map((v) => (
          <g key={`x${v}`}>
            <line className="lt-grid" x1={x(v)} x2={x(v)} y1={y(0)} y2={y(tMax)} />
            <text className="lt-tick" x={x(v)} y={H - PAD.b + 14} textAnchor="middle">{v.toFixed(1)}</text>
          </g>
        ))}
        {yTicks.map((v) => (
          <g key={`y${v}`}>
            <line className="lt-grid" x1={x(0)} x2={x(lMax)} y1={y(v)} y2={y(v)} />
            <text className="lt-tick" x={PAD.l - 6} y={y(v) + 4} textAnchor="end">{v}</text>
          </g>
        ))}
        <line className="lt-axis" x1={x(0)} x2={x(lMax)} y1={y(0)} y2={y(0)} />
        <line className="lt-axis" x1={x(0)} x2={x(0)} y1={y(0)} y2={y(tMax)} />
        <text className="lt-label" x={(x(0) + x(lMax)) / 2} y={H - 4} textAnchor="middle">L (m)</text>
        <text className="lt-label" x={12} y={(y(0) + y(tMax)) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(y(0) + y(tMax)) / 2})`}>T² (s²)</text>
        <line className="lt-mark" x1={x(0)} x2={x(lMax)} y1={y(4)} y2={y(4)} />
        {fit && (
          <>
            <line className="lt-fit" x1={x(l0)} y1={y(Math.max(0, t2At(l0)))} x2={x(l1)} y2={y(Math.min(tMax, t2At(l1)))} />
            <circle className="lt-seconds" cx={x(fit.secondsLengthM)} cy={y(4)} r={5} />
          </>
        )}
        {points.map((p) => (
          <circle key={`${p.lengthM}-${p.t2}`} className="lt-point" cx={x(p.lengthM)} cy={y(p.t2)} r={4.5} />
        ))}
      </svg>
    </figure>
  );
}
