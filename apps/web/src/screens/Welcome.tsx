import { useLayoutEffect, useRef, useState } from 'react';
import { labT, professorName, t } from '@airlab/content';
import type { Lang } from '@airlab/contracts';
import { Logo } from '../components/Logo';
import { Icon } from '../components/Icon';
import { LANGS } from '../state/settings';
import { DETAILS } from '../state/detail';
import { THEME_PREFS, applyTheme, loadTheme, matchBrowserBars } from '../state/theme';
import { feedbackOptions, getPreferences, savePreferences } from '../state/welcome';
import './welcome.css';

const steps = ['language', 'look', 'feedback'] as const;
const labels = { coachVoice: 'voice', tickSound: 'sound', tickBuzz: 'vibration' } as const;

function Teacher({ lang }: { lang: Lang }) {
  return (
    <div className="welcome-teacher">
      <div aria-live="polite">
        <strong lang={lang}>{labT(`welcome.hello.${lang}`)}</strong>
        <p>{labT('welcome.teacher')}</p>
        <b>{professorName(lang)}</b>
      </div>
      <img key={lang} alt="" src={`${import.meta.env.BASE_URL}professors/${lang}/pose-1.webp`}
        onError={e => { e.currentTarget.hidden = true; }} />
    </div>
  );
}

function Check() {
  return <span className="welcome-check"><Icon name="check" /></span>;
}

function Preview({ theme }: { theme: string }) {
  return (
    <svg className={`welcome-preview is-${theme}`} aria-hidden="true" viewBox="0 0 88 72">
      <rect width="88" height="72" rx="11" fill="currentColor" />
      <rect x="8" y="8" width="72" height="42" rx="7" fill="var(--scene)" />
      <path d="M24 15h40M44 15l10 21" stroke="var(--line)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="54" cy="36" r="6" fill="#ff9c45" />
      <path d="M13 60h26m10 0h26" stroke="var(--line)" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

type Props = { lang: Lang; replay: boolean; onExit(language?: Lang): void };

export function Welcome({ lang, replay, onExit }: Props) {
  const [choice, setChoice] = useState(lang);
  const [prefs, setPrefs] = useState(getPreferences);
  const [index, setIndex] = useState(0);
  const step = steps[index]!;
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [index]);
  useLayoutEffect(() => {
    applyTheme(prefs.theme);
    matchBrowserBars();
    return () => applyTheme(loadTheme());
  }, [prefs.theme]);

  function next() {
    if (index + 1 < steps.length) {
      setIndex(index + 1);
      return;
    }
    savePreferences(prefs);
    onExit(choice);
  }

  return (
    <main className="welcome" lang="en">
      <header>
        <span><Logo size={34} />{t('app.name')}</span>
        <button className="btn btn-quiet" type="button" onClick={() => onExit()}>
          {replay ? labT('welcome.cancel') : t('tour.skip')}
        </button>
      </header>
      <div className="welcome-progress" aria-hidden="true">
        {steps.map((s, i) => <span key={s} className={i <= index ? 'filled' : ''} />)}
      </div>
      <section className="welcome-panel" key={step} aria-labelledby="welcome-title">
        {step === 'language' && <Teacher lang={choice} />}
        <h1 id="welcome-title" ref={heading} tabIndex={-1}>
          <span className="visually-hidden">{t('tour.step')} {index + 1} / {steps.length}. </span>
          {labT(`welcome.${step}`)}
        </h1>
        <p>{labT(`welcome.${step}Hint`)}</p>
        {step === 'language' && (
          <div className="welcome-options" role="group" aria-labelledby="welcome-title">
            {LANGS.map(l => (
              <button type="button" key={l} aria-pressed={choice === l} onClick={() => setChoice(l)}>
                <b lang={l}>{t(`lang.${l}`, l)}</b>
                {l !== 'en' && <small>{labT(`welcome.name.${l}`)}</small>}
                <Check />
              </button>
            ))}
          </div>
        )}
        {step === 'look' && <>
          <div className="welcome-themes" role="group" aria-label={t('settings.themeLabel')}>
            {THEME_PREFS.map(theme => (
              <button type="button" key={theme} aria-pressed={prefs.theme === theme}
                onClick={() => setPrefs({ ...prefs, theme })}>
                <Preview theme={theme} />
                {theme === 'auto' ? labT('welcome.auto') : t(theme === 'light' ? 'settings.themeLight' : 'settings.themeDark')}
              </button>
            ))}
          </div>
          <h2 id="welcome-detail">{t('settings.detailLabel')}</h2>
          <div className="welcome-options" role="group" aria-labelledby="welcome-detail">
            {DETAILS.map(detail => (
              <button type="button" key={detail} aria-pressed={prefs.detail === detail}
                onClick={() => setPrefs({ ...prefs, detail })}>
                <span><b>{t(detail === 'simple' ? 'settings.detailSimple' : 'settings.detailFull')}</b>
                  <small>{labT(`welcome.${detail}`)}</small></span>
                <Check />
              </button>
            ))}
          </div>
        </>}
        {step === 'feedback' && <>
          <div className="welcome-options">
            {feedbackOptions.map(k => (
              <label key={k}>
                <span><b>{labT(`welcome.${labels[k]}`)}</b><small>{labT(`welcome.${k}`)}</small></span>
                <input type="checkbox" role="switch" className="switch" checked={prefs[k]}
                  onChange={e => setPrefs({ ...prefs, [k]: e.target.checked })} />
              </label>
            ))}
          </div>
          <aside><Icon name="info" />{labT('welcome.offline')}</aside>
        </>}
      </section>
      <footer>
        {index > 0 && <button className="btn btn-secondary" type="button" onClick={() => setIndex(index - 1)}>
          {t('common.back')}
        </button>}
        <button className="btn btn-primary" type="button" onClick={next}>
          {step !== 'feedback' ? labT('welcome.continue') : labT(replay ? 'welcome.save' : 'welcome.start')}
          <Icon name="back" />
        </button>
      </footer>
    </main>
  );
}
