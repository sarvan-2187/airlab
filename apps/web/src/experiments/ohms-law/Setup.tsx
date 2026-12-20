import { ProfessorGuide } from '../../components/exp/ProfessorGuide';
import { useState } from 'react';
import { labT, t } from '@airlab/content';
import { ohmsLawT as T } from '@airlab/content/experiments/ohms-law';
import type { Lang } from '@airlab/contracts';
import type { Material } from '@airlab/physics/experiments/ohms-law';
import { Band } from '../../components/Band';
import { ExpIcon } from '../../components/exp/ExpIcon';
import { Icon } from '../../components/Icon';
import { Notice } from '../../components/Notice';
import { LANGS } from '../../state/settings';
import { Circuit } from './Circuit';
import { MATERIALS, maxLcText, nudgeLc, readSetup, withUnit } from './wire';
import type { Run, SetupText } from './wire';
import { Stepper } from './Stepper';

type Props = {
  lang: Lang;
  onLang(lang: Lang): void;
  setup: SetupText;
  onSetup(s: SetupText): void;
  /** Readings already typed, which Start goes on with. */
  kept: number;
  onClear(): void;
  onStart(run: Run): void;
  onDemo(): void;
  onBack(): void;
};

type Box = 'lengthCm' | 'diameterMm' | 'lcI' | 'lcV';

function nudge(text: string, start: number, step: number, min: number, max: number, digits: number, by: 1 | -1): string {
  const now = text.trim() === '' ? NaN : Number(text.replace(',', '.'));
  return (Number.isFinite(now) ? Math.max(min, Math.min(max, now + by * step)) : start).toFixed(digits);
}

export function Setup({ lang, onLang, setup: s, onSetup, kept, onClear, onStart, onDemo, onBack }: Props) {
  // Errors wait until the student tries to start, then follow the typing.
  const [tried, setTried] = useState(false);
  const read = readSetup(s);
  const bad = tried && !read.ok ? read.bad : [];

  function start() {
    setTried(true);
    if (read.ok) onStart(read.run);
    else document.getElementById(`ohm-${read.bad[0]}`)?.focus();
  }

  function row(box: Box, label: string, hint: string, step: (by: 1 | -1) => string) {
    const wrong = bad.includes(box);
    return (
      <div>
        <div className="row">
          <label className="row-label" htmlFor={`ohm-${box}`}>
            {label}
            <small>{hint}</small>
          </label>
          <Stepper id={`ohm-${box}`} value={s[box]} invalid={wrong} describedBy={wrong ? `ohm-${box}-bad` : undefined} nudge={step} onChange={(text) => onSetup({ ...s, [box]: text })} />
        </div>
        {wrong && (
          <p id={`ohm-${box}-bad`} className="ohm-error" role="alert">
            {T(`bad.${box}`, 'en', { max: maxLcText(s.unit) })}
          </p>
        )}
      </div>
    );
  }

  return (
    <main className="screen" lang="en">
      <Band heightPx={300} />
      <header className="topbar">
        <button type="button" className="round" onClick={onBack} aria-label={labT('lab.back')}>
          <Icon name="back" className="" />
        </button>
      </header>
      <div className="exp-head">
        <span className="exp-head-icon">
          <ExpIcon id="ohms-law" />
        </span>
        <div>
          <h1 className="lab-title ohm-title">{T('title')}</h1>
          <p className="lab-sub">{T('line')}</p>
        </div>
      </div>

      <ProfessorGuide id="ohms-law" lang={lang} />
      <section className="gcard" aria-labelledby="ohm-need">
        <h2 id="ohm-need" className="card-title">
          {T('need.title')}
        </h2>
        <p className="text">{T('need.list')}</p>
        <p className="text">{T('need.rheostat')}</p>
        <p className="text">{T('need.home')}</p>
      </section>

      <section className="scard" aria-labelledby="ohm-circuit">
        <h2 id="ohm-circuit" className="card-title">
          {T('circuit.title')}
        </h2>
        <Circuit />
        <p className="text">{T('circuit.text')}</p>
      </section>
      <Notice kind="info">{T('honest')}</Notice>

      <section className="scard" aria-labelledby="ohm-wire">
        <h2 id="ohm-wire" className="card-title">
          {T('wire.title')}
        </h2>
        {row('lengthCm', T('wire.length'), T('wire.lengthHint'), (by) => nudge(s.lengthCm, 100, 1, 1, 2000, 1, by))}
        {row('diameterMm', T('wire.diameter'), T('wire.diameterHint'), (by) => nudge(s.diameterMm, 0.4, 0.01, 0.05, 5, 2, by))}
        <div className="ohm-pick">
          <label className="row-label" htmlFor="ohm-material">
            {T('wire.material')}
            <small id="ohm-material-hint">{T('wire.materialHint')}</small>
          </label>
          <select id="ohm-material" aria-describedby="ohm-material-hint" value={s.material} onChange={(e) => onSetup({ ...s, material: e.target.value as Material })}>
            {MATERIALS.map((m) => (
              <option key={m} value={m}>
                {T(`pick.${m}`)}
              </option>
            ))}
          </select>
        </div>
        {kept > 0 && (
          <>
            <Notice kind="info">{T('kept', 'en', { n: kept })}</Notice>
            <button type="button" className="btn btn-quiet" onClick={onClear}>
              {T('kept.clear')}
            </button>
          </>
        )}
      </section>

      <section className="scard" aria-labelledby="ohm-meters">
        <h2 id="ohm-meters" className="card-title">
          {T('meters.title')}
        </h2>
        <div className="row">
          <span id="ohm-unit" className="row-label">
            {T('meters.unit')}
          </span>
          <div className="seg ohm-seg ohm-units" role="group" aria-labelledby="ohm-unit">
            {(['A', 'mA'] as const).map((u) => (
              <button key={u} type="button" aria-pressed={s.unit === u} onClick={() => onSetup(withUnit(s, u))}>
                {u}
              </button>
            ))}
          </div>
        </div>
        {row('lcI', T('lc.i'), T('lc.iHint', 'en', { unit: s.unit }), (by) => nudgeLc(s.lcI, by))}
        {row('lcV', T('lc.v'), T('lc.vHint'), (by) => nudgeLc(s.lcV, by))}
      </section>

      <section className="scard" aria-labelledby="ohm-lang">
        <h2 id="ohm-lang" className="card-title">
          {T('langTitle')}
        </h2>
        <div className="seg ohm-seg ohm-langs" role="group" aria-labelledby="ohm-lang">
          {LANGS.map((l) => (
            <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => onLang(l)}>
              {t(`lang.${l}`, l)}
            </button>
          ))}
        </div>
      </section>

      <div className="dock">
        <button type="button" className="btn btn-secondary" onClick={onDemo}>
          {T('demo')}
        </button>
        <button type="button" className="btn btn-primary" onClick={start}>
          {T('start')}
        </button>
      </div>
    </main>
  );
}
