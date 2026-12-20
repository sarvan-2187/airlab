import { ProfessorGuide } from '../../components/exp/ProfessorGuide';
import { useState } from 'react';
import { labT, t } from '@airlab/content';
import { sonometerT as T } from '@airlab/content/experiments/sonometer';
import type { Lang } from '@airlab/contracts';
import { Band } from '../../components/Band';
import { ExpIcon } from '../../components/exp/ExpIcon';
import { Icon } from '../../components/Icon';
import { Notice } from '../../components/Notice';
import { LANGS } from '../../state/settings';
import { Rig } from './Rig';
import { Stepper } from './Stepper';
import { parseWire, wireFrom } from './wire';
import type { WireText } from './wire';
import type { Wire } from './working';

type Props = {
  lang: Lang;
  onLang(lang: Lang): void;
  wire: WireText;
  onWire(w: WireText): void;
  /** Readings already taken, which Start goes on with. */
  kept: number;
  onClear(): void;
  onStart(wire: Wire | undefined): void;
  onDemo(): void;
  onBack(): void;
};

const NEEDS = [1, 2, 3, 4, 5] as const;

export function Setup({ lang, onLang, wire, onWire, kept, onClear, onStart, onDemo, onBack }: Props) {
  // Errors wait until the student tries to start, then follow the typing.
  const [tried, setTried] = useState(false);
  const check = wireFrom(wire);
  const failed = tried && check === 'bad';
  const wrong = (text: string) => text.trim() !== '' && parseWire(text) === null;
  const range = wrong(wire.massKg) || wrong(wire.gPerM);
  // Points at the box to fix: the one that does not read, or else the empty one.
  const bad = (text: string) => failed && (range ? wrong(text) : text.trim() === '');

  function nudge(text: string, start: number, step: number, digits: number, by: 1 | -1) {
    const v = parseWire(text);
    return (v === null ? start : Math.max(0.1, Math.min(10, v + by * step))).toFixed(digits);
  }
  function start() {
    setTried(true);
    if (check === 'bad') {
      const first = range ? wrong(wire.massKg) : wire.massKg.trim() === '';
      document.getElementById(first ? 'sono-mass' : 'sono-perm')?.focus();
      return;
    }
    onStart(check);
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
          <ExpIcon id="sonometer" />
        </span>
        <div>
          <h1 className="lab-title sono-title">{T('title')}</h1>
          <p className="lab-sub">{T('line')}</p>
        </div>
      </div>

      <ProfessorGuide id="sonometer" lang={lang} />
      <section className="gcard" aria-labelledby="sono-need">
        <h2 id="sono-need" className="card-title">
          {T('need.title')}
        </h2>
        <table className="sono-need">
          <thead>
            <tr>
              <th scope="col">{T('need.lab')}</th>
              <th scope="col">{T('need.home')}</th>
            </tr>
          </thead>
          <tbody>
            {NEEDS.map((i) => (
              <tr key={i}>
                <th scope="row">{T(`need.${i}`)}</th>
                <td>{T(`need.${i}home`)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <Notice kind="warn">{T('rubber')}</Notice>

      <section className="scard" aria-labelledby="sono-place">
        <h2 id="sono-place" className="card-title">
          {T('place.title')}
        </h2>
        <Rig cm={60} phone />
        <p className="text">{T('place.text')}</p>
        <p className="text">{T('place.safety')}</p>
      </section>

      <section className="scard" aria-labelledby="sono-wire">
        <h2 id="sono-wire" className="card-title">
          {T('wire.title')}
        </h2>
        <div className="row">
          <label className="row-label" htmlFor="sono-mass">
            {T('wire.mass')}
            <small>{T('wire.massHint')}</small>
          </label>
          <Stepper
            id="sono-mass"
            value={wire.massKg}
            invalid={bad(wire.massKg)}
            describedBy={failed ? 'sono-wire-error' : undefined}
            nudge={(by) => nudge(wire.massKg, 2, 0.5, 1, by)}
            onChange={(massKg) => onWire({ ...wire, massKg })}
          />
        </div>
        <div className="row">
          <label className="row-label" htmlFor="sono-perm">
            {T('wire.perM')}
            <small>{T('wire.perMHint')}</small>
          </label>
          <Stepper
            id="sono-perm"
            value={wire.gPerM}
            invalid={bad(wire.gPerM)}
            describedBy={failed ? 'sono-wire-error' : undefined}
            nudge={(by) => nudge(wire.gPerM, 0.4, 0.05, 2, by)}
            onChange={(gPerM) => onWire({ ...wire, gPerM })}
          />
        </div>
        {failed && (
          <p id="sono-wire-error" className="sono-error" role="alert">
            {T(range ? 'wire.range' : 'wire.both')}
          </p>
        )}
        {kept > 0 && (
          <>
            <Notice kind="info">{T('kept', 'en', { n: kept })}</Notice>
            <button type="button" className="btn btn-quiet" onClick={onClear}>
              {T('kept.clear')}
            </button>
          </>
        )}
      </section>

      <section className="scard" aria-labelledby="sono-lang">
        <h2 id="sono-lang" className="card-title">
          {T('langTitle')}
        </h2>
        <div className="seg sono-langs" role="group" aria-labelledby="sono-lang">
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
