import { ExperimentSetup } from '../../components/exp/ExperimentSetup';
import { useState } from 'react';
import { sonometerT as T } from '@airlab/content/experiments/sonometer';
import type { Lang } from '@airlab/contracts';
import { Notice } from '../../components/Notice';
import { Rig } from './Rig';
import { Stepper } from './Stepper';
import { parseWire, wireFrom } from './wire';
import type { WireText } from './wire';
import type { Wire } from './working';

type Props = {
  lang: Lang;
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

export function Setup({ lang, wire, onWire, kept, onClear, onStart, onDemo, onBack }: Props) {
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
    <ExperimentSetup id="sonometer" lang={lang} aim={T('line')} onBack={onBack} onDemo={onDemo} onStart={start}
      kit={NEEDS.map(i => ({ name: T(`need.${i}`), home: T(`need.${i}home`) }))}
    >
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
    </ExperimentSetup>
  );
}
