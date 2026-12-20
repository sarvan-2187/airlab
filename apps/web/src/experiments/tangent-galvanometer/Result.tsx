import { useMemo, useState } from 'react';
import { ExpCoach } from '../../components/exp/ExpCoach';
import { tangentCoach } from '@airlab/physics/expCoach';
import { labT } from '@airlab/content';
import { tangentGalvanometerT as T } from '@airlab/content/experiments/tangent-galvanometer';
import type { Lang } from '@airlab/contracts';
import type { TgCoil, TgPlace, TgResult } from '@airlab/physics/experiments/tangent-galvanometer';
import { ExpScreen } from '../../components/exp/ExpScreen';
import { MistakeCard } from '../../components/exp/MistakeCard';
import { ResultHero } from '../../components/exp/ResultHero';
import { WorkingSteps } from '../../components/exp/WorkingSteps';
import { PlayWorking } from '../../components/PlayWorking';
import type { Step } from '../../components/StepStrip';
import { Graph } from './Graph';
import { Table } from './Parts';
import { amps, difference, micro, plusMinus, points, reel, working } from './working';

type Props = { lang: Lang; result: TgResult; coil: TgCoil; place: TgPlace | ''; demo: boolean; onStep(step: Step): void; onBack(): void; onNew(): void };

export function Result({ lang, result: r, coil, place, demo, onStep, onBack, onNew }: Props) {
  const [playing, setPlaying] = useState(false);
  const [main = null, ...others] = points(r, 'en');
  const local = points(r, lang);
  const film = useMemo(() => reel(r, coil, lang), [r, coil, lang]);
  const diff = difference(r);
  return (
    <ExpScreen
      lang="en"
      title={T(r.bhT === null ? 'res.none' : main ? 'res.check' : 'res.clean')}
      step="result"
      onStep={onStep}
      onBack={onBack}
      demoNote={demo ? labT('lab.demo') : undefined}
      coach={<ExpCoach id="tangent-galvanometer" lang={lang} summary={tangentCoach(r)} point={r.mistakes[0] ? local[0] : null}
        onRedo={onNew} onMore={onNew} onViva={() => onStep('viva')} />}
      dock={
        <>
          <button type="button" className="btn btn-secondary" onClick={onNew}>
            {T('res.new')}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onStep('viva')}>
            {T('res.viva')}
          </button>
        </>
      }
    >
      <ResultHero
        label={T('res.hero')}
        value={r.bhT === null ? '–' : micro(r.bhT)}
        unit="μT"
        error={plusMinus(r.bhErrT === null ? null : r.bhErrT * 1e6, 1) || undefined}
        stats={[
          [T('res.k'), r.k === null ? '–' : `${amps(r.k)} A`],
          diff === null ? [T('res.currents'), String(r.rows.length)] : [T('res.diff'), diff],
        ]}
      />
      <p className="text-muted tg-expected no-print">{place && r.expectedT !== null ? T('res.expected', 'en', { place: T(`place.${place}`), bh: micro(r.expectedT) }) : T('res.range')}</p>
      <MistakeCard lang={lang} cleanText={T('clean')} mistake={main} adviceLocal={main ? (lang === 'en' ? undefined : local[0]!.advice) : T('cleanWhy', lang)} />
      {others.length > 0 && (
        <section className="scard no-print" aria-labelledby="tg-others">
          <h2 id="tg-others" className="card-title">
            {T('res.others')}
          </h2>
          {others.map((p, k) => (
            <div key={k} className="tg-other">
              <h3>
                {p.title} <span className="num">· {p.figure}</span>
              </h3>
              <p className="text">{p.advice}</p>
              {lang !== 'en' && (
                <p className="text-muted" lang={lang}>
                  {local[k + 1]!.advice}
                </p>
              )}
            </div>
          ))}
        </section>
      )}
      <section className="scard no-print">
        <h2 className="card-title">{T('tableTitle')}</h2>
        <Table result={r} />
        {r.rows.length > 1 && (
          <>
            <Graph result={r} />
            <p className="text-muted">{T('res.graphNote')}</p>
          </>
        )}
      </section>
      <WorkingSteps steps={working(r, coil, place, 'en')} onPlay={film ? () => setPlaying(true) : undefined} />
      {playing && film && <PlayWorking lang={lang} steps={film.steps} narration={film.narration} poses={film.poses} meaning={film.meaning} onClose={() => setPlaying(false)} />}
    </ExpScreen>
  );
}
