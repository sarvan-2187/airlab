import { labT } from '@airlab/content';
import { sonometerT as T } from '@airlab/content/experiments/sonometer';
import { ExpIcon } from '../../components/exp/ExpIcon';
import { Icon } from '../../components/Icon';
import { Level } from './Level';

type Props = {
  kind: 'denied' | 'missing' | 'loud' | 'silent';
  roomDb: number | null;
  onBack(): void;
  onRetry(): void;
  onDemo(): void;
  onGoOn(): void;
};

/** A full screen that says what stops the measurement and what to do about it. */
export function Problem({ kind, roomDb, onBack, onRetry, onDemo, onGoOn }: Props) {
  const steps = kind === 'missing' ? [] : ([1, 2, 3] as const).map((i) => T(`mic.${kind}.${i}`));
  return (
    <main className="live sono-live">
      <header className="topbar">
        <button type="button" className="round" onClick={onBack} aria-label={labT('lab.back')}>
          <Icon name="back" className="" />
        </button>
        <span className="topbar-title">{T('title')}</span>
        <span className="round" style={{ visibility: 'hidden' }} aria-hidden="true" />
      </header>
      <div className="sono-state" role="alert">
        <span className="exp-head-icon">
          <ExpIcon id="sonometer" />
        </span>
        <h1>{T(`mic.${kind}.title`)}</h1>
        <p>{T(`mic.${kind}.text`)}</p>
        {kind === 'loud' && roomDb !== null && <Level db={roomDb} roomDb={null} text={T('level.loud')} />}
        {steps.length > 0 && (
          <ol>
            {steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        )}
      </div>
      <div className="live-actions sono-actions">
        {kind === 'missing' ? (
          <button type="button" className="btn btn-primary btn-block" onClick={onDemo}>
            {T('openDemo')}
          </button>
        ) : (
          <>
            <button type="button" className="btn btn-primary btn-block" onClick={onRetry}>
              {T(kind === 'loud' ? 'checkRoom' : 'retry')}
            </button>
            <button type="button" className="btn btn-secondary btn-block" onClick={kind === 'loud' ? onGoOn : onDemo}>
              {T(kind === 'loud' ? 'goOn' : 'useDemo')}
            </button>
          </>
        )}
      </div>
    </main>
  );
}
