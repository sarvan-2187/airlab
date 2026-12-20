import { pendulumManualT } from '@airlab/content/experiments/pendulum';
import type { Lang } from '@airlab/contracts';
import type { LengthGraph } from '@airlab/physics';

type Point = { lengthM: number; t2: number };

const W = 320;
const H = 240;
const PAD = { l: 40, r: 12, t: 12, b: 34 };
const CURVE_STEPS = 48;

/**
 * The manual's L–T graph (NCERT kit manual E6, Fig. E 6.2), drawn from the same
 * points as the L–T² graph: L across, T up, as the manual plots it. The curve is
 * the same fitted line, L = slope × T² + intercept, so T = √((L − intercept) / slope):
 * a parabola on its side and no new physics. A mark at T = 2 s shows the second's pendulum.
 */
export function LtCurveChart({ points, fit, summary }: { points: Point[]; fit: LengthGraph | null; summary: string }) {
  const ts = points.map((p) => Math.sqrt(p.t2));
  const tMax = Math.max(2.2, Math.ceil(Math.max(0, ...ts) * 1.1 * 2) / 2);
  const lMax = Math.max(1.2, Math.ceil(Math.max(0, ...points.map((p) => p.lengthM)) * 1.1 * 5) / 5);
  const x = (l: number) => PAD.l + (l / lMax) * (W - PAD.l - PAD.r);
  const y = (tS: number) => H - PAD.b - (tS / tMax) * (H - PAD.t - PAD.b);
  const yTicks = Array.from({ length: Math.round(tMax / 0.5) + 1 }, (_, i) => i * 0.5);
  const xTicks = Array.from({ length: Math.round(lMax / 0.2) + 1 }, (_, i) => Math.round(i * 0.2 * 10) / 10);

  let curve = '';
  if (fit) {
    const parts: string[] = [];
    for (let i = 0; i <= CURVE_STEPS; i++) {
      const tS = (i / CURVE_STEPS) * tMax;
      const l = fit.slope * tS * tS + fit.interceptM;
      if (l < 0 || l > lMax) continue;
      parts.push(`${parts.length ? 'L' : 'M'}${x(l).toFixed(1)},${y(tS).toFixed(1)}`);
    }
    curve = parts.join(' ');
  }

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
            {Number.isInteger(v) && (
              <text className="lt-tick" x={PAD.l - 6} y={y(v) + 4} textAnchor="end">{v}</text>
            )}
          </g>
        ))}
        <line className="lt-axis" x1={x(0)} x2={x(lMax)} y1={y(0)} y2={y(0)} />
        <line className="lt-axis" x1={x(0)} x2={x(0)} y1={y(0)} y2={y(tMax)} />
        <text className="lt-label" x={(x(0) + x(lMax)) / 2} y={H - 4} textAnchor="middle">L (m)</text>
        <text className="lt-label" x={12} y={(y(0) + y(tMax)) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(y(0) + y(tMax)) / 2})`}>T (s)</text>
        <line className="lt-mark" x1={x(0)} x2={x(lMax)} y1={y(2)} y2={y(2)} />
        {fit && curve && (
          <>
            <path className="lt-fit" d={curve} fill="none" />
            {fit.secondsLengthM > 0 && fit.secondsLengthM <= lMax && (
              <circle className="lt-seconds" cx={x(fit.secondsLengthM)} cy={y(2)} r={5} />
            )}
          </>
        )}
        {points.map((p, i) => (
          <circle key={`${p.lengthM}-${p.t2}`} className="lt-point" cx={x(p.lengthM)} cy={y(ts[i] ?? 0)} r={4.5} />
        ))}
      </svg>
    </figure>
  );
}

/** Screen-reader text for the L–T graph: the copy line, then each point as L and T. */
export function ltCurveSummary(points: Point[], lang: Lang): string {
  const list = points.map((p) => `${p.lengthM.toFixed(2)} m, ${Math.sqrt(p.t2).toFixed(2)} s`).join('; ');
  return `${pendulumManualT('pm.ltSummary', lang)} ${list}`;
}

/** The L–T graph as a card with its title and the manual's note, for the record and the Graph tab. */
export function LtCurveCard({
  points,
  fit,
  lang,
  className = 'scard',
}: {
  points: Point[];
  fit: LengthGraph | null;
  lang: Lang;
  className?: string;
}) {
  return (
    <section className={className}>
      <h2 className="card-title">{pendulumManualT('pm.ltTitle', lang)}</h2>
      <LtCurveChart points={points} fit={fit} summary={ltCurveSummary(points, lang)} />
      <p className="text-muted">{pendulumManualT('pm.ltNote', lang)}</p>
    </section>
  );
}
