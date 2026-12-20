import { useEffect, useMemo, useState } from 'react';
import { ExpCoach } from '../../components/exp/ExpCoach';
import { tubeCoach } from '@airlab/physics/expCoach';
import { labT } from '@airlab/content';
import { tubeT as T } from '@airlab/content/experiments/resonance-tube';
import type { ExpRun, Lang } from '@airlab/contracts';
import { speedAt } from '@airlab/physics/experiments/resonance-tube';
import type { TubeResult, TubeSetup } from '@airlab/physics/experiments/resonance-tube';
import { ExpScreen } from '../../components/exp/ExpScreen';
import { MistakeCard } from '../../components/exp/MistakeCard';
import { ResultHero } from '../../components/exp/ResultHero';
import { WorkingSteps } from '../../components/exp/WorkingSteps';
import { PlayWorking } from '../../components/PlayWorking';
import type { Step } from '../../components/StepStrip';
import { listExpRuns } from '../../state/expRuns';
import { Lengths } from './Lengths';
import { fromInputs, otherTones } from './runs';
import { runOf } from './tube';
import type { Readings } from './tube';
import { Waves } from './Waves';
import { cm, errText, mainPoint, mistakePoint, plain, reel, signed, whole, working } from './working';

type Props = {
  id: string;
  lang: Lang;
  setup: TubeSetup;
  readings: Readings;
  result: TubeResult;
  demo: boolean;
  onStep(step: Step): void;
  onBack(): void;
  /** Back to the tube for the second loud point only. */
  onSecond(): void;
  /** Back to the tube for all four lengths. */
  onMeasure(): void;
  onSetup(): void;
  onNew(): void;
};

/** NCERT asks for two frequencies and their mean, so each result shows the tones measured before it. */
function Tones({ id, setup, result: r, demo, onNew }: { id: string; setup: TubeSetup; result: TubeResult; demo: boolean; onNew(): void }) {
  const [others, setOthers] = useState<ExpRun<TubeResult>[]>([]);
  useEffect(() => {
    let here = true;
    listExpRuns('resonance-tube')
      .then((runs) => here && setOthers(otherTones(runs, id, demo, setup.hz)))
      .catch(() => undefined); // private mode: only this tone shows
    return () => {
      here = false;
    };
  }, [id, demo, setup.hz]);

  const clean = r.mistakes.length === 0 && r.v !== null;
  const all = [...(clean ? [r.v!] : []), ...others.map((o) => o.result.v!)];
  const gap = (x: TubeResult) => (x.l1 !== null && x.l2 !== null ? cm(x.l2 - x.l1) : '–');
  return (
    <section className="scard no-print" aria-labelledby="rt-tones">
      <h2 id="rt-tones" className="card-title">
        {T('tones.title')}
      </h2>
      <table className="rt-table">
        <thead>
          <tr>
            <th scope="col">{T('tones.tone')}</th>
            <th scope="col">{T('tones.diff')}</th>
            <th scope="col">{T('tones.v')}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">
              {plain(setup.hz)} Hz
              <small>{T('tones.this')}</small>
            </th>
            <td>{gap(r)}</td>
            <td>{r.v === null ? '–' : whole(r.v)}</td>
          </tr>
          {others.map((o) => {
            const s = fromInputs(o.inputs)!.setup;
            return (
              <tr key={o.id}>
                <th scope="row">
                  {s.hz} Hz
                  <small>{s.tempC} °C</small>
                </th>
                <td>{gap(o.result)}</td>
                <td>{whole(o.result.v!)}</td>
              </tr>
            );
          })}
          {all.length > 1 && (
            <tr>
              <th scope="row">{T('tones.mean')}</th>
              <td />
              <td>
                <b>{whole(all.reduce((a, b) => a + b, 0) / all.length)}</b>
              </td>
            </tr>
          )}
        </tbody>
      </table>
      {!demo && (
        <>
          <p className="text-muted">{T('tones.none')}</p>
          <button type="button" className="btn btn-secondary btn-block" onClick={onNew}>
            {T('tones.more')}
          </button>
        </>
      )}
    </section>
  );
}

