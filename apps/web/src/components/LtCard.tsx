import { useEffect, useState } from 'react';
import type { RunResult, StringKey } from '@airlab/contracts';
import { fitLengthGraph } from '@airlab/physics';
import type { LengthGraph, LengthReading } from '@airlab/physics';
import { listRuns } from '../state/db';
import { countsForGraph, exampleReadings, lengthCount, toReading } from '../state/graphRuns';
import type { RecordedRun } from '../state/run';
import { LtChart } from './LtChart';

type Say = (key: StringKey) => string;

/** The length check in one line. */
export function checkLine(fit: LengthGraph, say: Say): string {
  switch (fit.lengthCheck) {
    case 'ok':
      return say('graph.checkOk');
    case 'cannot_tell':
      return say('graph.checkCannot');
    case 'too_short':
    case 'too_long':
      return `${say(fit.lengthCheck === 'too_short' ? 'graph.checkShort' : 'graph.checkLong')} ${(Math.abs(fit.interceptM) * 100).toFixed(1)} cm.`;
  }
}

type Current = { id: string; run: RecordedRun; result: RunResult };
type Point = { lengthM: number; t2: number };
export type TodayGraph = {
  points: Point[];
  fit: LengthGraph | null;
  needed: number;
  /** A demo run: the points are the simulated example, never real runs. */
  example: boolean;
};

/** One point per length, T² corrected to a small swing, as fitLengthGraph plots them. */
function pointsOf(readings: LengthReading[]): Point[] {
  const groups = new Map<number, LengthReading[]>();
  for (const r of readings) groups.set(Math.round(r.lengthM * 1000), [...(groups.get(Math.round(r.lengthM * 1000)) ?? []), r]);
  return [...groups.values()]
    .map((g) => ({
      lengthM: g.reduce((a, r) => a + r.lengthM, 0) / g.length,
      t2: g.reduce((a, r) => a + r.periodS ** 2 * r.agmSquared, 0) / g.length,
    }))
    .sort((a, b) => a.lengthM - b.lengthM);
}

function graphOf(readings: LengthReading[], example: boolean): TodayGraph {
  const n = lengthCount(readings);
  const fit = n >= 3 ? fitLengthGraph(readings) : null;
  return { points: fit ? fit.points : pointsOf(readings), fit, needed: Math.max(0, 3 - n), example };
}

/**
 * The L–T² graph from today's real runs, this one included: the points so far,
 * and the fitted line once there are 3 lengths. A demo run gets the labelled example.
 */
export function useTodayGraph({ id, run, result }: Current): TodayGraph {
  const demo = Boolean(run.settings.demo);
  const [state, setState] = useState<TodayGraph>(() =>
    demo ? graphOf(exampleReadings(), true) : { points: [], fit: null, needed: 3, example: false },
  );
  useEffect(() => {
    if (demo) return;
    let alive = true;
    const today = new Date().toDateString();
    const mine = { id, run, result, savedAt: new Date().toISOString(), interpretation: '' };
    listRuns()
      .catch(() => [])
      .then((all) => {
        const runs = [mine, ...all.filter((r) => r.id !== id)].filter(
          (r) => countsForGraph(r) && new Date(r.savedAt).toDateString() === today,
        );
        if (alive) setState(graphOf(runs.map(toReading), false));
      });
    return () => {
      alive = false;
    };
  }, [id, run, result, demo]);
  return state;
}

export function LtCard({ graph, say, className = 'scard' }: { graph: TodayGraph; say: Say; className?: string }) {
  const { fit, points } = graph;
  const summary = `${say('graph.summary')} ${points.map((p) => `${p.lengthM.toFixed(2)} m, ${p.t2.toFixed(2)} s²`).join('; ')}.`;
  return (
    <section className={className}>
      <h2 className="card-title">{say('graph.title')}</h2>
      {graph.example && <p className="text-muted">{say('graph.exampleNote')}</p>}
      <LtChart points={points} fit={fit} summary={summary} />
      {fit ? (
        <>
          <dl className="graph-figures">
            <div>
              <dt>{say('graph.gSlope')}</dt>
              <dd>
                {fit.g.toFixed(2)} ± {fit.gError.toFixed(2)} m/s²
              </dd>
            </div>
            <div>
              <dt>{say('graph.secondsLength')}</dt>
              <dd>{fit.secondsLengthM.toFixed(3)} m</dd>
            </div>
          </dl>
          {!graph.example && <p className="text">{checkLine(fit, say)}</p>}
        </>
      ) : (
        <>
          <p className="text">
            {say('graph.needMore')} <b className="num">{graph.needed}</b>
          </p>
          <p className="text-muted">{say('graph.intro')}</p>
        </>
      )}
    </section>
  );
}
