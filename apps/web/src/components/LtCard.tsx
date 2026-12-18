import { useEffect, useState } from 'react';
import type { RunResult, StringKey } from '@airlab/contracts';
import { fitLengthGraph } from '@airlab/physics';
import type { LengthGraph } from '@airlab/physics';
import { listRuns } from '../state/db';
import { countsForGraph, lengthCount, toReading } from '../state/graphRuns';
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
export type TodayGraph = { fit: LengthGraph | null; needed: number };

/**
 * The L–T² graph from today's real runs, this one included. No fit until
 * there are 3 lengths; `needed` says how many more.
 */
export function useTodayGraph({ id, run, result }: Current): TodayGraph {
  const [state, setState] = useState<TodayGraph>({ fit: null, needed: 3 });
  useEffect(() => {
    let alive = true;
    const today = new Date().toDateString();
    const mine = { id, run, result, savedAt: new Date().toISOString(), interpretation: '' };
    listRuns()
      .catch(() => [])
      .then((all) => {
        const runs = [mine, ...all.filter((r) => r.id !== id)].filter(
          (r) => countsForGraph(r) && new Date(r.savedAt).toDateString() === today,
        );
        const readings = runs.map(toReading);
        const n = lengthCount(readings);
        if (alive) setState({ fit: n >= 3 ? fitLengthGraph(readings) : null, needed: Math.max(0, 3 - n) });
      });
    return () => {
      alive = false;
    };
  }, [id, run, result]);
  return state;
}

export function LtCard({ fit, say, className = 'scard' }: { fit: LengthGraph; say: Say; className?: string }) {
  const summary = `${say('graph.summary')} ${fit.points.map((p) => `${p.lengthM.toFixed(2)} m, ${p.t2.toFixed(2)} s²`).join('; ')}.`;
  return (
    <section className={className}>
      <h2 className="card-title">{say('graph.title')}</h2>
      <LtChart points={fit.points} fit={fit} summary={summary} />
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
      <p className="text">{checkLine(fit, say)}</p>
    </section>
  );
}
