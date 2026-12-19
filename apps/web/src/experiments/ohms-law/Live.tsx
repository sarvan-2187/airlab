import type { ReactNode } from 'react';
import { labT } from '@airlab/content';
import { ohmsLawT as T } from '@airlab/content/experiments/ohms-law';
import { Icon } from '../../components/Icon';

type Props = { title: string; demo?: boolean; onBack(): void; actions: ReactNode; children: ReactNode };

/** The frame of the typing and demo screens: it scrolls, with its buttons held above the tab bar. */
export function Live({ title, demo, onBack, actions, children }: Props) {
  return (
    <main className="live ohm-live" lang="en">
      <header className="topbar">
        <button type="button" className="round" onClick={onBack} aria-label={labT('lab.back')}>
          <Icon name="back" className="" />
        </button>
        <h1 className="topbar-title">{title}</h1>
        {demo ? <span className="pill">{T('demo.tag')}</span> : <span className="round" style={{ visibility: 'hidden' }} aria-hidden="true" />}
      </header>
      {children}
      <div className="live-actions ohm-actions">{actions}</div>
    </main>
  );
}
