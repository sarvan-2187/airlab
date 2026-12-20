import type { ReactNode } from 'react';
import { labT } from '@airlab/content';
import { tubeT as T } from '@airlab/content/experiments/resonance-tube';
import { ExpIcon } from '../../components/exp/ExpIcon';
import { Icon } from '../../components/Icon';

type Props = { title: string; demo?: boolean; onBack(): void; actions: ReactNode; children: ReactNode };

/** The frame of the measuring screens: it scrolls, with its buttons held above the tab bar. */
export function Live({ title, demo, onBack, actions, children }: Props) {
  return (
    <main className="live rt-live" lang="en">
      <header className="topbar">
        <button type="button" className="round" onClick={onBack} aria-label={labT('lab.back')}>
          <Icon name="back" className="" />
        </button>
        <h1 className="topbar-title">{title}</h1>
        {demo ? <span className="pill">{T('demo.tag')}</span> : <span className="round" style={{ visibility: 'hidden' }} aria-hidden="true" />}
      </header>
      {children}
      <div className="live-actions rt-actions">{actions}</div>
    </main>
  );
}

type ProblemProps = { title: string; text: string; steps?: string[]; main: [string, () => void]; other?: [string, () => void]; onBack(): void };

/** A full screen that says what stops the measurement and what to do about it. */
export function Problem({ title, text, steps = [], main, other, onBack }: ProblemProps) {
  return (
    <Live
      title={T('title')}
      onBack={onBack}
      actions={
        <>
          <button type="button" className="btn btn-primary btn-block" onClick={main[1]}>
            {main[0]}
          </button>
          {other && (
            <button type="button" className="btn btn-secondary btn-block" onClick={other[1]}>
              {other[0]}
            </button>
          )}
        </>
      }
    >
      <div className="rt-state" role="alert">
        <span className="exp-head-icon">
          <ExpIcon id="resonance-tube" />
        </span>
        <h2>{title}</h2>
        <p>{text}</p>
        {steps.length > 0 && (
          <ol>
            {steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        )}
      </div>
    </Live>
  );
}

/** The microphone's three problems, the same for the tone and for the fork. */
export function MicProblem({ kind, onRetry, onDemo, onBack }: { kind: 'denied' | 'missing' | 'silent'; onRetry(): void; onDemo(): void; onBack(): void }) {
  const steps = kind === 'missing' ? [] : ([1, 2, 3] as const).map((i) => T(`${kind}.${i}`));
  return (
    <Problem
      title={T(`${kind}.title`)}
      text={T(`${kind}.text`)}
      steps={steps}
      main={kind === 'missing' ? [T('openDemo'), onDemo] : [T('retry'), onRetry]}
      other={kind === 'missing' ? undefined : [T('useDemo'), onDemo]}
      onBack={onBack}
    />
  );
}
