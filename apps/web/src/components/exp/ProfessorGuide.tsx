import { useCallback, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { Lang } from '@airlab/contracts';
import { experimentTitle, labCoachText, professorName } from '@airlab/content';
import { guideFor, guideLabel, type GuidedExperiment } from '@airlab/content/experiments/guide';
import { PlayWorking } from '../PlayWorking';
import { ProfFace } from '../../labCoach/Coach';
import './professor-guide.css';

/**
 * The professor on Setup: one guide for the whole practical. They introduce themselves,
 * offer the lesson (an optional preview, no made-up readings and no entry in Runs),
 * then coach each trial and run the viva.
 */
export function ProfessorGuide({ id, lang, children }: { id: GuidedExperiment; lang: Lang; children?: ReactNode }) {
  const [playing, setPlaying] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const w = labCoachText(lang);
  const close = useCallback(() => {
    setPlaying(false);
    trigger.current?.focus({ preventScroll: true });
  }, []);
  return <>
    <section className="scard prof-card" lang={lang} aria-label={professorName(lang)}>
      <div className="coach-head">
        <ProfFace lang={lang} size={72} className="coach-face" />
        <div className="coach-bubble">
          <p className="coach-name">{professorName(lang)}</p>
          <p className="coach-say">{w.introSay}</p>
          <p className="coach-more">{w.introMore}</p>
        </div>
      </div>
      <button className="lesson-start" ref={trigger} type="button" aria-haspopup="dialog" onClick={() => setPlaying(true)}>
        <span className="lesson-portrait lesson-play" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 4.7q0-2 1.8-1L20 11q1.5 1 0 2L7.8 20.3Q6 21.4 6 19.3Z"/></svg>
        </span>
        <span lang="en">{guideLabel}<small lang={lang}>{w.lessonHint}</small></span>
      </button>
      {children}
    </section>
    {playing && createPortal(
      <PlayWorking lang={lang} title={experimentTitle(id)} {...guideFor(id,lang)} onClose={close} />,
      document.body,
    )}
  </>;
}
