import { useEffect, useMemo, useState } from 'react';
import { labCoachText, professorName, t } from '@airlab/content';
import { ProfFace } from '../../labCoach/Coach';
import { speak } from '@airlab/ai';
import type { Lang, VivaQuestion } from '@airlab/contracts';
import { Band } from '../Band';
import { StepStrip } from '../StepStrip';
import type { Step } from '../StepStrip';
import { Icon } from '../Icon';
import { Notice } from '../Notice';

type Props = {
  lang: Lang;
  /** The questions for the run's main mistake, in the language from Settings. */
  questionsFor(lang: Lang): VivaQuestion[];
  /** Shown after the question count, e.g. the main mistake's title. */
  subtitle?: string;
  onDone(): void;
  onBack(): void;
  /** The run's steps: Result, Viva, Record. */
  onStep(step: Step): void;
};

type Voice = 'idle' | 'speaking' | 'missing';

/** The viva for any experiment: three options, one right, a one-line reason, spoken on request. */
export function VivaRunner({ lang, questionsFor, subtitle, onDone, onBack, onStep }: Props) {
  const questions = useMemo(() => questionsFor(lang), [questionsFor, lang]);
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
    setVoice('idle');
  }

  return (
    <main className="screen">
      <Band heightPx={270} />
      <header className="topbar">
        <button type="button" className="round" onClick={onBack} aria-label={t('common.back', lang)}>
          <Icon name="back" className="" />
        </button>
        <span className="screen-sub">
          {t('viva.question', lang)} {index + 1} {t('viva.of', lang)} {questions.length}
          {subtitle && <> · {subtitle}</>}
        </span>
      </header>
      <h1 className="screen-title">{t('viva.title', lang)}</h1>
      <StepStrip lang={lang} step="viva" onPick={onStep} />

      <section className="gcard" lang={lang} aria-labelledby="viva-q">
        <p className="viva-prof" lang={lang}>
          <ProfFace lang={lang} size={44} />
          <span><b>{professorName(lang)}</b>{labCoachText(lang).vivaAsk}</span>
        </p>
        <div className="card-head">
          <p id="viva-q" className="viva-q">
            {q.question}
          </p>
          <button
            type="button"
            className="listen icon-only"
            onClick={() => void say()}
            disabled={voice === 'speaking'}
            aria-busy={voice === 'speaking'}
            aria-label={t('viva.speak', lang)}
          >
            <Icon name="speaker" className="" />
          </button>
        </div>
        {voice === 'missing' && (
          <Notice kind="info" live="polite">
            {t('viva.noVoice', lang)}
          </Notice>
        )}

        <ol className="opts" aria-labelledby="viva-q">
          {q.options.map((opt, i) => {
            const right = answered && i === q.correct;
            const wrong = answered && i === chosen && !right;
            return (
              <li key={i}>
                <button
                  type="button"
                  className={`opt${right ? ' is-right' : ''}${wrong ? ' is-wrong' : ''}`}
                  disabled={answered}
                  onClick={() => setChosen(i)}
                  aria-pressed={chosen === i}
                >
                  {opt}
                  {right && <span className="opt-mark">{t('viva.correct', lang)}</span>}
                  {wrong && <span className="opt-mark">{t('viva.wrong', lang)}</span>}
                </button>
              </li>
            );
          })}
        </ol>

        {answered && (
          <p className="reason" aria-live="polite">
            {q.reason}
          </p>
        )}
      </section>

      <div className="dock">
        <button type="button" className="btn btn-primary btn-block" disabled={!answered} onClick={next}>
          {answered ? t(last ? 'viva.done' : 'viva.next', lang) : t('viva.pick', lang)}
        </button>
      </div>
    </main>
  );
}
