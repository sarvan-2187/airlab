import { useEffect, useRef, useState } from 'react';
import { springExplanation, springNarration, springRecordT, springT, t } from '@airlab/content';
import type { SpringKey } from '@airlab/content';
import type { Lang } from '@airlab/contracts';
import { speak } from '@airlab/ai';
import type { SpringMistake, SpringResult as Result } from '@airlab/physics';
import { Band } from '../components/Band';
import { StepStrip } from '../components/StepStrip';
import type { Step } from '../components/StepStrip';
import { Icon } from '../components/Icon';
import { Notice } from '../components/Notice';
import { PlayWorking } from '../components/PlayWorking';
import { revealFold } from '../components/revealFold';
import { SpringChart } from '../components/SpringChart';
import { SpringGraphCard, springGraphFor } from '../components/SpringGraphCard';
import { isNativeApp } from '../state/platform';
import { AskButton } from '../components/ask/AskButton';
import type { RecordedRun } from '../state/run';

import { DecisionCard } from '../labCoach/Coach';
import type { CoachControls } from '../labCoach/Coach';

import { CoachSummary, History } from '../labCoach/Coach';
import { coachResult } from '../labCoach/session';
import type { Session } from '../labCoach/session';

type Props = {
  session?: Session;
  labCoach?: CoachControls;
  lang: Lang;
  run: RecordedRun;
  result: Result;
  onViva(): void;
  onAgain(): void;
  onSetup(): void;
  onAsk(): void;
  onStep(step: Step): void;
  /** Opened from the Record tab or after the viva: scroll to the record. */
  toRecord?: boolean;
};

function figure(m: SpringMistake): string {
  switch (m.id) {
    case 'bob_lost':
    case 'sideways':
      return `${(m.value * 100).toFixed(0)}%`;
    case 'too_few':
      return `${m.value}`;
    case 'too_fast':
      return `${m.value.toFixed(2)} s`;
  }
}

