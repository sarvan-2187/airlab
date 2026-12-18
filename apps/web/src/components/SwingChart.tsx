import type { StringKey } from '@airlab/contracts';
import { WIDE_RELEASE_DEG } from '@airlab/physics';
import type { RecordedRun } from '../state/run';

const W = 320;
const H = 150;
const PAD = { l: 34, r: 8, t: 8, b: 28 };
const DEG = 180 / Math.PI;

/** The angle from vertical against time for one run, with the ±10° band. Plain SVG; prints as it is. */
export function SwingChart({ run, say }: { run: RecordedRun; say: (key: StringKey) => string }) {
  const { pivot } = run.calibration;
  const found = run.samples.filter((s) => s.found);
  if (found.length < 2) return null;
  const t0 = found[0]!.t;
  const pts = found.map((s) => ({ t: s.t - t0, a: Math.atan2(s.x - pivot.x, s.y - pivot.y) * DEG }));
  const tMax = Math.max(1, pts[pts.length - 1]!.t);
  const aMax = Math.max(15, Math.ceil(Math.max(...pts.map((p) => Math.abs(p.a))) / 5) * 5);
  const x = (v: number) => PAD.l + (v / tMax) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + ((aMax - v) / (2 * aMax)) * (H - PAD.t - PAD.b);
  const step = tMax > 20 ? 5 : 2;
  const tTicks = Array.from({ length: Math.floor(tMax / step) + 1 }, (_, i) => i * step);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)} ${y(p.a).toFixed(1)}`).join('');
  return (
    <figure className="swing-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={say('chart.swingSummary')}>
        <rect className="sw-band" x={x(0)} width={x(tMax) - x(0)} y={y(WIDE_RELEASE_DEG)} height={y(-WIDE_RELEASE_DEG) - y(WIDE_RELEASE_DEG)} />
        {tTicks.map((v) => (
          <text key={v} className="lt-tick" x={x(v)} y={H - PAD.b + 13} textAnchor="middle">{v}</text>
        ))}
        {[aMax, 0, -aMax].map((v) => (
          <text key={v} className="lt-tick" x={PAD.l - 5} y={y(v) + 4} textAnchor="end">{v}</text>
        ))}
        <line className="lt-axis" x1={x(0)} x2={x(tMax)} y1={y(0)} y2={y(0)} />
        <line className="lt-axis" x1={x(0)} x2={x(0)} y1={y(aMax)} y2={y(-aMax)} />
        <path className="sw-line" d={path} />
        <text className="lt-label" x={(x(0) + x(tMax)) / 2} y={H - 3} textAnchor="middle">{say('chart.time')}</text>
        <text className="lt-label" x={10} y={(y(aMax) + y(-aMax)) / 2} textAnchor="middle" transform={`rotate(-90 10 ${(y(aMax) + y(-aMax)) / 2})`}>{say('chart.angle')}</text>
      </svg>
    </figure>
  );
}
