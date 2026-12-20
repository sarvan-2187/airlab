import { useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Lang } from '@airlab/contracts';
import { experimentTitle, professorName } from '@airlab/content';
import { guideFor, guideLabel, type GuidedExperiment } from '@airlab/content/experiments/guide';
import { PlayWorking } from '../PlayWorking';
import './professor-guide.css';

/** An optional preview. No made-up readings and no entry in Runs. */
export function ProfessorGuide({ id, lang }: { id: GuidedExperiment; lang: Lang }) {
  const [playing, setPlaying] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setPlaying(false);
    trigger.current?.focus({ preventScroll: true });
  }, []);
  return <>
    <button className="lesson-start" ref={trigger} type="button" aria-haspopup="dialog" onClick={() => setPlaying(true)}>
      <span className="lesson-portrait">
        <img src={`${import.meta.env.BASE_URL}professors/${lang}/pose-1.webp`} alt="" onError={e => { e.currentTarget.hidden = true; }} />
      </span>
      <span>{guideLabel}<small>{professorName(lang)}</small></span>
      <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">
        <path d="M6 4.7q0-2 1.8-1L20 11q1.5 1 0 2L7.8 20.3Q6 21.4 6 19.3Z"/>
      </svg>
    </button>
    {playing && createPortal(
      <PlayWorking lang={lang} title={experimentTitle(id)} {...guideFor(id,lang)} onClose={close} />,
      document.body,
    )}
  </>;
}
