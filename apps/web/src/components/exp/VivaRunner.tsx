import { useEffect, useMemo, useState } from 'react';
import { t } from '@airlab/content';
import { speak } from '@airlab/ai';
import type { Lang, VivaQuestion } from '@airlab/contracts';
import { Band } from '../Band';
import { StepStrip } from '../StepStrip';
import type { Step } from '../StepStrip';
import { Icon } from '../Icon';
import { Notice } from '../Notice';
import { LANGS } from '../../state/settings';

type Props = {
  lang: Lang;
  /** The questions for the run's main mistake, in a language; the student can switch language here. */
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
export function VivaRunner({ lang: runLang, questionsFor, subtitle, onDone, onBack, onStep }: Props) {
  // The student can switch the viva language here without going back to the Lab.
  const [lang, setLang] = useState<Lang>(runLang);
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

  function pickLang(l: Lang) {
    setLang(l);
    setChosen(null);
    setVoice('idle');
  }

  return (
    <main className="screen">
      <Band heightPx={270} />
      <header className="topbar">
        <button type="button" className="round" onClick={onBack} aria-label={t('common.back', runLang)}>
          <Icon name="back" className="" />
        </button>
        <span className="screen-sub">
          {t('viva.question', runLang)} {index + 1} {t('viva.of', runLang)} {questions.length}
          {subtitle && <> · {subtitle}</>}
        </span>
      </header>
      <h1 className="screen-title">{t('viva.title', runLang)}</h1>
      <StepStrip lang={runLang} step="viva" onPick={onStep} />

      <div className="seg" role="group" aria-label={t('setup.languageLabel', runLang)}>
        {LANGS.map((l) => (
          <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => pickLang(l)}>
            {t(`lang.${l}`, l)}
          </button>
        ))}
      </div>

      <section className="gcard" lang={lang} aria-labelledby="viva-q">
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
            aria-label={t('viva.speak', runLang)}
          >
            <Icon name="speaker" className="" />
          </button>
        </div>
        {voice === 'missing' && (
          <Notice kind="info" live="polite">
            {t('viva.noVoice', runLang)}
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
                  {right && <span className="opt-mark">{t('viva.correct', runLang)}</span>}
                  {wrong && <span className="opt-mark">{t('viva.wrong', runLang)}</span>}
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
          {answered ? t(last ? 'viva.done' : 'viva.next', runLang) : t('viva.pick', runLang)}
        </button>
      </div>
    </main>
  );
}
