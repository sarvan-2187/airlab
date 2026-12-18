import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { springT, t } from '@airlab/content';
import type { AiTier, Lang } from '@airlab/contracts';
import { STRONG_RELEASE_DEG, WIDE_RELEASE_DEG } from '@airlab/physics';
import { DEMO_LENGTH_M, DEMO_MAX_DEG, DEMO_MIN_DEG, DEMO_RELEASE_DEG } from '../camera/demoPendulum';
import { AiDownload } from '../components/AiDownload';
import { Band } from '../components/Band';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { Tour, tourSeen } from '../components/Tour';
import { CHIP, tierFor } from '../state/ai';
import type { AiPref } from '../state/ai';
import { listRuns } from '../state/db';
import type { SavedRun } from '../state/db';
import { DEFAULT_MASS_G, MASS_MAX_G, MASS_MIN_G, SPRING_MASS_MAX_G, parseLengthM } from '../state/settings';
import type { Experiment, Settings } from '../state/settings';


type Props = {
  initial: Partial<Settings>;
  onContinue(settings: Settings): void;
  onSettings(): void;
  /** Opens the newest saved run from the Last run card. */
  onOpenRun(run: SavedRun): void;
  aiPref: AiPref;
};


function zone(deg: number): 'good' | 'wide' | 'tooWide' {
  if (deg <= WIDE_RELEASE_DEG) return 'good';
  return deg <= STRONG_RELEASE_DEG ? 'wide' : 'tooWide';
}

/** The tier chip in the corner: what the phone check picked for this setting. */
function useTier(pref: AiPref): AiTier | null {
  const [tier, setTier] = useState<AiTier | null>(null);
  useEffect(() => {
    let alive = true;
    tierFor(pref)
      .then((x) => alive && setTier(x))
      .catch(() => alive && setTier('basic'));
    return () => {
      alive = false;
    };
  }, [pref]);
  return tier;
}

