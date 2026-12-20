import { ProfessorGuide } from '../components/exp/ProfessorGuide';
import { useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { experimentTitle, labT, springT, t } from '@airlab/content';
import type { Lang } from '@airlab/contracts';
import { STRONG_RELEASE_DEG, WIDE_RELEASE_DEG } from '@airlab/physics';
import { DEMO_LENGTH_M, DEMO_MAX_DEG, DEMO_MIN_DEG, DEMO_RELEASE_DEG } from '../camera/demoPendulum';
import { Band } from '../components/Band';
import { Icon } from '../components/Icon';
import { Tour, tourSeen } from '../components/Tour';
import { ExpIcon } from '../components/exp/ExpIcon';
import { LastRunCard, useLastRun } from '../components/exp/LastRunCard';
import type { SavedRun } from '../state/db';
import { DEFAULT_MASS_G, MASS_MAX_G, MASS_MIN_G, SPRING_MASS_MAX_G, parseLengthM } from '../state/settings';
import type { Experiment, Settings } from '../state/settings';


type Props = {
  /** Picked on the Lab home. */
  experiment: Experiment;
  initial: Partial<Settings>;
  onContinue(settings: Settings): void;
  onSettings(): void;
  /** Opens the newest saved run from the Last run card. */
  onOpenRun(run: SavedRun): void;
  /** Back to the Lab home. */
  onBack(): void;
};


function zone(deg: number): 'good' | 'wide' | 'tooWide' {
  if (deg <= WIDE_RELEASE_DEG) return 'good';
  return deg <= STRONG_RELEASE_DEG ? 'wide' : 'tooWide';
}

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

export function Setup({ experiment, initial, onContinue, onSettings, onOpenRun, onBack }: Props) {
  const last = useLastRun();
  const [lengthText, setLengthText] = useState(initial.lengthM !== undefined ? initial.lengthM.toFixed(2) : '1.00');
  // The language is set in Settings; the Lab only reads it.
  const lang: Lang = initial.lang ?? 'en';
  const [demo, setDemo] = useState(false);
  const [demoDeg, setDemoDeg] = useState(DEMO_RELEASE_DEG.wide);
  const [showError, setShowError] = useState(false);
  const [touring, setTouring] = useState(() => !tourSeen());
  const inputRef = useRef<HTMLInputElement>(null);
  const lengthId = useId();
  const subId = useId();
  const errorId = useId();
  const angleId = useId();
  const angleHintId = useId();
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
          <button type="button" className="round" onClick={onBack} aria-label={labT('lab.back')}>
            <Icon name="back" className="" />
          </button>
          <button type="button" className="round" onClick={onSettings} aria-label={t('settings.open', lang)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden="true" focusable="false">
              <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
              <circle cx="16" cy="7" r="2" />
              <circle cx="10" cy="17" r="2" />
            </svg>
          </button>
        </header>

        <div className="exp-head">
          <span className="exp-head-icon">
            <ExpIcon id={experiment} />
          </span>
          <span>
            <h1 className="lab-title">{experimentTitle(experiment)}</h1>
            <p className="lab-sub">{labT(spring ? 'exp.spring.setup' : 'exp.pendulum.setup')}</p>
          </span>
        </div>

        <ProfessorGuide id={experiment} lang={lang} />
        {touring && <Tour lang={lang} onClose={() => setTouring(false)} />}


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

        {last && !spring && <LastRunCard run={last} lang={lang} label={t('setup.lastRun', lang)} onOpen={onOpenRun} />}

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
