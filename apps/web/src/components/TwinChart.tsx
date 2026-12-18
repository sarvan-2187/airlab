import type { StringKey } from '@airlab/contracts';
import { WIDE_RELEASE_DEG } from '@airlab/physics';
import { idealAngle, type TwinSeries } from '../twin/series';

const W = 320;
const H = 150;
const PAD = { l: 30, r: 6, t: 22, b: 26 };
const GAP = 12;

type Win = { from: number; to: number; title: StringKey };

/**
 * The run against its ideal twin, in two panels: the first two swings, where
 * they start together, and the last two, where the gap has grown. Real curve
 * solid, ideal dashed, and a bracket for the gap at the last peak.
 */
export function TwinChart({ s, say }: { s: TwinSeries; say: (key: StringKey) => string }) {
  const span = 2 * s.periodS;
  const start = s.peak.t;
  const wins: Win[] = [
    { from: start, to: Math.min(s.endS, start + span), title: 'twin.first' },
    { from: Math.max(start, s.endS - span), to: s.endS, title: 'twin.last' },
  ];
  const aMax = Math.max(15, Math.ceil(Math.abs(s.peak.a) / 5) * 5);
  const pw = (W - PAD.l - PAD.r - GAP) / 2;
  const y = (v: number) => PAD.t + ((aMax - v) / (2 * aMax)) * (H - PAD.t - PAD.b);

  // The bracket: the last ideal peak in the run, and the real peak that matches it.
  const k = Math.max(1, Math.min(s.cycles, Math.floor((s.endS - start) / Math.max(s.periodS, s.idealS))));
  const idealPeakT = start + k * s.idealS;
  const realPeakT = start + k * s.periodS;
  const lagS = realPeakT - idealPeakT;

  return (
    <figure className="twin-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={say('twin.title')}>
        {[aMax, 0, -aMax].map((v) => (
          <text key={v} className="lt-tick" x={PAD.l - 5} y={y(v) + 4} textAnchor="end">{v}</text>
        ))}
        {wins.map((w, i) => {
          const x0 = PAD.l + i * (pw + GAP);
          const len = Math.max(0.001, w.to - w.from);
          const x = (t: number) => x0 + ((t - w.from) / len) * pw;
          const inWin = s.pts.filter((p) => p.t >= w.from && p.t <= w.to);
          const real = inWin.map((p, j) => `${j ? 'L' : 'M'}${x(p.t).toFixed(1)} ${y(p.a).toFixed(1)}`).join('');
          const n = 80;
          const ideal = Array.from({ length: n + 1 }, (_, j) => {
            const t = w.from + (j / n) * len;
            return `${j ? 'L' : 'M'}${x(t).toFixed(1)} ${y(idealAngle(s, t)).toFixed(1)}`;
          }).join('');
          const showBracket = i === 1 && idealPeakT >= w.from && realPeakT <= w.to && Math.abs(x(realPeakT) - x(idealPeakT)) > 2;
          const top = y(Math.abs(s.peak.a)) - 8;
          return (
            <g key={w.title}>
              <text className="twin-panel" x={x0} y={11}>{say(w.title)}</text>
              <rect className="sw-band" x={x0} width={pw} y={y(WIDE_RELEASE_DEG)} height={y(-WIDE_RELEASE_DEG) - y(WIDE_RELEASE_DEG)} />
              <line className="lt-axis" x1={x0} x2={x0 + pw} y1={y(0)} y2={y(0)} />
              <path className="twin-ideal" d={ideal} />
              <path className="twin-real" d={real} />
              <text className="lt-tick" x={x0} y={H - PAD.b + 13}>{w.from.toFixed(0)} s</text>
              <text className="lt-tick" x={x0 + pw} y={H - PAD.b + 13} textAnchor="end">{w.to.toFixed(0)} s</text>
              {showBracket && (
                <g className="twin-bracket">
                  <path d={`M${x(idealPeakT).toFixed(1)} ${top + 4}V${top}H${x(realPeakT).toFixed(1)}V${top + 4}`} />
                  <text x={(x(idealPeakT) + x(realPeakT)) / 2} y={top - 3} textAnchor="middle">
                    {Math.abs(lagS).toFixed(2)} s {say(lagS >= 0 ? 'twin.later' : 'twin.earlier')}
                  </text>
                </g>
              )}
            </g>
          );
        })}
        <text className="lt-label" x={W / 2} y={H - 2} textAnchor="middle">{say('chart.time')}</text>
      </svg>
    </figure>
  );
}