/** The newest saved pendulum run, for the Last run card; null until read or when there is none. */
function useLastRun(): SavedRun | null {
  const [last, setLast] = useState<SavedRun | null>(null);
  useEffect(() => {
    let alive = true;
    listRuns()
      .then((all) => alive && setLast(all[0] ?? null))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  return last;
}

/** The main mistake of a saved run in a few words, or Clean. */
function lastVerdict(r: SavedRun, lang: Lang): string {
  const main = r.result.mistakes[0];
  if (!main) return t('runs.clean', lang);
  const title = t(`mistake.${main.id}.title`, lang);
  return main.id === 'wide_release' ? `${title} ${Math.round(main.value)}°` : title;
}

const EXP_ICON = {
  pendulum: (
    <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path d="M6 5h28M20 5l6 18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="27" cy="27" r="5" fill="#ff7a1a" />
    </svg>
  ),
  spring: (
    <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path d="M10 5h20M20 5v3l-6 2 12 3-12 3 12 3-6 2v2" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="14" y="26" width="12" height="10" rx="2" fill="#ff7a1a" />
    </svg>
  ),
};

/** A whole number of grams with − and + buttons; typing is clamped to the range on blur. */
function GramStepper(p: { label: string; hint: string; value: number; min: number; max: number; step: number; onChange(v: number): void }) {
  const id = useId();
  const hintId = useId();
  const [text, setText] = useState<string | null>(null); // what is being typed; null shows the value
  const clamp = (v: number) => Math.min(p.max, Math.max(p.min, Math.round(v)));
  const commit = (v: number) => {
    p.onChange(clamp(Number.isFinite(v) ? v : p.value));
    setText(null);
  };
  return (
    <div className="row">
      <label className="row-label" htmlFor={id}>
        {p.label}
        <small id={hintId}>{p.hint}</small>
      </label>
      <div className="stepper">
        <button type="button" aria-label={`${p.label} −${p.step}`} onClick={() => commit(p.value - p.step)}>
          −
        </button>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="done"
          value={text ?? String(p.value)}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => text !== null && commit(text.trim() === '' ? NaN : Number(text.trim()))}
          aria-describedby={hintId}
        />
        <button type="button" aria-label={`${p.label} +${p.step}`} onClick={() => commit(p.value + p.step)}>
          +
        </button>
      </div>
    </div>
  );
}

export function Setup({ initial, onContinue, onSettings, onOpenRun, aiPref }: Props) {
  const last = useLastRun();
  const [lengthText, setLengthText] = useState(initial.lengthM !== undefined ? initial.lengthM.toFixed(2) : '1.00');
  // The language is set in Settings; the Lab only reads it.
  const lang: Lang = initial.lang ?? 'en';
  const [demo, setDemo] = useState(false);
  const [demoDeg, setDemoDeg] = useState(DEMO_RELEASE_DEG.wide);
  const [showError, setShowError] = useState(false);
  const [touring, setTouring] = useState(() => !tourSeen());
  const tier = useTier(aiPref);
  const inputRef = useRef<HTMLInputElement>(null);
  const lengthId = useId();
  const subId = useId();
  const errorId = useId();
  const angleId = useId();
  const angleHintId = useId();
  const [experiment, setExperiment] = useState<Experiment>(initial.experiment ?? 'pendulum');
  const [massG, setMassG] = useState(initial.massG ?? DEFAULT_MASS_G);
  const [springMassG, setSpringMassG] = useState(initial.springMassG ?? 0);
  const spring = experiment === 'spring';
  const springSettings = { experiment, massG, springMassG } as const;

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
    if (spring) {
      const lengthM = parseLengthM(lengthText) ?? 1;
      onContinue({ lengthM, lang, ...springSettings, ...(demo ? { demo: 'careful' as const } : {}) });
      return;
    }
    if (demo) {
      onContinue({ lengthM: DEMO_LENGTH_M, lang, demo: demoDeg > WIDE_RELEASE_DEG ? 'wide' : 'careful', demoDeg });
      return;
    }
    const lengthM = parseLengthM(lengthText);
    if (lengthM === null) {
      setShowError(true);
      inputRef.current?.focus();
      return;
    }
    onContinue({ lengthM, lang });
  }


  return (
    <main className="lab lab-home" lang={lang}>
      <Band heightPx={330} />
      <form className="lab-inner" onSubmit={submit} noValidate>
        <header className="topbar">
          <h1 className="brand">
            <Logo />
            {t('app.name', lang)}
          </h1>
          <span className="topbar-end">
            {tier && (
              <button type="button" className="pill" onClick={onSettings} aria-label={`${t(CHIP[tier], lang)}, ${t('settings.open', lang)}`}>
                <span className="dot" aria-hidden="true" />
                {t(CHIP[tier], lang)}
              </button>
            )}
            <button type="button" className="round" onClick={onSettings} aria-label={t('settings.open', lang)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden="true" focusable="false">
                <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
                <circle cx="16" cy="7" r="2" />
                <circle cx="10" cy="17" r="2" />
              </svg>
            </button>
          </span>
        </header>

        {touring && <Tour lang={lang} onClose={() => setTouring(false)} />}
        <AiDownload lang={lang} enabled={aiPref !== 'basic'} />


        <fieldset className="field-stack lab-exp">
          <legend className="lab-title">{t('setup.experimentTitle', lang)}</legend>
          <div className="exp-cards">
              {(['pendulum', 'spring'] as const).map((x) => (
                <label key={x} className="exp-card">
                  <input type="radio" name="experiment" value={x} checked={experiment === x} onChange={() => setExperiment(x)} />
                  {EXP_ICON[x]}
                  <span className="exp-tick" aria-hidden="true">
                    <Icon name="check" className="" />
                  </span>
                  <b>{springT(x === 'pendulum' ? 'exp.pendulum' : 'exp.spring')}</b>
                  <small>{t(x === 'pendulum' ? 'setup.findG' : 'setup.findK', lang)}</small>
                </label>
              ))}
          </div>
          <p className="lab-more">{t('setup.moreSoon', lang)}</p>
        </fieldset>

        <section className="sheet lab-card">
          {spring ? (
            <>
              <GramStepper label={springT('spring.mass')} hint={springT('spring.massHint')} value={massG} min={MASS_MIN_G} max={MASS_MAX_G} step={10} onChange={setMassG} />
              <GramStepper label={springT('spring.springMass')} hint={springT('spring.springMassHint')} value={springMassG} min={0} max={SPRING_MASS_MAX_G} step={5} onChange={setSpringMassG} />
            </>
          ) : (
          <>
          <div className="row">
            <label className="row-label" htmlFor={lengthId}>
              {t('setup.lengthLabel', lang)}
              <small id={subId}>{t('setup.lengthShort', lang)}</small>
            </label>
            <div className="stepper">
              <button type="button" aria-label={t('setup.lengthLess', lang)} disabled={demo} onClick={() => nudge(-0.01)}>
                −
              </button>
              <input
                ref={inputRef}
                id={lengthId}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                enterKeyHint="done"
                value={demo ? DEMO_LENGTH_M.toFixed(2) : lengthText}
                readOnly={demo}
                onChange={(e) => {
                  setLengthText(e.target.value);
                  setShowError(false);
                }}
                aria-invalid={showError}
                aria-describedby={showError ? `${subId} ${errorId}` : subId}
              />
              <button type="button" aria-label={t('setup.lengthMore', lang)} disabled={demo} onClick={() => nudge(0.01)}>
                +
              </button>
            </div>
          </div>
          {showError && (
            <p id={errorId} className="field-error" role="alert">
              <Icon name="alert" />
              {t('setup.lengthError', lang)}
            </p>
          )}
          </>
          )}

          {demo && !spring && (
            <div className="field-stack">
              <div className="angle-row">
                <label className="row-label" htmlFor={angleId}>
                  {t('gauge.label', lang)}
                </label>
                <span className="angle-value" aria-hidden="true">
                  {demoDeg}°
                </span>
              </div>
              <input
                id={angleId}
                className="slider"
                type="range"
                min={DEMO_MIN_DEG}
                max={DEMO_MAX_DEG}
                step={1}
                value={demoDeg}
                onChange={(e) => setDemoDeg(Number(e.target.value))}
                aria-valuetext={`${demoDeg}°`}
                aria-describedby={angleHintId}
              />
              <p id={angleHintId} className={`angle-note angle-${zone(demoDeg)}`} aria-live="polite">
                {t(`gauge.${zone(demoDeg)}`, lang)}
              </p>
            </div>
          )}

          <p className="lab-hint">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true" focusable="false">
              <rect x="7" y="3" width="10" height="18" rx="2.5" />
              <path d="M11 18h2" />
            </svg>
            {spring ? springT('spring.labHint') : t(demo ? 'demo.hint' : 'setup.placementHint', lang)}
          </p>
        </section>

        {last && (
          <button type="button" className="sheet last-run" onClick={() => onOpenRun(last)}>
            <span>
              <small>
                {t('setup.lastRun', lang)} · {new Date(last.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </small>
              <b>
                {last.result.cycles > 0 ? `g ${last.result.gCorrected.toFixed(2)} m/s²` : '–'} · {lastVerdict(last, lang)}
              </b>
            </span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        )}

<div className="dock lab-dock">
          <button type="submit" className="btn btn-primary btn-block">
            {t('setup.findPoints', lang)}
          </button>
          <button type="button" className="link-btn lab-demo" aria-pressed={demo} onClick={() => setDemo((d) => !d)}>
            {t(demo ? 'setup.useCamera' : 'setup.tryDemo', lang)}
          </button>
        </div>
      </form>
    </main>
  );
}
