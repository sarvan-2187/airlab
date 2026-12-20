import type { ReactNode } from 'react';
import { labT } from '@airlab/content';
import type { Lang } from '@airlab/contracts';
import { Band } from '../Band';
import { Icon } from '../Icon';
import { Notice } from '../Notice';
import { StepStrip } from '../StepStrip';
import type { Step } from '../StepStrip';

type Props = {
  lang: Lang;
  title: string;
  /** A short line in the top bar, e.g. "l = 60 cm". */
  topLine?: string;
  /** Result, Viva or Record: shows the step strip. Absent on Setup and Capture. */
  step?: Step;
  onStep?(step: Step): void;
  onBack(): void;
  /** A demo run says so on every screen, so a simulated run never passes for a real one. */
  demoNote?: string;
  /** The professor's coaching card, under the step strip. */
  coach?: ReactNode;
  /** Buttons for the bottom dock. */
  dock?: ReactNode;
  children: ReactNode;
};

/** The frame every experiment screen sits in: band, top bar, title, step strip, dock. */
export function ExpScreen({ lang, title, topLine, step, onStep, onBack, demoNote, coach, dock, children }: Props) {
  return (
    <main className="screen" lang={lang}>
      <Band heightPx={300} />
      <header className="topbar no-print">
        <button type="button" className="round" onClick={onBack} aria-label={labT('lab.back')}>
          <Icon name="back" className="" />
        </button>
        <span className="topbar-title">{topLine}</span>
        <span className="round" style={{ visibility: 'hidden' }} aria-hidden="true" />
      </header>
      <h1 className="screen-title no-print">{title}</h1>
      {step && onStep && <StepStrip lang={lang} step={step} onPick={onStep} />}
      {demoNote && <Notice kind="info">{demoNote}</Notice>}
      {coach}
      {children}
      {dock && <div className="dock no-print">{dock}</div>}
    </main>
  );
}
