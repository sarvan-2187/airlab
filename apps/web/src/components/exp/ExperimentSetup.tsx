import type { ReactNode } from 'react';
import type { ApparatusItem, Lang } from '@airlab/contracts';
import { experimentTitle, labT, t } from '@airlab/content';
import type { GuidedExperiment } from '@airlab/content/experiments/guide';
import { Band } from '../Band';
import { Icon } from '../Icon';
import { ProfessorGuide } from './ProfessorGuide';
import './experiment-setup.css';
import { ExpIcon } from './ExpIcon';

type Props = {
  id: GuidedExperiment;
  lang: Lang;
  aim: string;
  kit: ApparatusItem[];
  onBack(): void;
  onSettings?(): void;
  onDemo(): void;
  onStart(): void;
  configuringDemo?: boolean;
  /** Extra choices inside the professor's card, e.g. the pendulum's method. */
  guide?: ReactNode;
  children: ReactNode;
};

/** Identical entry points for camera, microphone and manual practicals. */
export function ExperimentSetup({ id, lang, aim, kit, onBack, onSettings, onDemo, onStart, configuringDemo, guide, children }: Props) {
  return (
    <main className="screen experiment-setup" lang="en">
      <Band heightPx={300} />
      <header className="topbar">
        <button type="button" className="round" onClick={onBack} aria-label={labT('lab.back')}>
          <Icon name="back" className="" />
        </button>
        {onSettings && (
          <button type="button" className="round" onClick={onSettings} aria-label={t('settings.open')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
              <circle cx="16" cy="7" r="2" />
              <circle cx="10" cy="17" r="2" />
            </svg>
          </button>
        )}
      </header>
      <div className="exp-head">
        <span className="exp-head-icon"><ExpIcon id={id} /></span>
        <div>
          <h1 className="lab-title">{experimentTitle(id)}</h1>
          <p className="lab-sub">{aim}</p>
        </div>
      </div>
      <ProfessorGuide id={id} lang={lang}>{guide}</ProfessorGuide>
      {!configuringDemo && (
        <section className="gcard" aria-labelledby="setup-kit">
          <h2 id="setup-kit" className="card-title">{labT('kit.title')}</h2>
          <table className="setup-kit" aria-labelledby="setup-kit">
            <thead><tr><th scope="col">{labT('kit.lab')}</th><th scope="col">{labT('kit.home')}</th></tr></thead>
            <tbody>
              {kit.map(item => (
                <tr key={item.name}>
                  <th scope="row">{item.name}</th>
                  <td>{item.home ?? labT('kit.useDemo')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {children}
      <div className="dock">
        <button type="button" className="btn btn-secondary" onClick={onDemo}>
          {labT(configuringDemo ? 'kit.camera' : 'kit.demo')}
        </button>
        <button type="button" className="btn btn-primary" onClick={onStart}>
          {labT(configuringDemo ? 'kit.runDemo' : 'kit.start')}
        </button>
      </div>
    </main>
  );
}
