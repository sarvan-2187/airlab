import type { Sample } from '@airlab/contracts';

const W = 320;
const H = 150;
const PAD = { l: 34, r: 8, t: 8, b: 28 };

type Props = {
  samples: Sample[];
  pivot: { x: number; y: number };
  labels: { summary: string; time: string; move: string };
};

/** The mass's distance from its middle point against time, in analysis pixels. Plain SVG; prints as it is. */
export function SpringChart({ samples, pivot, labels }: Props) {
  const found = samples.filter((s) => s.found);
  if (found.length < 2) return null;
  const r = found.map((s) => Math.hypot(s.x - pivot.x, s.y - pivot.y));
  const mid = r.reduce((a, b) => a + b, 0) / r.length;
  const t0 = found[0]!.t;
  const pts = found.map((s, i) => ({ t: s.t - t0, d: r[i]! - mid }));
  const tMax = Math.max(1, pts[pts.length - 1]!.t);
  const dMax = Math.max(5, Math.ceil(Math.max(...pts.map((p) => Math.abs(p.d))) / 5) * 5);
  const x = (v: number) => PAD.l + (v / tMax) * (W - PAD.l - PAD.r);
  // Down on the screen is down on the wall: a stretch below the middle plots below the axis.
  const y = (v: number) => PAD.t + ((dMax + v) / (2 * dMax)) * (H - PAD.t - PAD.b);
  const step = tMax > 20 ? 5 : 2;
  const tTicks = Array.from({ length: Math.floor(tMax / step) + 1 }, (_, i) => i * step);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)} ${y(p.d).toFixed(1)}`).join('');
  const midY = (y(dMax) + y(-dMax)) / 2;
  return (
    <figure className="swing-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={labels.summary}>
        {tTicks.map((v) => (
          <text key={v} className="lt-tick" x={x(v)} y={H - PAD.b + 13} textAnchor="middle">{v}</text>
        ))}
        {[-dMax, 0, dMax].map((v) => (
          <text key={v} className="lt-tick" x={PAD.l - 5} y={y(v) + 4} textAnchor="end">{-v}</text>
        ))}
        <line className="lt-axis" x1={x(0)} x2={x(tMax)} y1={y(0)} y2={y(0)} />
        <line className="lt-axis" x1={x(0)} x2={x(0)} y1={y(-dMax)} y2={y(dMax)} />
        <path className="sw-line" d={path} />
        <text className="lt-label" x={(x(0) + x(tMax)) / 2} y={H - 3} textAnchor="middle">{labels.time}</text>
        <text className="lt-label" x={10} y={midY} textAnchor="middle" transform={`rotate(-90 10 ${midY})`}>{labels.move}</text>
      </svg>
    </figure>
  );
}
