import { t } from '@airlab/content';
import { revealFold } from '../revealFold';

export type WorkingLine = { label: string; line: string };

/** The working in the lab manual's order, with the Play the working button for the professor reel. */
export function WorkingSteps({ steps, onPlay }: { steps: WorkingLine[]; onPlay?(): void }) {
  if (steps.length === 0) return null;
  return (
    <details className="scard details no-print" open>
      <summary onClick={revealFold}>{t('result.workingTitle')}</summary>
      {onPlay && (
        <button type="button" className="btn btn-primary btn-block play-btn" onClick={onPlay}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
          </svg>
          {t('play.button')}
        </button>
      )}
      <ol className="working working-steps">
        {steps.map((s, i) => (
          <li key={s.label}>
            <span className="text-muted">
              {i + 1}. {s.label}
            </span>
            <span className="num">{s.line}</span>
          </li>
        ))}
      </ol>
    </details>
  );
}
