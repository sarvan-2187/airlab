import { useEffect, useMemo, useState } from 'react';
import { t, vivaFor } from '@airlab/content';
import { speak } from '@airlab/ai';
import type { Lang, MistakeId } from '@airlab/contracts';
import { Icon } from '../components/Icon';
import { Notice } from '../components/Notice';

type Props = {
  lang: Lang;
  mistake: MistakeId | 'none';
  onDone(): void;
  onBack(): void;
};

type Voice = 'idle' | 'speaking' | 'missing';

export function Viva({ lang, mistake, onDone, onBack }: Props) {
  const questions = useMemo(() => vivaFor(mistake, lang), [mistake, lang]);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [voice, setVoice] = useState<Voice>('idle');
  const q = questions[index];

  // No questions for this mistake: nothing to ask, go on to the record.
  useEffect(() => {
    if (questions.length === 0) onDone();
  }, [questions.length, onDone]);

  if (!q) return null;
  const answered = chosen !== null;
  const last = index === questions.length - 1;

  async function say() {
    if (!q) return;
    setVoice('speaking');
    const ok = await speak(`${q.question} ${q.options.join('. ')}`, lang);
    setVoice(ok ? 'idle' : 'missing');
  }

  function next() {
    if (last) return onDone();
    setIndex(index + 1);
    setChosen(null);
  }

  return (
    <main className="page" lang={lang}>
      <header className="page-head">
        <div className="topline">
          <button type="button" className="btn btn-quiet" onClick={onBack}>
            <Icon name="back" />
            {t('common.back', lang)}
          </button>
          <span className="progress-count">
            {index + 1} / {questions.length}
          </span>
        </div>
        <h1 className="title">{t('viva.title', lang)}</h1>
      </header>

      <section className="section" aria-labelledby="viva-q">
        <p id="viva-q" className="question">
          {q.question}
        </p>
        <div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => void say()}
            disabled={voice === 'speaking'}
            aria-busy={voice === 'speaking'}
          >
            <Icon name="speaker" />
            {t('viva.speak', lang)}
          </button>
        </div>
        {voice === 'missing' && (
          <Notice kind="info" live="polite">
            {t('viva.noVoice', lang)}
          </Notice>
        )}
      </section>

      <ol className="options" aria-labelledby="viva-q">
        {q.options.map((opt, i) => {
          let cls = 'option';
          if (answered && i === q.correct) cls += ' is-right';
          else if (answered && i === chosen) cls += ' is-wrong';
          else if (answered) cls += ' is-dim';
          return (
            <li key={i}>
              <button type="button" className={cls} disabled={answered} onClick={() => setChosen(i)} aria-pressed={chosen === i}>
                <span className="option-mark" aria-hidden="true">
                  {answered && i === q.correct && <Icon name="check" />}
                  {answered && i === chosen && i !== q.correct && <Icon name="cross" />}
                </span>
                {opt}
              </button>
            </li>
          );
        })}
      </ol>

      {answered && (
        <section className={`verdict ${chosen === q.correct ? 'verdict-ok' : 'verdict-wrong'}`} aria-live="polite">
          <p className="verdict-title">{t(chosen === q.correct ? 'viva.correct' : 'viva.wrong', lang)}</p>
          <p className="body-text">{q.reason}</p>
        </section>
      )}

      {answered && (
        <div className="dock">
          <button type="button" className="btn btn-primary btn-block" onClick={next}>
            {t(last ? 'viva.done' : 'viva.next', lang)}
          </button>
        </div>
      )}
    </main>
  );
}
