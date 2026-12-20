import { labCoachBanner } from '@airlab/content';
import { useEffect, useId, useRef, useState } from 'react';
import { recordT, workingSteps } from '@airlab/content';
import { PENDULUM_PRECAUTIONS, pendulumManualT } from '@airlab/content/experiments/pendulum';
import type { PendulumManualKey } from '@airlab/content/experiments/pendulum';
import type { Lang, RunResult, StringKey } from '@airlab/contracts';
import { Icon } from '../components/Icon';
import { StepStrip } from '../components/StepStrip';
import type { Step } from '../components/StepStrip';
import { LtCard, useTodayGraph } from '../components/LtCard';
import { Notice } from '../components/Notice';
import { SwingChart } from '../components/SwingChart';
import { getRun, saveInterpretation } from '../state/db';
import { LtCurveCard } from './GraphLT';
import { plusMinus } from '../state/format';
import { isNativeApp } from '../state/platform';
import type { RecordedRun } from '../state/run';

import { CoachSummary, History } from '../labCoach/Coach';
import { coachResult } from '../labCoach/session';
import type { Session } from '../labCoach/session';

type Props = {
  session?: Session;
  lang: Lang;
  runId: string;
  run: RecordedRun;
  result: RunResult;
  onBack(): void;
  onAgain(): void;
  onStep(step: Step): void;
};

const SAVE_DELAY_MS = 400;

