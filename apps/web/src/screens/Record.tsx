import { useEffect, useId, useRef, useState } from 'react';
import { t } from '@airlab/content';
import type { RunResult } from '@airlab/contracts';
import { Icon } from '../components/Icon';
import { getRun, saveInterpretation } from '../state/db';
import { plusMinus } from '../state/format';
import { isNativeApp } from '../state/platform';
import type { RecordedRun } from '../state/run';

type Props = {
  runId: string;
  run: RecordedRun;
  result: RunResult;
  onBack(): void;
  onAgain(): void;
};

const SAVE_DELAY_MS = 400;

/** The practical record page, built from this run. The student writes the interpretation, saved with the run. */
export function Record({ runId, run, result, onBack, onAgain }: Props) {
  const { lang } = run.settings;
  const [note, setNote] = useState('');
  const edited = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef('');
  const noteId = useId();
  const hintId = useId();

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

  return (
    <main className="page">
      <header className="page-head">
        <div className="topline no-print">
          <button type="button" className="btn btn-quiet" onClick={() => {
              flush();
              onBack();
            }}>
            <Icon name="back" />
            {t('common.back', lang)}
          </button>
        </div>
        <h1 className="title">{t('record.title', lang)}</h1>
      </header>

      {/* Only on paper: a line for the student's name and the date of the run. */}
      <p className="print-only print-meta">
        <span>{t('record.name', lang)}: ______________________</span>
        <span>
          {t('record.date', lang)}: {new Date().toLocaleDateString()}
        </span>
      </p>

      <article className="record-sheet">
        <section className="section">
          <h2 className="section-title">{t('record.aim', lang)}</h2>
          <p className="body-text">{t('record.aimText', lang)}</p>
        </section>

        <section className="section">
          <h2 className="section-title">{t('record.apparatus', lang)}</h2>
          <p className="body-text">{t('record.apparatusText', lang)}</p>
        </section>

        <section className="section">
          <h2 className="section-title">{t('record.observations', lang)}</h2>
          <table className="obs">
            <tbody>
              <tr>
                <th scope="row">L</th>
                <td>{run.settings.lengthM.toFixed(2)}&nbsp;m</td>
              </tr>
              <tr>
                <th scope="row">T</th>
                <td>{result.periodS.toFixed(3)}&nbsp;s</td>
              </tr>
              <tr>
                <th scope="row">θ₀</th>
                <td>{result.theta0Deg.toFixed(1)}°</td>
              </tr>
              <tr>
                <th scope="row">{t('result.gMeasured', lang)}</th>
                <td>{result.gMeasured.toFixed(2)}&nbsp;m/s²</td>
              </tr>
              <tr>
                <th scope="row">{t('result.gCorrected', lang)}</th>
                <td>{result.gCorrected.toFixed(2)}&nbsp;m/s²</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="section">
          <h2 className="section-title">{t('record.result', lang)}</h2>
          <p className="body-text">
            g = <strong className="num">
              {result.gCorrected.toFixed(2)}
              {result.cycles > 0 && <>&nbsp;±&nbsp;{plusMinus(result.gUncertainty)}</>}
              &nbsp;m/s²
            </strong>
          </p>
        </section>

        <section className="field">
          <label className="section-title" htmlFor={noteId}>
            {t('record.interpretation', lang)}
          </label>
          <p id={hintId} className="field-hint">
            {t('record.interpretationHint', lang)}
          </p>
          <textarea id={noteId} className="input no-print" value={note} onChange={(e) => onNote(e.target.value)} onBlur={flush} aria-describedby={hintId} />
          {/* A textarea prints cut off; paper gets the text itself, with room to write by hand. */}
          <p className="print-only print-note">{note}</p>
        </section>
      </article>

      <div className="dock no-print">
        <div className={isNativeApp() ? "actions" : "actions-row"}>
        {/* The Android app's WebView ignores window.print(), so the button is web only. */}
        {!isNativeApp() && (
          <button type="button" className="btn btn-secondary" onClick={() => {
              flush();
              window.print();
            }}>
            {t('record.print', lang)}
          </button>
        )}
        <button type="button" className="btn btn-primary" onClick={() => {
            flush();
            onAgain();
          }}>
          {t('result.tryAgain', lang)}
        </button>
        </div>
      </div>
    </main>
  );
}
