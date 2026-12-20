import { useEffect, useMemo, useState } from 'react';
import { ExpCoach } from '../../components/exp/ExpCoach';
import { ohmsCoach } from '@airlab/physics/expCoach';
import { labT } from '@airlab/content';
import { ohmsLawT as T } from '@airlab/content/experiments/ohms-law';
import type { ExpRun, Lang } from '@airlab/contracts';
import type { OhmsResult } from '@airlab/physics/experiments/ohms-law';
import { ExpScreen } from '../../components/exp/ExpScreen';
import { MistakeCard } from '../../components/exp/MistakeCard';
import { WorkingSteps } from '../../components/exp/WorkingSteps';
import { PlayWorking } from '../../components/PlayWorking';
import type { Step } from '../../components/StepStrip';
import { listExpRuns } from '../../state/expRuns';
import { Graph } from './Graph';
import { ReadingsList } from './Readings';
import { fromInputs, otherWires } from './runs';
import type { Run } from './wire';
import { mainPoint, ohmsText, points, reel, rhoText, sci, signed, size, wireName, working } from './working';

type Props = {
  id: string;
  lang: Lang;
  run: Run;
  result: OhmsResult;
  demo: boolean;
  onStep(step: Step): void;
  onBack(): void;
  /** Back to the table, at the reading to correct. */
  onFix(reading: number): void;
  onAdd(): void;
  onCheckWire(): void;
  onNew(): void;
  onNextWire(): void;
};

function titleOf(r: OhmsResult, clean: boolean): string {
  if (r.ohms === null) return T('res.none');
  const odd = r.rows.length - r.used;
  if (odd > 0) return T(odd === 1 ? 'res.one' : 'res.some');
  return T(clean ? 'res.clean' : 'res.check');
}

function Hero({ result: r }: { result: OhmsResult }) {
  const s = r.rho === null ? null : sci(r.rho, r.rhoErr ?? undefined);
  return (
    <section className="gcard no-print" aria-label={T('res.hero')}>
      <div className="hero-top">
        <p className="big">
          <span className="label">{T('res.hero')}</span>
          <span className="big-value">{rhoText(r)}</span>
          <span className="big-unit"> Ω m</span>
        </p>
        {s?.error !== undefined && <p className="text-muted">{T('res.err', 'en', { err: s.error, pow: s.power })}</p>}
      </div>
      <div className="stats3">
        <span>
          {T('res.ohms')}
          <b>{r.ohms === null ? '–' : `${ohmsText(r.ohms)} Ω`}</b>
        </span>
        <span>
          {T('res.perM')}
          <b>{r.ohmsPerM === null ? '–' : `${ohmsText(r.ohmsPerM)} Ω/m`}</b>
        </span>
        {r.diffPercent !== null ? (
          <span>
            {T('res.diff')}
            <b>{signed(r.diffPercent, 1)}%</b>
          </span>
        ) : (
          <span>
            {T('res.used')}
            <b>{T('res.of', 'en', { used: r.used, count: r.rows.length })}</b>
          </span>
        )}
      </div>
    </section>
  );
}