/** The spring run: k, what to fix, the working, the bob chart, and the practical record that prints. */
export function SpringResult({ session, labCoach, lang, run, result, onViva, onAgain, onSetup, onStep, toRecord, onAsk }: Props) {
  const recordRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (toRecord) recordRef.current?.scrollIntoView({ block: 'start' });
  }, [toRecord]);
  const say = (k: SpringKey) => springRecordT(k, lang);
  const ok = result.cycles > 0 && result.k > 0;
  const main = result.mistakes[0];
  const [voice, setVoice] = useState<'idle' | 'speaking' | 'missing'>('idle');
  // Read once: App saves this run before the screen opens, so it is already in today's points.
  const [playing, setPlaying] = useState(false);
  const [graph] = useState(() => springGraphFor(Boolean(run.settings.demo)));
  const canPrint = !isNativeApp(); // the Android WebView ignores window.print()

  const advice = main ? say(`spring.${main.id}.advice`) : springT('spring.noMistake');
  async function listen() {
    setVoice('speaking');
    setVoice((await speak(advice, lang)) ? 'idle' : 'missing');
  }

  const total = result.periodS * result.cycles;
  const mEff = result.massKg + result.springMassKg / 3;
  const working = ok
    ? [
        [say('spring.wTotal'), `${result.cycles} × T = ${total.toFixed(3)} s`],
        [say('spring.wPeriod'), `T = ${total.toFixed(3)} s ÷ ${result.cycles} = ${result.periodS.toFixed(4)} s`],
        [say('spring.wMass'), `m + mₛ/3 = ${result.massKg.toFixed(3)} + ${result.springMassKg.toFixed(3)}/3 = ${mEff.toFixed(4)} kg`],
        [say('spring.wK'), `k = 4π²m / T² = 39.478 × ${mEff.toFixed(4)} ÷ ${(result.periodS ** 2).toFixed(4)} = ${result.k.toFixed(2)} N/m`],
        ...(result.springMassKg > 0 ? [[say('spring.wNoMass'), `k = ${result.kNoSpringMass.toFixed(2)} N/m`]] : []),
      ]
    : [];
  /** The columns of the manual's Table E 9.1 that AirLab measures; k is in the working and the result. */
  const cells: Array<[string, string]> = [
    ['m (kg)', result.massKg.toFixed(3)],
    ['mₛ (kg)', result.springMassKg.toFixed(3)],
    ['n', ok ? String(result.cycles) : '–'],
    ['t (s)', ok ? total.toFixed(2) : '–'],
    ['T = t/n (s)', ok ? result.periodS.toFixed(3) : '–'],
  ];
  const precautions = ['spring.precaution1', 'spring.precaution2', 'spring.precaution3'] as const;
  const chartLabels = { summary: springT('spring.chartSummary'), time: say('spring.chartTime'), move: say('spring.chartMove') };

  return (
    <main className="screen">
      <Band heightPx={300} />
      <header className="topbar no-print">
        <button type="button" className="round" onClick={onSetup} aria-label={springT('spring.back')}>
          <Icon name="back" className="" />
        </button>
        <span className="topbar-title">m = {(result.massKg * 1000).toFixed(0)} g</span>
        <AskButton onAsk={onAsk} />
      </header>
      <h1 className="screen-title no-print">{springT('spring.title')}</h1>
      <StepStrip lang={lang} step={toRecord ? 'record' : 'result'} onPick={onStep} />
      {labCoach && <DecisionCard {...labCoach} />}
      {run.settings.demo && <Notice kind="info">{springT('spring.demoBanner')}</Notice>}

      <section className="gcard no-print" aria-label={springT('spring.k')}>
        <div className="hero-top">
          <p className="big">
            <span className="label">{springT('spring.k')}</span>
            <span className="big-value">{ok ? result.k.toFixed(1) : '–'}</span>
            <span className="big-unit">{ok && <> ± {result.kError.toFixed(1)}</>} N/m</span>
          </p>
        </div>
        <div className="stats3">
          <span>
            {springT('spring.period')}
            <b>{ok ? `${result.periodS.toFixed(3)} s` : '–'}</b>
          </span>
          <span>
            {springT('spring.cycles')}
            <b>{result.cycles}</b>
          </span>
          <span>
            {springT('spring.kNoMass')}
            <b>{ok ? `${result.kNoSpringMass.toFixed(1)} N/m` : '–'}</b>
          </span>
        </div>
      </section>

      <section className="scard no-print" aria-label={springT('spring.mainMistake')}>
        <div className="card-head">
          <h2 className="card-title">
            {main ? (
              <>
                <span className={`flag${main.severity === 'strong' ? '' : ' flag-warn'}`} aria-hidden="true">!</span>
                <span>
                  {springT(`spring.${main.id}.title`)} <span className="num">· {figure(main)}</span>
                </span>
              </>
            ) : (
              <>
                <span className="flag flag-ok" aria-hidden="true">
                  <Icon name="check" className="" />
                </span>
                {springT('spring.noMistake')}
              </>
            )}
          </h2>
          <button type="button" className="listen" onClick={() => void listen()} disabled={voice === 'speaking'} aria-busy={voice === 'speaking'}>
            <Icon name="speaker" className="" />
            {t('viva.speak', lang)}
          </button>
        </div>
        {main && <p className="text">{springT(`spring.${main.id}.advice`)}</p>}
        {lang !== 'en' && main && (
          <p className="text-muted" lang={lang}>
            {advice}
          </p>
        )}
        {voice === 'missing' && (
          <Notice kind="info" live="polite">
            {t('feedback.noVoice', lang)}
          </Notice>
        )}
      </section>

      <section className="scard no-print">
        <h2 className="card-title">{springT('spring.explanation')}</h2>
        <p className="text">{springExplanation(result)}</p>
      </section>

      {working.length > 0 && (
        <details className="scard details no-print" open>
          <summary onClick={revealFold}>{t('result.workingTitle')}</summary>
          <button type="button" className="btn btn-primary btn-block play-btn" onClick={() => setPlaying(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
            </svg>
            {t('play.button')}
          </button>
          <ol className="working working-steps">
            {working.map(([label, line], i) => (
              <li key={label}>
                <span className="text-muted">
                  {i + 1}. {label}
                </span>
                <span className="num">{line}</span>
              </li>
            ))}
          </ol>
        </details>
      )}

      {playing && (
        <PlayWorking
          lang={lang}
          samples={run.samples}
          pivot={run.calibration.pivot}
          steps={working.map(([label = '', line = '']) => ({ label, line }))}
          narration={springNarration(result, lang)}
          meaning={lang === 'en' ? springExplanation(result) : main ? say(`spring.${main.id}.advice`) : say('spring.noMistake')}
          onClose={() => setPlaying(false)}
        />
      )}

      <SpringGraphCard graph={graph} say={(k) => springT(k)} className="scard no-print" />

      {/* The practical record: on screen and on paper, in the student's language. */}
      <article ref={recordRef} className="sheet-paper" lang={lang}>
        <h2 className="print-only">{say('spring.recordTitle')}</h2>
        <p className="print-only print-meta">
          <span>{say('spring.name')}: ______________________</span>
          <span>
            {say('spring.date')}: {new Date().toLocaleDateString()}
          </span>
        </p>
        <section>
          <h2>{say('spring.aim')}</h2>
          <p>{say('spring.aimText')}</p>
        </section>
        <section>
          <h2>{say('spring.apparatus')}</h2>
          <p>{say('spring.apparatusText')}</p>
        </section>
        <section>
          <h2>{say('spring.observations')}</h2>
          <table className="obs5">
            <thead>
              <tr>
                {cells.map(([k]) => (
                  <th key={k} scope="col">
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {session ? session.trials.filter(row => session.readings.includes(row.runId)).map(row =>
                <tr key={row.runId}>
                  <td>{cells[0]![1]}</td><td>{cells[1]![1]}</td>
                  <td>{row.periodS.toFixed(3)} s</td>

                  <td>{row.value.toFixed(2)} N/m</td>
                </tr>) : <tr>
                {cells.map(([k, v]) => (
                  <td key={k}>{v}</td>
                ))}
              </tr>}
            </tbody>
          </table>
          {session && <><CoachSummary session={session} lang={lang} /><History session={session} lang={lang} /></>}
          <p className="text-muted">
            <strong>{say('spring.timingTitle')}.</strong> {say('spring.timingText')}
          </p>
        </section>
        {working.length > 0 && (
          <section>
            <h2>{say('spring.working')}</h2>
            <ol className="working">
              {working.map(([label, line]) => (
                <li key={label}>
                  <span className="text-muted">{label}</span>
                  <span className="num">{line}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
        <section className="print-keep">
          <h2>{say('spring.chartTitle')}</h2>
          <SpringChart samples={run.samples} pivot={run.calibration.pivot} labels={chartLabels} />
        </section>
        {!session && graph.fit && !graph.example && <SpringGraphCard graph={graph} say={say} print className="print-keep" />}
        <section>
          <h2>{say('spring.precautions')}</h2>
          <ol>
            {precautions.map((k) => (
              <li key={k}>{say(k)}</li>
            ))}
          </ol>
        </section>
        <section>
          <h2>{say('spring.result')}</h2>
          <p>
            k = <strong className="num">{session ? coachResult(session) : ok ? `${result.k.toFixed(2)} ± ${result.kError.toFixed(2)} N/m` : '–'}</strong>
          </p>
        </section>
      </article>

      {canPrint && (
        <button type="button" className="link-btn no-print" onClick={() => window.print()}>
          {springT('spring.print')}
        </button>
      )}

      {!labCoach && <div className="dock">
        <button type="button" className="btn btn-secondary" onClick={onViva}>
          {springT('spring.viva')}
        </button>
        <button type="button" className="btn btn-primary" onClick={onAgain}>
          {springT('spring.again')}
        </button>
      </div>}
    </main>
  );
}
