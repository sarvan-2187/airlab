import { useId, useState } from 'react';
import { t } from '@airlab/content';
import type { RunResult } from '@airlab/contracts';
import { Icon } from '../components/Icon';
import type { RecordedRun } from '../state/run';

type Props = {
  run: RecordedRun;
  result: RunResult;
  onBack(): void;
  onAgain(): void;
};

const NOTE_KEY = 'airlab.interpretation';

function loadNote(): string {
  try {
    return localStorage.getItem(NOTE_KEY) ?? '';
  } catch {
    return '';
  }
}

/** The practical record page, built from this run. The student writes the interpretation. */
export function Record({ run, result, onBack, onAgain }: Props) {
  const { lang } = run.settings;
  const [note, setNote] = useState(loadNote);
  const noteId = useId();
  const hintId = useId();

  function onNote(text: string) {
    setNote(text);
    try {
      localStorage.setItem(NOTE_KEY, text);
    } catch {
      // Storage full or blocked: the note stays on screen for this visit.
    }
  }

  return (
    <main className="page">
      <header className="page-head">
        <div className="topline">
          <button type="button" className="btn btn-quiet" onClick={onBack}>
            <Icon name="back" />
            {t('common.back', lang)}
          </button>
        </div>
        <h1 className="title">{t('record.title', lang)}</h1>
      </header>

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
            g = <strong className="num">{result.gCorrected.toFixed(2)}&nbsp;m/s²</strong>
          </p>
        </section>

        <section className="field">
          <label className="section-title" htmlFor={noteId}>
            {t('record.interpretation', lang)}
          </label>
          <p id={hintId} className="field-hint">
            {t('record.interpretationHint', lang)}
          </p>
          <textarea id={noteId} className="input" value={note} onChange={(e) => onNote(e.target.value)} aria-describedby={hintId} />
        </section>
      </article>

      <button type="button" className="btn btn-primary btn-block" onClick={onAgain}>
        {t('result.tryAgain', lang)}
      </button>
    </main>
  );
}
