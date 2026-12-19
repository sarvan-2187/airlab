import { useEffect, useMemo, useState } from 'react';
import { springT, t } from '@airlab/content';
import type { Lang } from '@airlab/contracts';
import { fitLengthGraph } from '@airlab/physics';
import type { LengthGraph as Fit } from '@airlab/physics';
import { Band } from '../components/Band';
import { LtChart } from '../components/LtChart';
import { Notice } from '../components/Notice';
import { SpringGraphCard, springGraphFor } from '../components/SpringGraphCard';
import { listRuns } from '../state/db';
import { LtCurveCard } from './GraphLT';
import type { SavedRun } from '../state/db';
import { countsForGraph, exampleReadings, lengthCount, toReading } from '../state/graphRuns';


type Props = { lang: Lang; initial?: Which };
type Which = 'pendulum' | 'spring';

const MIN_LENGTHS = 3;

function checkLine(fit: Fit, lang: Lang): string {
  switch (fit.lengthCheck) {
    case 'ok':
      return t('graph.checkOk', lang);
    case 'cannot_tell':
      return t('graph.checkCannot', lang);
    case 'too_short':
    case 'too_long':
      return `${t(fit.lengthCheck === 'too_short' ? 'graph.checkShort' : 'graph.checkLong', lang)} ${(Math.abs(fit.interceptM) * 100).toFixed(1)} cm.`;
  }
}

/** The L–T² graph from the student's saved runs (PRD section 6.7, N5 to N8). */
export function LengthGraph({ lang, initial = 'pendulum' }: Props) {
  const [which, setWhich] = useState<Which>(initial);
  const springGraph = useMemo(() => springGraphFor(false), []);
  const [runs, setRuns] = useState<SavedRun[] | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [example, setExample] = useState(false);

  useEffect(() => {
    let alive = true;
    listRuns()
      .then((all) => {
        if (!alive) return;
        const usable = all.filter(countsForGraph);
        const today = new Date().toDateString();
        setRuns(usable);
        setPicked(new Set(usable.filter((r) => new Date(r.savedAt).toDateString() === today).map((r) => r.id)));
      })
      .catch(() => alive && setRuns([]));
    return () => {
      alive = false;
    };
  }, []);

  const readings = useMemo(
    () => (example ? exampleReadings() : (runs ?? []).filter((r) => picked.has(r.id)).map(toReading)),
    [example, runs, picked],
  );
  const fit = useMemo(() => fitLengthGraph(readings), [readings]);
  const points = fit?.points ?? readings.map((r) => ({ lengthM: r.lengthM, t2: r.periodS ** 2 * r.agmSquared }));
  const missing = Math.max(0, MIN_LENGTHS - lengthCount(readings));
  const summary = `${t('graph.summary', lang)} ${points.map((p) => `${p.lengthM.toFixed(2)} m, ${p.t2.toFixed(2)} s²`).join('; ')}.`;

  function toggle(id: string) {
    setPicked((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <main className="screen" lang={lang}>
      <Band heightPx={240} />
      <h1 className="screen-title screen-title-top">{t('tab.graph', lang)}</h1>
      <div className="seg" role="group" aria-label={t('tab.graph', lang)}>
        {(['pendulum', 'spring'] as const).map((w) => (
          <button key={w} type="button" aria-pressed={which === w} onClick={() => setWhich(w)}>
            {t(w === 'pendulum' ? 'graph.pendulumTab' : 'graph.springTab', lang)}
          </button>
        ))}
      </div>

      {which === 'spring' ? (
        <SpringGraphCard graph={springGraph} say={springT} className="gcard" />
      ) : (
      <>

      <section className="gcard">
        {example && <Notice kind="info">{t('graph.exampleNote', lang)}</Notice>}
        <LtChart points={points} fit={fit} summary={summary} />
        {fit ? (
          <>
            <dl className="graph-figures">
              <div>
                <dt>{t('graph.gSlope', lang)}</dt>
                <dd>
                  {fit.g.toFixed(2)} ± {fit.gError.toFixed(2)} m/s²
                </dd>
              </div>
              <div>
                <dt>{t('graph.secondsLength', lang)}</dt>
                <dd>{fit.secondsLengthM.toFixed(3)} m</dd>
              </div>
            </dl>
            <p className="text">{checkLine(fit, lang)}</p>
          </>
        ) : (
          <p className="text">
            {t('graph.intro', lang)} {t('graph.needMore', lang)} {missing}.
          </p>
        )}
        <button type="button" className="btn btn-secondary btn-block graph-actions" onClick={() => setExample((v) => !v)}>
          {t(example ? 'graph.exampleHide' : 'graph.example', lang)}
        </button>
      </section>

      {points.length > 0 && <LtCurveCard points={points} fit={fit} lang={lang} className="gcard" />}

      {!example && (
        <section className="scard graph-list-card">
          <h2 className="card-title">{t('graph.runs', lang)}</h2>
          {runs && runs.length === 0 && <p className="text-muted">{t('graph.noRuns', lang)}</p>}
          <ul className="graph-list">
            {(runs ?? []).map((r) => (
              <li key={r.id}>
                <label>
                  <input type="checkbox" checked={picked.has(r.id)} onChange={() => toggle(r.id)} />
                  <span>
                    {r.run.settings.lengthM.toFixed(2)} m · {r.result.periodS.toFixed(3)} s
                  </span>
                  <small>{new Date(r.savedAt).toLocaleDateString()}</small>
                </label>
              </li>
            ))}
          </ul>
        </section>
      )}
      </>
      )}
    </main>
  );
}
