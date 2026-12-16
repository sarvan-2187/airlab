import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { t } from '@airlab/content';
import type { Lang } from '@airlab/contracts';
import { LANGS, parseLengthM } from '../state/settings';
import type { Settings } from '../state/settings';

type Props = {
  initial: Partial<Settings>;
  onContinue(settings: Settings): void;
};

export function Setup({ initial, onContinue }: Props) {
  const [lengthText, setLengthText] = useState(initial.lengthM !== undefined ? String(initial.lengthM) : '');
  const [lang, setLang] = useState<Lang>(initial.lang ?? 'en');
  const [showError, setShowError] = useState(false);
  const lengthId = useId();
  const hintId = useId();
  const errorId = useId();
  const langId = useId();

  function submit(e: FormEvent) {
    e.preventDefault();
    const lengthM = parseLengthM(lengthText);
    if (lengthM === null) {
      setShowError(true);
      return;
    }
    onContinue({ lengthM, lang });
  }

  return (
    <main>
      <h1>{t('setup.title', lang)}</h1>
      <form onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor={lengthId}>{t('setup.lengthLabel', lang)}</label>
          <input
            id={lengthId}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={lengthText}
            onChange={(e) => {
              setLengthText(e.target.value);
              setShowError(false);
            }}
            aria-invalid={showError}
            aria-describedby={showError ? `${hintId} ${errorId}` : hintId}
          />
          <p id={hintId} className="hint">
            {t('setup.lengthHint', lang)}
          </p>
          {showError && (
            <p id={errorId} className="error" role="alert">
              {t('setup.lengthError', lang)}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor={langId}>{t('setup.languageLabel', lang)}</label>
          <select id={langId} value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            {LANGS.map((l) => (
              <option key={l} value={l}>
                {t(`lang.${l}`, lang)}
              </option>
            ))}
          </select>
        </div>

        <p>{t('setup.placementHint', lang)}</p>
        <button type="submit">{t('setup.continue', lang)}</button>
      </form>
    </main>
  );
}
