import { useEffect, useId, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { springT, t } from '@airlab/content';
import type { AiTier, Lang, StringKey } from '@airlab/contracts';
import { STRONG_RELEASE_DEG, WIDE_RELEASE_DEG } from '@airlab/physics';
import { DEMO_LENGTH_M, DEMO_MAX_DEG, DEMO_MIN_DEG, DEMO_RELEASE_DEG } from '../camera/demoPendulum';
import { AiDownload } from '../components/AiDownload';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { Tour, tourSeen } from '../components/Tour';
import { CHIP, tierFor } from '../state/ai';
import type { AiPref } from '../state/ai';
import { DEFAULT_MASS_G, LANGS, MASS_MAX_G, MASS_MIN_G, SPRING_MASS_MAX_G, parseLengthM } from '../state/settings';
import type { Experiment, Settings } from '../state/settings';

type Source = 'camera' | 'demo' | 'video';

type Props = {
  initial: Partial<Settings>;
  /** video: a recorded swing the student picked instead of the camera. */
  onContinue(settings: Settings, video?: File): void;
  onSettings(): void;
  /** Opens the L–T² graph from saved runs. */
  onGraph(): void;
  aiPref: AiPref;
};

const SOURCES: ReadonlyArray<[Source, StringKey]> = [
  ['camera', 'setup.sourceCamera'],
  ['demo', 'setup.sourceDemo'],
  ['video', 'setup.sourceVideo'],
];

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

/** The pendulum above the sheet: a rail, a string and a taped bob, in the theme's colours. */
function LabScene({ spring }: { spring: boolean }) {
  if (spring) {
    // A coil from the rail to a mass, with the up and down it will move.
    const coil = Array.from({ length: 12 }, (_, i) => `L${i % 2 ? 183 : 207} ${40 + i * 9 + 4.5}`).join(' ');
    return (
      <svg className="lab-scene" viewBox="0 0 390 230" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <rect x="60" y="14" width="270" height="12" rx="6" fill="var(--scene-rail)" />
        <path d={`M195 26 L195 36 ${coil} L195 152 L195 162`} fill="none" stroke="var(--scene-string)" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="195" cy="26" r="4" fill="var(--scene-string)" />
        <path d="M244 150v52M236 160l8-10 8 10M236 192l8 10 8-10" fill="none" stroke="var(--scene-arc)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="195" cy="179" r="17" fill="#ff7a1a" />
        <circle cx="189" cy="173" r="5" fill="#ffd2a8" opacity="0.7" />
      </svg>
    );
  }
  return (
    <svg className="lab-scene" viewBox="0 0 390 230" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <rect x="60" y="14" width="270" height="12" rx="6" fill="var(--scene-rail)" />
      <path d="M136 190a160 160 0 0 0 118 0" fill="none" stroke="var(--scene-arc)" strokeWidth="2" strokeDasharray="4 8" />
      <path d="M195 26 224 172" stroke="var(--scene-string)" strokeWidth="2" />
      <circle cx="195" cy="26" r="4" fill="var(--scene-string)" />
      <circle cx="227" cy="189" r="17" fill="#ff7a1a" />
      <circle cx="221" cy="183" r="5" fill="#ffd2a8" opacity="0.7" />
    </svg>
  );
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

export function Setup({ initial, onContinue, onSettings, onGraph, aiPref }: Props) {
  const [lengthText, setLengthText] = useState(initial.lengthM !== undefined ? initial.lengthM.toFixed(2) : '1.00');
  const [lang, setLang] = useState<Lang>(initial.lang ?? 'en');
  const [source, setSource] = useState<Source>('camera');
  const [demoDeg, setDemoDeg] = useState(DEMO_RELEASE_DEG.wide);
  const [showError, setShowError] = useState(false);
  const [touring, setTouring] = useState(() => !tourSeen());
  const tier = useTier(aiPref);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const lengthId = useId();
  const subId = useId();
  const errorId = useId();
  const angleId = useId();
  const angleHintId = useId();
  const demo = source === 'demo';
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
      if (source === 'video') fileRef.current?.click();
      else onContinue({ lengthM, lang, ...springSettings, ...(demo ? { demo: 'careful' as const } : {}) });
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
    if (source === 'video') fileRef.current?.click();
    else onContinue({ lengthM, lang });
  }

  function onPickVideo(ev: ChangeEvent<HTMLInputElement>) {
    const file = ev.currentTarget.files?.[0];
    ev.currentTarget.value = '';
    const lengthM = parseLengthM(lengthText);
    if (file && spring) onContinue({ lengthM: lengthM ?? 1, lang, ...springSettings }, file);
    else if (file && lengthM !== null) onContinue({ lengthM, lang }, file);
  }

  return (
    <main className="lab" lang={lang}>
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

        <div className="lab-spacer">
          <LabScene spring={spring} />
          <p className="hint">{spring ? springT('spring.labHint') : t(demo ? 'demo.hint' : 'setup.placementHint', lang)}</p>
        </div>

        <section className="sheet">
          <fieldset className="field-stack">
            <legend className="label">{springT('exp.label')}</legend>
            <div className="seg">
              {(['pendulum', 'spring'] as const).map((x) => (
                <label key={x}>
                  <input type="radio" name="experiment" value={x} checked={experiment === x} onChange={() => setExperiment(x)} />
                  {springT(x === 'pendulum' ? 'exp.pendulum' : 'exp.spring')}
                </label>
              ))}
            </div>
          </fieldset>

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

          <fieldset className="field-stack">
            <legend className="label">{t('setup.languageLabel', lang)}</legend>
            <div className="seg">
              {LANGS.map((l) => (
                <label key={l} lang={l}>
                  <input type="radio" name="lang" value={l} checked={lang === l} onChange={() => setLang(l)} />
                  {t(`lang.${l}`, l)}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="field-stack">
            <legend className="label">{t('setup.sourceLabel', lang)}</legend>
            <div className="seg">
              {SOURCES.map(([s, key]) => (
                <label key={s}>
                  <input type="radio" name="source" value={s} checked={source === s} onChange={() => setSource(s)} />
                  {t(key, lang)}
                </label>
              ))}
            </div>
          </fieldset>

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
        </section>

        {!spring && (
          <button type="button" className="link-btn graph-open" onClick={onGraph}>
            {t('graph.open', lang)}
          </button>
        )}

        <input ref={fileRef} type="file" accept="video/mp4" hidden onChange={onPickVideo} />
        <div className="dock">
          <button type="submit" className="btn btn-primary btn-block">
            {t(source === 'video' ? 'setup.sourceVideo' : 'setup.findPoints', lang)}
          </button>
        </div>
      </form>
    </main>
  );
}