/** The practical record page, built from this run. The student writes the interpretation, saved with the run. */
export function Record({ session, lang, runId, run, result, onBack, onAgain, onStep }: Props) {
  const graph = useTodayGraph({ id: runId, run, result });
  /** The record follows the student's language (record.ts); the rest of the UI stays English. */
  const say = (key: StringKey) => recordT(key, lang);
  /** Aim, apparatus, precautions and result in the words of the NCERT kit manual, E6. */
  const pm = (key: PendulumManualKey) => pendulumManualT(key, lang);
  const [note, setNote] = useState('');
  const edited = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef('');
  const noteId = useId();
  const hintId = useId();
  const ok = result.cycles > 0;
  const gText = session ? coachResult(session) : ok ? `${result.gCorrected.toFixed(2)} ± ${plusMinus(result.gUncertainty)} m/s²` : '–';

  // Bring back a note written earlier for this run.
  useEffect(() => {
    let alive = true;
    getRun(runId)
      .then((saved) => {
        if (alive && saved && !edited.current) {
          latest.current = saved.interpretation;
          setNote(saved.interpretation);
        }
      })
      .catch(() => {
        // IndexedDB unavailable: start with an empty note.
      });
    return () => {
      alive = false;
    };
  }, [runId]);

  // Save a pending edit when the student leaves the page.
  useEffect(
    () => () => {
      if (!timer.current) return;
      clearTimeout(timer.current);
      saveInterpretation(runId, latest.current).catch(() => undefined);
    },
    [runId],
  );

  function onNote(text: string) {
    edited.current = true;
    latest.current = text;
    setNote(text);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = undefined;
      // Storage full or blocked: the note stays on screen for this visit.
      saveInterpretation(runId, text).catch(() => undefined);
    }, SAVE_DELAY_MS);
  }

  function flush() {
    if (!timer.current) return;
    clearTimeout(timer.current);
    timer.current = undefined;
    saveInterpretation(runId, latest.current).catch(() => undefined);
  }

  const cells: Array<[string, string]> = [
    ['L', `${run.settings.lengthM.toFixed(2)} m`],
    ['T', ok ? `${result.periodS.toFixed(3)} s` : '–'],
    ['θ₀', ok ? `${result.theta0Deg.toFixed(1)}°` : '–'],
    [say('result.gMeasured'), ok ? result.gMeasured.toFixed(2) : '–'],
    [say('result.gCorrected'), ok ? result.gCorrected.toFixed(2) : '–'],
  ];

  const working = workingSteps(result, run.settings.lengthM, lang);
  /** The manual's result: the second's pendulum from the L–T² graph, once 3 or more lengths are in. */
  const seconds = graph.fit && !graph.example ? `${(graph.fit.secondsLengthM * 100).toFixed(1)} cm` : null;

  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const canPrint = !isNativeApp(); // the Android WebView ignores window.print()

  function share() {
    flush();
    const lines = [
      say('record.title'),
      run.settings.demo ? labCoachBanner(say('demo.banner'), run.settings.lengthM) : '',
      `${say('record.aim')}: ${pm('pm.aimText')}`,
      ...(session ? session.trials.filter(t => session.readings.includes(t.runId)).map(row =>
        `L = ${row.lengthM.toFixed(2)} m, T = ${row.periodS.toFixed(3)} s, g = ${row.value.toFixed(2)} m/s²`)
        : cells.map(([k, v]) => `${k}: ${v}`)),
      ...(working.length ? [say('working.title'), ...working.map((w) => `${w.label}: ${w.line}`)] : []),
      seconds ? `${pm('pm.resultSeconds')}: ${seconds}` : '',
      `${say('record.result')}: ${pm('pm.resultG')} = ${gText}`,
      note ? `${say('record.interpretation')}: ${note}` : '',
    ].filter(Boolean);
    navigator.share({ title: say('record.title'), text: lines.join('\n') }).catch(() => undefined);
  }

  return (
    <main className="screen screen-plain" lang={lang}>
      <header className="topbar no-print">
        <button
          type="button"
          className="round"
          onClick={() => {
            flush();
            onBack();
          }}
          aria-label={say('common.back')}
        >
          <Icon name="back" className="" />
        </button>
        <span className="screen-sub">L = {run.settings.lengthM.toFixed(2)} m</span>
      </header>
      <h1 className="screen-title">{say('record.title')}</h1>
      <StepStrip
        lang={lang}
        step="record"
        onPick={(st) => {
          flush();
          onStep(st);
        }}
      />
      {/* Printed and shared too: a simulated run must not pass for a real practical. */}
      {run.settings.demo && <Notice kind="info">{labCoachBanner(say('demo.banner'), run.settings.lengthM)}</Notice>}

      {/* Only on paper: a line for the student's name and the date of the run. */}
      <p className="print-only print-meta">
        <span>{say('record.name')}: ______________________</span>
        <span>
          {say('record.date')}: {new Date().toLocaleDateString()}
        </span>
      </p>

      <article className="sheet-paper">
        <section>
          <h2>{say('record.aim')}</h2>
          <p>{pm('pm.aimText')}</p>
        </section>
        <section>
          <h2>{say('record.apparatus')}</h2>
          <p>{pm('pm.apparatusText')}</p>
        </section>
        <section>
          <h2>{say('record.observations')}</h2>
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
                  <td>{row.lengthM.toFixed(2)} m</td>
                  <td>{row.periodS.toFixed(3)} s</td>
                  <td>{row.angle?.toFixed(1)}°</td><td>{row.measured?.toFixed(2)}</td>
                  <td>{row.value.toFixed(2)} m/s²</td>
                </tr>) : <tr>
                {cells.map(([k, v]) => (
                  <td key={k}>{v}</td>
                ))}
              </tr>}
            </tbody>
          </table>
          {session && <><CoachSummary session={session} lang={lang} /><History session={session} lang={lang} /></>}
          <p className="text-muted">
            <strong>{pm('pm.lengthTitle')}.</strong> {pm('pm.lengthText')}
          </p>
          <p className="text-muted">
            <strong>{pm('pm.timingTitle')}.</strong> {pm('pm.timingText')}
          </p>
        </section>
        {working.length > 0 && (
          <section>
            <h2>{say('working.title')}</h2>
            <ol className="working">
              {working.map((w) => (
                <li key={w.label}>
                  <span className="text-muted">{w.label}</span>
                  <span className="num">{w.line}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
        <section className="print-keep">
          <h2>{say('chart.swingTitle')}</h2>
          <p className="text-muted">{say('chart.swingSummary')}</p>
          <SwingChart run={run} say={say} />
        </section>
        {!session && graph.fit && !graph.example && <LtCard graph={graph} say={say} className="print-keep" />}
        {!session && graph.fit && !graph.example && (
          <LtCurveCard points={graph.points} fit={graph.fit} lang={lang} className="print-keep" />
        )}
        <section>
          <h2>{pm('pm.precautions')}</h2>
          <ol>
            {PENDULUM_PRECAUTIONS.map((k) => (
              <li key={k}>{pm(k)}</li>
            ))}
          </ol>
        </section>
        <section>
          <h2>{say('record.result')}</h2>
          {seconds ? (
            <ol>
              <li>{pm('pm.resultCurve')}</li>
              <li>{pm('pm.resultLine')}</li>
              <li>
                {pm('pm.resultSeconds')}: <strong className="num">{seconds}</strong>
              </li>
            </ol>
          ) : (
            <p className="text-muted">{pm('pm.resultSecondsNeed')}</p>
          )}
          <p>
            {pm('pm.resultG')} = <strong className="num">{gText}</strong>
          </p>
        </section>
        <section>
          <h2>
            <label htmlFor={noteId}>{say('record.interpretation')}</label>
          </h2>
          <p id={hintId} className="text-muted no-print">
            {say('record.interpretationHint')}
          </p>
          <textarea
            id={noteId}
            className="note-box no-print"
            value={note}
            onChange={(e) => onNote(e.target.value)}
            onBlur={flush}
            aria-describedby={hintId}
          />
          {/* A textarea prints cut off; paper gets the text itself, with room to write by hand. */}
          <p className="print-only print-note">{note}</p>
        </section>
      </article>

      <div className="dock no-print">
        {canShare && (
          <button type="button" className="btn btn-secondary" onClick={share}>
            {say('record.share')}
          </button>
        )}
        {canPrint && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              flush();
              window.print();
            }}
          >
            {say('record.print')}
          </button>
        )}
        {(!canShare || !canPrint) && (
          <button
            type="button"
            className={`btn ${canPrint ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => {
              flush();
              onAgain();
            }}
          >
            {say('result.tryAgain')}
          </button>
        )}
      </div>
    </main>
  );
}