export function Result({ id, lang, setup, readings, result: r, demo, onStep, onBack, onSecond, onMeasure, onSetup, onNew }: Props) {
  const [playing, setPlaying] = useState(false);
  const main = r.mistakes[0];
  const point = mainPoint(r, 'en');
  const film = useMemo(() => reel(r, setup, lang), [r, setup, lang]);

  // The one thing that mends the main mistake.
  function mend(): [string, () => void] {
    if (demo || !main) return [T('res.new'), onNew];
    if (main.id === 'one_resonance' || main.skipped === 'second') return [T('again'), onSecond];
    return main.id === 'v_off' ? [T('toSetup'), onSetup] : [T('res.measure'), onMeasure];
  }
  const [mendLabel, onMend] = mend();

  return (
    <ExpScreen
      lang="en"
      title={T(r.v === null ? 'res.none' : main ? 'res.check' : 'res.title')}
      topLine={T('res.top', 'en', { hz: plain(setup.hz), t: plain(setup.tempC) })}
      step="result"
      onStep={onStep}
      onBack={onBack}
      demoNote={demo ? labT('lab.demo') : undefined}
      coach={<ExpCoach id="resonance-tube" lang={lang} summary={tubeCoach(r, readings.marks.filter(Boolean).length)} point={mainPoint(r, lang)}
        onRedo={onMeasure} onCheck={(m) => (m === 'v_off' ? onSetup() : onMeasure())} onMore={(why) => (why === 'one_resonance' ? onSecond() : onMeasure())} onViva={() => onStep('viva')} />}
      dock={
        <>
          <button type="button" className="btn btn-secondary" onClick={onMend}>
            {mendLabel}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onStep('viva')}>
            {T('res.viva')}
          </button>
        </>
      }
    >
      <ResultHero
        label={T('res.hero')}
        value={r.v === null ? '–' : whole(r.v)}
        error={r.v === null || r.rough ? undefined : `± ${errText(r)}`}
        unit="m/s"
        stats={[
          [T('res.expected'), `${whole(speedAt(setup.tempC))} m/s`],
          [T('res.diff'), r.diffPercent === null ? '–' : `${signed(r.diffPercent, 1)}%`],
          [T('res.end'), r.endM === null ? '–' : `${signed(r.endM * 100, 2).replace('+', '')} cm`],
        ]}
      />
      <MistakeCard lang={lang} cleanText={T('clean')} mistake={point} adviceLocal={point ? (lang === 'en' ? undefined : mainPoint(r, lang)?.advice) : T('cleanWhy', lang)} />
      {r.rough && <p className="text-muted rt-after">{T('res.rough')}</p>}
      {r.mistakes.slice(1).map((m) => {
        const p = mistakePoint(m, 'en');
        return (
          <section key={m.id} className="scard no-print">
            <h2 className="card-title">
              <span>
                {p.title} <span className="num">· {p.figure}</span>
              </span>
            </h2>
            <p className="text">{p.advice}</p>
            {lang !== 'en' && (
              <p className="text-muted" lang={lang}>
                {mistakePoint(m, lang).advice}
              </p>
            )}
          </section>
        );
      })}
      <Waves result={r} setup={setup} />
      <WorkingSteps steps={working(r, runOf(readings), setup, 'en')} onPlay={film ? () => setPlaying(true) : undefined} />
      <section className="scard no-print">
        <h2 className="card-title">{T('lengths')}</h2>
        <Lengths marks={readings.marks} />
      </section>
      <Tones id={id} setup={setup} result={r} demo={demo} onNew={onNew} />
      {playing && film && <PlayWorking lang={lang} steps={film.steps} narration={film.narration} poses={film.poses} meaning={film.meaning} onClose={() => setPlaying(false)} />}
    </ExpScreen>
  );
}
