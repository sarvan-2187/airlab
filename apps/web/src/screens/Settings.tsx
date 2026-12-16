import { useEffect, useId, useState } from 'react';
import { t } from '@airlab/content';
import { detectTier } from '@airlab/ai';
import type { Lang, StringKey, TierReport } from '@airlab/contracts';
import { Icon } from '../components/Icon';
import { AI_PREFS, CHIP } from '../state/ai';
import type { AiPref } from '../state/ai';

type Props = {
  lang: Lang;
  pref: AiPref;
  onChange(pref: AiPref): void;
  onBack(): void;
};

const PREF_LABEL: Record<AiPref, StringKey> = { auto: 'settings.aiAuto', lite: 'ai.chipLite', basic: 'ai.chipBasic' };

/** Settings: the AI level. Automatic uses what the phone check found; the student can force Lite or Basic. */
export function Settings({ lang, pref, onChange, onBack }: Props) {
  const [report, setReport] = useState<TierReport | null>(null);
  const hintId = useId();

  // Shows what the phone check found. It was started at launch and is cached, so this rarely waits.
  useEffect(() => {
    let alive = true;
    detectTier()
      .then((r) => alive && setReport(r))
      .catch(() => alive && setReport({ tier: 'basic', reason: 'check failed' }));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <main className="page" lang={lang}>
      <header className="page-head">
        <div className="topline">
          <button type="button" className="btn btn-quiet" onClick={onBack}>
            <Icon name="back" />
            {t('common.back', lang)}
          </button>
        </div>
        <h1 className="title">{t('settings.title', lang)}</h1>
      </header>

      <fieldset className="choice-group" aria-describedby={hintId}>
        <legend className="field-label">{t('settings.aiLabel', lang)}</legend>
        <p id={hintId} className="field-hint">
          {t('settings.aiHint', lang)}
        </p>
        <div className="choices choices-stack">
          {AI_PREFS.map((p) => (
            <label key={p} className="choice">
              <input type="radio" name="aiPref" value={p} checked={pref === p} onChange={() => onChange(p)} />
              <span>
                {t(PREF_LABEL[p], lang)}
                {p === 'auto' && (
                  <span className="choice-detail" aria-live="polite">
                    {report ? t(CHIP[report.tier], lang) : t('common.loading', lang)}
                  </span>
                )}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {report && <p className="diag-line">{report.reason}</p>}
    </main>
  );
}
