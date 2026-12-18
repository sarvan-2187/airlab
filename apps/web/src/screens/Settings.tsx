import { useEffect, useId, useState } from 'react';
import { t } from '@airlab/content';
import { describeDevice, detectTier, suggestModel } from '@airlab/ai';
import type { DeviceInfo } from '@airlab/ai';
import type { Lang, StringKey, TierReport } from '@airlab/contracts';
import { resetTour } from '../components/Tour';
import { THEME_PREFS, loadTheme, matchBrowserBars, saveTheme } from '../state/theme';
import type { ThemePref } from '../state/theme';
import { Band } from '../components/Band';
import { Icon } from '../components/Icon';
import { AI_PREFS, CHIP } from '../state/ai';
import type { AiPref } from '../state/ai';
import { LANGS } from '../state/settings';

type Props = {
  lang: Lang;
  pref: AiPref;
  onChange(pref: AiPref): void;
  /** The language the app starts in: viva, voice and record. */
  onLang(lang: Lang): void;
  onBack(): void;
};

const PREF_LABEL: Record<AiPref, StringKey> = { auto: 'settings.aiAuto', lite: 'ai.chipLite', basic: 'ai.chipBasic' };

const MODEL_LABEL = { full: 'device.modelFull', lite: 'device.modelLite', none: 'device.modelNone' } as const;

/** What the phone reports (RAM, cores, GPU) and the AI model that suggests. */
function YourPhone({ lang }: { lang: Lang }) {
  const [device, setDevice] = useState<DeviceInfo | null>(null);
  useEffect(() => {
    let alive = true;
    describeDevice()
      .then((d) => alive && setDevice(d))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  if (!device) return null;
  const suggestion = suggestModel(device);
  const unknown = t('device.unknown', lang);
  return (
    <section className="scard">
      <h2 className="section-title">{t('device.title', lang)}</h2>
      <table className="obs">
        <tbody>
          <tr>
            <th scope="row">{t('device.ram', lang)}</th>
            <td>
              {device.ramGb === null ? unknown : `${device.ramGb} GB${device.ramGb >= 8 ? ` ${t('device.orMore', lang)}` : ''}`}
            </td>
          </tr>
          <tr>
            <th scope="row">{t('device.cores', lang)}</th>
            <td>{device.cores ?? unknown}</td>
          </tr>
          <tr>
            <th scope="row">{t('device.gpu', lang)}</th>
            <td className="wrap">{device.webgpu ? (device.gpu ?? unknown) : t('device.noGpu', lang)}</td>
          </tr>
          <tr>
            <th scope="row">{t('device.suggested', lang)}</th>
            <td>{t(MODEL_LABEL[suggestion.model], lang)}</td>
          </tr>
        </tbody>
      </table>
      <p className="note">{t('device.note', lang)}</p>
      <p className="diag-line">{suggestion.reason}</p>
    </section>
  );
}

/** Settings: the AI level. Automatic uses what the phone check found; the student can force Lite or Basic. */
export function Settings({ lang, pref, onChange, onLang, onBack }: Props) {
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
    <main className="screen" lang={lang}>
      <Band heightPx={220} />
      <header className="topbar">
        <button type="button" className="round" onClick={onBack} aria-label={t('common.back', lang)}>
          <Icon name="back" className="" />
        </button>
      </header>
      <h1 className="screen-title">{t('settings.title', lang)}</h1>

      <LangPicker lang={lang} onLang={onLang} />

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

      {report?.tokensPerSec !== undefined && <p className="diag-line">{report.reason}</p>}

      <ThemePicker lang={lang} />

      <YourPhone lang={lang} />

      <section className="scard">
        <button
          type="button"
          className="btn btn-secondary btn-block"
          onClick={() => {
            resetTour();
            onBack();
          }}
        >
          {t('tour.replay', lang)}
        </button>
      </section>
    </main>
  );
}

function LangPicker({ lang, onLang }: { lang: Lang; onLang(l: Lang): void }) {
  const hintId = useId();
  return (
    <fieldset className="choice-group" aria-describedby={hintId}>
      <legend className="field-label">{t('settings.langLabel', lang)}</legend>
      <p id={hintId} className="field-hint">
        {t('settings.langHint', lang)}
      </p>
      <div className="choices choices-stack">
        {LANGS.map((l) => (
          <label key={l} className="choice" lang={l}>
            <input type="radio" name="prefLang" value={l} checked={lang === l} onChange={() => onLang(l)} />
            <span>{t(`lang.${l}`, l)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const THEME_LABEL: Record<ThemePref, StringKey> = {
  auto: 'settings.themeAuto',
  light: 'settings.themeLight',
  dark: 'settings.themeDark',
};

function ThemePicker({ lang }: { lang: Lang }) {
  const [theme, setTheme] = useState<ThemePref>(loadTheme);
  return (
    <fieldset className="choice-group">
      <legend className="field-label">{t('settings.themeLabel', lang)}</legend>
      <div className="choices choices-stack">
        {THEME_PREFS.map((p) => (
          <label key={p} className="choice">
            <input
              type="radio"
              name="theme"
              value={p}
              checked={theme === p}
              onChange={() => {
                saveTheme(p);
                matchBrowserBars();
                setTheme(p);
              }}
            />
            <span>{t(THEME_LABEL[p], lang)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
