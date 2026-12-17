import { useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { t } from '@airlab/content';
import type { Lang } from '@airlab/contracts';
import { DEMO_LENGTH_M } from '../camera/demoPendulum';
import type { DemoKind } from '../camera/demoPendulum';
import { AiDownload } from '../components/AiDownload';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { Tour, tourSeen } from '../components/Tour';
import { LANGS, parseLengthM } from '../state/settings';
import type { Settings } from '../state/settings';

type Props = {
  initial: Partial<Settings>;
  onContinue(settings: Settings): void;
  onSettings(): void;
  /** False when the student chose Basic: then no download is offered. */
  aiEnabled: boolean;
};

const DEMOS: readonly DemoKind[] = ['wide', 'careful'];

/** A line drawing of the placement: phone on the left, about 1.5 m from the swing, facing it square on. */
function PlacementDrawing() {
  return (
    <svg viewBox="0 0 96 72" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="26" width="14" height="24" rx="3" />
      <path d="M10 30h6" />
      <path d="M28 38h36" strokeDasharray="2 4" />
      <path d="M28 38l4-3M28 38l4 3M64 38l-4-3M64 38l-4 3" />
      <path d="M62 8h30" />
      <path d="M78 8 72 46" />
      <circle cx="71.4" cy="50" r="4.5" fill="currentColor" />
    </svg>
  );
}

export function Setup({ initial, onContinue, onSettings, aiEnabled }: Props) {
  const demoId = useId();
  const [lengthText, setLengthText] = useState(initial.lengthM !== undefined ? String(initial.lengthM) : '');
  const [lang, setLang] = useState<Lang>(initial.lang ?? 'en');
  const [showError, setShowError] = useState(false);
  const [touring, setTouring] = useState(() => !tourSeen());
  const inputRef = useRef<HTMLInputElement>(null);
  const lengthId = useId();
  const hintId = useId();
  const errorId = useId();

  /** The stepper moves the typed length by 1 cm, starting from 1.00 m when the box is empty. */
  function nudge(deltaM: number) {
    const now = parseLengthM(lengthText) ?? 1;
    const next = Math.round((now + deltaM) * 100) / 100;
    if (parseLengthM(String(next)) === null) return;
    setLengthText(next.toFixed(2));
    setShowError(false);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const lengthM = parseLengthM(lengthText);
    if (lengthM === null) {
      setShowError(true);
      inputRef.current?.focus();
      return;
    }
    onContinue({ lengthM, lang });
  }

  return (
    <main className="page" lang={lang}>
      <header className="page-head">
        <div className="topline">
          <span className="brand">
            <Logo />
            {t('app.name', lang)}
          </span>
          <button type="button" className="icon-btn" onClick={onSettings} aria-label={t('settings.open', lang)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden="true" focusable="false">
              <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
              <circle cx="16" cy="7" r="2" />
              <circle cx="10" cy="17" r="2" />
            </svg>
          </button>
        </div>
        <h1 className="title">{t('setup.title', lang)}</h1>
      </header>

      {touring && <Tour lang={lang} onClose={() => setTouring(false)} />}
      <AiDownload lang={lang} enabled={aiEnabled} />

      <form className="setup-form" onSubmit={submit} noValidate>
        <div className="field">
          <label className="field-label" htmlFor={lengthId}>
            {t('setup.lengthLabel', lang)}
          </label>
          <p id={hintId} className="field-hint">
            {t('setup.lengthHint', lang)}
          </p>
          <div className="stepper">
            <button type="button" className="step" aria-label={t('setup.lengthLess', lang)} onClick={() => nudge(-0.01)}>
              −
            </button>
            <div className="input-wrap">
              <input
                ref={inputRef}
                id={lengthId}
                className="input"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                enterKeyHint="next"
                value={lengthText}
                onChange={(e) => {
                  setLengthText(e.target.value);
                  setShowError(false);
                }}
                aria-invalid={showError}
                aria-describedby={showError ? `${hintId} ${errorId}` : hintId}
              />
              <span className="input-suffix" aria-hidden="true">
                m
              </span>
            </div>
            <button type="button" className="step" aria-label={t('setup.lengthMore', lang)} onClick={() => nudge(0.01)}>
              +
            </button>
          </div>
          {showError && (
            <p id={errorId} className="field-error" role="alert">
              <Icon name="alert" />
              {t('setup.lengthError', lang)}
            </p>
          )}
        </div>

        <fieldset className="choice-group">
          <legend className="field-label">{t('setup.languageLabel', lang)}</legend>
          <div className="choices choices-seg">
            {LANGS.map((l) => (
              <label key={l} className="choice" lang={l}>
                <input type="radio" name="lang" value={l} checked={lang === l} onChange={() => setLang(l)} />
                <span>{t(`lang.${l}`, l)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="placement">
          <PlacementDrawing />
          <p>{t('setup.placementHint', lang)}</p>
        </div>

        <section className="section" aria-labelledby={demoId}>
          <h2 id={demoId} className="field-label">
            {t('demo.heading', lang)}
          </h2>
          <p className="field-hint">{t('demo.hint', lang)}</p>
          {DEMOS.map((demo) => (
            <button
              key={demo}
              type="button"
              className="btn btn-secondary btn-block"
              onClick={() => onContinue({ lengthM: DEMO_LENGTH_M, lang, demo })}
            >
              {t(`demo.${demo}`, lang)}
            </button>
          ))}
        </section>

        <div className="dock">
          <button type="submit" className="btn btn-primary btn-block">
            {t('setup.continue', lang)}
          </button>
        </div>
      </form>

    </main>
  );
}
