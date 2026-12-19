import { useState } from 'react';
import { t } from '@airlab/content';
import { speak } from '@airlab/ai';
import type { Lang } from '@airlab/contracts';
import { Icon } from '../Icon';
import { Notice } from '../Notice';

type Props = {
  lang: Lang;
  /** The main mistake, or null for a clean run. */
  mistake: null | { title: string; figure?: string; severity: 'warn' | 'strong'; advice: string };
  /** Said for a clean run. */
  cleanText: string;
  /** The advice in the student's language, if it is not English; it is also what Read aloud says. */
  adviceLocal?: string;
};

/** What went wrong and what to do next time, with Read aloud. Every word comes from the rules, never a model. */
export function MistakeCard({ lang, mistake, cleanText, adviceLocal }: Props) {
  const [voice, setVoice] = useState<'idle' | 'speaking' | 'missing'>('idle');
  const said = adviceLocal ?? (mistake ? mistake.advice : cleanText);
  async function listen() {
    setVoice('speaking');
    setVoice((await speak(said, lang)) ? 'idle' : 'missing');
  }
  return (
    <section className="scard no-print" aria-label={mistake ? mistake.title : cleanText}>
      <div className="card-head">
        <h2 className="card-title">
          {mistake ? (
            <>
              <span className={`flag${mistake.severity === 'strong' ? '' : ' flag-warn'}`} aria-hidden="true">!</span>
              <span>
                {mistake.title} {mistake.figure && <span className="num">· {mistake.figure}</span>}
              </span>
            </>
          ) : (
            <>
              <span className="flag flag-ok" aria-hidden="true">
                <Icon name="check" className="" />
              </span>
              {cleanText}
            </>
          )}
        </h2>
        <button type="button" className="listen" onClick={() => void listen()} disabled={voice === 'speaking'} aria-busy={voice === 'speaking'}>
          <Icon name="speaker" className="" />
          {t('viva.speak', lang)}
        </button>
      </div>
      {mistake && <p className="text">{mistake.advice}</p>}
      {adviceLocal && lang !== 'en' && (
        <p className="text-muted" lang={lang}>
          {adviceLocal}
        </p>
      )}
      {voice === 'missing' && (
        <Notice kind="info" live="polite">
          {t('feedback.noVoice', lang)}
        </Notice>
      )}
    </section>
  );
}