/** CBSE asks for two or three wires, so each result shows the ones measured before it. */
function Wires({ id, run, result, demo, onNextWire }: { id: string; run: Run; result: OhmsResult; demo: boolean; onNextWire(): void }) {
  const [others, setOthers] = useState<ExpRun<OhmsResult>[]>([]);
  useEffect(() => {
    let here = true;
    listExpRuns('ohms-law')
      .then((runs) => here && setOthers(otherWires(runs, id, demo)))
      .catch(() => undefined); // private mode: only this wire shows
    return () => {
      here = false;
    };
  }, [id, demo]);

  return (
    <section className="scard no-print" aria-labelledby="ohm-wires">
      <h2 id="ohm-wires" className="card-title">
        {T('wires.title')}
      </h2>
      <table className="ohm-wires">
        <thead>
          <tr>
            <th scope="col">{T('wires.wire')}</th>
            <th scope="col">
              <i className="ohm-v">R</i> (Ω)
            </th>
            <th scope="col">ρ (Ω m)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">
              {wireName(run.wire.material)}
              <small>{T('wires.this')}</small>
            </th>
            <td>{result.ohms === null ? '–' : ohmsText(result.ohms)}</td>
            <td>{rhoText(result)}</td>
          </tr>
          {others.map((o) => {
            const s = fromInputs(o.inputs)!.setup;
            return (
              <tr key={o.id}>
                <th scope="row">
                  {wireName(s.material)}
                  <small>{T('wires.size', 'en', { l: s.lengthCm, d: s.diameterMm })}</small>
                </th>
                <td>{ohmsText(o.result.ohms ?? 0)}</td>
                <td>{rhoText(o.result)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!demo && (
        <>
          <p className="text-muted">{T('wires.text')}</p>
          <button type="button" className="btn btn-secondary btn-block" onClick={onNextWire}>
            {T('wires.next')}
          </button>
        </>
      )}
    </section>
  );
}

export function Result({ id, lang, run, result: r, demo, onStep, onBack, onFix, onAdd, onCheckWire, onNew, onNextWire }: Props) {
  const [playing, setPlaying] = useState(false);
  const main = r.mistakes[0];
  const [point = null, ...others] = points(r, run.wire, 'en');
  const othersLocal = points(r, run.wire, lang).slice(1);
  const film = useMemo(() => (r.ohms === null ? null : reel(r, run.wire, lang)), [r, run.wire, lang]);
  const misses = r.mistakes.some((m) => m.id === 'not_through_origin');

  // The one thing that mends the main mistake. A zero error or a hot wire spoils every reading, so those start again.
  function mend(): [string, () => void] {
    if (demo || !point) return [T('res.new'), onNew];
    if (!main) return [T('res.again'), onAdd]; // no line, or a scattered one
    if (main.reading !== undefined) {
      const { reading } = main;
      return [T('res.redo', 'en', { r: reading + 1 }), () => onFix(reading)];
    }
    if (main.id === 'too_few' || main.id === 'narrow_range') return [T('res.add'), onAdd];
    if (main.id === 'rho_suspect') return [T('res.wire'), onCheckWire];
    return [T('res.new'), onNew];
  }
  const [mendLabel, onMend] = mend();

  return (
    <ExpScreen
      lang="en"
      title={titleOf(r, !point)}
      topLine={`${wireName(run.wire.material)}, ${T('wires.size', 'en', size(run.wire))}`}
      step="result"
      onStep={onStep}
      onBack={onBack}
      demoNote={demo ? labT('lab.demo') : undefined}
      coach={<ExpCoach id="ohms-law" lang={lang} summary={ohmsCoach(r)} point={main ? mainPoint(r, run.wire, lang) : null}
        onRedo={(i) => (i !== undefined ? onFix(i) : onNew())} onCheck={(m) => (m === 'rho_suspect' ? onCheckWire() : onNew())} onMore={onAdd} onViva={() => onStep('viva')} />}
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
      <Hero result={r} />
      <MistakeCard
        lang={lang}
        cleanText={T('clean')}
        mistake={point}
        adviceLocal={point ? (lang === 'en' ? undefined : mainPoint(r, run.wire, lang)?.advice) : T('cleanWhy', lang)}
      />
      {others.length > 0 && (
        <section className="scard no-print" aria-labelledby="ohm-others">
          <h2 id="ohm-others" className="card-title">
            {T('res.others')}
          </h2>
          {others.map((p, k) => (
            <div key={k} className="ohm-other">
              <h3>
                {p.title} {p.figure && <span className="num">· {p.figure}</span>}
              </h3>
              {/* Two misread readings need the same advice; say it once. */}
              {![point, ...others.slice(0, k)].some((q) => q?.advice === p.advice) && (
                <>
                  <p className="text">{p.advice}</p>
                  {lang !== 'en' && (
                    <p className="text-muted" lang={lang}>
                      {othersLocal[k]?.advice}
                    </p>
                  )}
                </>
              )}
            </div>
          ))}
        </section>
      )}
      {r.rows.length > 1 && (
        <section className="scard no-print">
          <h2 className="card-title">{T('graph')}</h2>
          <Graph result={r} unit={run.unit} showGap={misses} />
          {!point && <p className="text">{T('cleanWhy')}</p>}
          {misses && r.ohms !== null && <p className="text-muted">{T('res.offset', 'en', { ohms: ohmsText(r.ohms) })}</p>}
        </section>
      )}
      <WorkingSteps steps={working(r, run.wire, 'en')} onPlay={film ? () => setPlaying(true) : undefined} />
      <section className="scard no-print">
        <h2 className="card-title">{T('tableTitle')}</h2>
        <ReadingsList result={r} unit={run.unit} />
        {r.used < r.rows.length && <p className="text-muted">{T('res.leftOut')}</p>}
      </section>
      <Wires id={id} run={run} result={r} demo={demo} onNextWire={onNextWire} />
      {playing && film && <PlayWorking lang={lang} steps={film.steps} narration={film.narration} poses={film.poses} meaning={film.meaning} onClose={() => setPlaying(false)} />}
    </ExpScreen>
  );
}
