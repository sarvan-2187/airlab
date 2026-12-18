import { useState } from 'react';
import type { SpringKey } from '@airlab/content';
import { fitSpringGraph, springMassCount, SPRING_GRAPH_MIN_MASSES } from '@airlab/physics';
import type { SpringGraph, SpringReading } from '@airlab/physics';
import { clearSpringRuns, exampleSpringReadings, todaySpringReadings } from '../state/springRuns';

const W = 320;
const H = 220;
const PAD = { l: 40, r: 12, t: 12, b: 34 };

type Say = (key: SpringKey) => string;
export type SpringGraphState = { points: { massKg: number; t2: number }[]; fit: SpringGraph | null; needed: number; example: boolean };

function pointsOf(readings: SpringReading[]) {
  const groups = new Map<number, SpringReading[]>();
  for (const r of readings) groups.set(Math.round(r.massKg * 1000), [...(groups.get(Math.round(r.massKg * 1000)) ?? []), r]);
  return [...groups.values()]
    .map((g) => ({ massKg: g.reduce((a, r) => a + r.massKg, 0) / g.length, t2: g.reduce((a, r) => a + r.periodS ** 2, 0) / g.length }))
    .sort((a, b) => a.massKg - b.massKg);
}

/** Today's spring points so far, the fit from 3 masses; the labelled example for a demo run. */
export function springGraphFor(demo: boolean): SpringGraphState {
  const readings = demo ? exampleSpringReadings() : todaySpringReadings();
  const fit = fitSpringGraph(readings);
  return {
    points: fit ? fit.points : pointsOf(readings),
    fit,
    needed: Math.max(0, SPRING_GRAPH_MIN_MASSES - springMassCount(readings)),
    example: demo,
  };
}

/** T² up, m across, both from 0, so the intercept shows. Plain SVG. */
function Chart({ points, fit, say }: { points: SpringGraphState['points']; fit: SpringGraph | null; say: Say }) {
  const xMaxG = Math.max(300, Math.ceil((Math.max(0, ...points.map((p) => p.massKg)) * 1000 * 1.15) / 50) * 50);
  const yMax = Math.max(0.6, Math.ceil(Math.max(0, ...points.map((p) => p.t2)) * 1.15 * 10) / 10);
  const x = (g: number) => PAD.l + (g / xMaxG) * (W - PAD.l - PAD.r);
  const y = (v: number) => H - PAD.b - (v / yMax) * (H - PAD.t - PAD.b);
  const xStep = xMaxG > 600 ? 200 : 100;
  const xTicks = Array.from({ length: Math.floor(xMaxG / xStep) + 1 }, (_, i) => i * xStep);
  const yStep = yMax > 1.2 ? 0.4 : 0.2;
  const yTicks = Array.from({ length: Math.floor(yMax / yStep + 1e-9) + 1 }, (_, i) => Math.round(i * yStep * 10) / 10);
  const summary = `${say('spring.graphSummary')} ${points.map((p) => `${(p.massKg * 1000).toFixed(0)} g, ${p.t2.toFixed(3)} s²`).join('; ')}.`;
  const lineAt = (g: number) => (fit ? fit.slope * (g / 1000) + fit.interceptS2 : 0);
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
            <line className="lt-grid" x1={x(0)} x2={x(xMaxG)} y1={y(v)} y2={y(v)} />
            <text className="lt-tick" x={PAD.l - 6} y={y(v) + 4} textAnchor="end">{v.toFixed(1)}</text>
          </g>
        ))}
        <line className="lt-axis" x1={x(0)} x2={x(xMaxG)} y1={y(0)} y2={y(0)} />
        <line className="lt-axis" x1={x(0)} x2={x(0)} y1={y(0)} y2={y(yMax)} />
        {fit && (() => {
          // Stop the line where it leaves the top of the chart, so its slope stays true.
          const endG = Math.min(xMaxG, ((yMax - fit.interceptS2) / fit.slope) * 1000);
          return <line className="lt-fit" x1={x(0)} y1={y(lineAt(0))} x2={x(endG)} y2={y(lineAt(endG))} />;
        })()}
        {points.map((p) => (
          <circle key={p.massKg} className="lt-point" cx={x(p.massKg * 1000)} cy={y(p.t2)} r={4.5} />
        ))}
        <text className="lt-label" x={(x(0) + x(xMaxG)) / 2} y={H - 4} textAnchor="middle">{say('spring.graphMass')}</text>
        <text className="lt-label" x={12} y={(y(0) + y(yMax)) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(y(0) + y(yMax)) / 2})`}>
          {say('spring.graphT2')}
        </text>
      </svg>
    </figure>
  );
}

/** The T² against m card. print: only the figures that belong on the record, no buttons. */
export function SpringGraphCard({ graph, say, print, className = 'scard' }: { graph: SpringGraphState; say: Say; print?: boolean; className?: string }) {
  const [cleared, setCleared] = useState(false);
  const g = cleared ? { ...graph, points: [], fit: null, needed: SPRING_GRAPH_MIN_MASSES } : graph;
  const { fit } = g;
  return (
    <section className={className}>
      <h2 className="card-title">{say('spring.graphTitle')}</h2>
      {g.example && !print && <p className="text-muted">{say('spring.graphExample')}</p>}
      <Chart points={g.points} fit={fit} say={say} />
      {fit ? (
        <>
          <dl className="graph-figures">
            <div>
              <dt>{say('spring.graphK')}</dt>
              <dd>
                {fit.k.toFixed(1)} ± {fit.kError.toFixed(1)} N/m
              </dd>
            </div>
            <div>
              <dt>{say('spring.graphMs')}</dt>
              <dd>
                {(fit.springMassKg * 1000).toFixed(0)} ± {(fit.springMassErrorKg * 1000).toFixed(0)} g
              </dd>
            </div>
          </dl>
          {!print && <p className="text-muted">{say('spring.graphNote')}</p>}
        </>
      ) : (
        <>
          <p className="text">
            {say('spring.graphNeed')} <b className="num">{g.needed}</b>
          </p>
          <p className="text-muted">{say('spring.graphIntro')}</p>
        </>
      )}
      {!print && !g.example && g.points.length > 0 && (
        <button
          type="button"
          className="link-btn"
          onClick={() => {
            clearSpringRuns();
            setCleared(true);
          }}
        >
          {say('spring.graphNew')}
        </button>
      )}
    </section>
  );
}
