import { useState } from 'react';
import { labT, t } from '@airlab/content';
import { tubeT as T } from '@airlab/content/experiments/resonance-tube';
import type { Lang } from '@airlab/contracts';
import { expectedLengths } from '@airlab/physics/experiments/resonance-tube';
import type { TubeSetup } from '@airlab/physics/experiments/resonance-tube';
import { Band } from '../../components/Band';
import { ExpIcon } from '../../components/exp/ExpIcon';
import { Icon } from '../../components/Icon';
import { Notice } from '../../components/Notice';
import { LANGS } from '../../state/settings';
import { Stepper } from './Stepper';
import { Dim, Phone, Tube } from './Drawing';
import { FORKS, nudge, readField, readSetup } from './tube';
import type { SetupField, SetupText } from './tube';

type Props = {
  lang: Lang;
  onLang(lang: Lang): void;
  setup: SetupText;
  onSetup(s: SetupText): void;
  /** Lengths already read, which Start goes on with. */
  kept: number;
  onClear(): void;
  onStart(setup: TubeSetup): void;
  onFork(): void;
  onDemo(): void;
  onBack(): void;
};

const NEEDS = [1, 2, 3, 4, 5] as const;
const FIELDS = { hz: 'rt-hz', tempC: 'rt-temp', diameterCm: 'rt-width' } as const;
const ERRORS = { hz: 'tone.bad', tempC: 'room.tempBad', diameterCm: 'room.widthBad' } as const;

const one = (m: number) => (m * 100).toFixed(1);

/** How long the tube must be: the second loud point, with a little to spare. */
const tubeNeeded = (l2: number) => Math.ceil(l2 * 100 + 2);

export function Setup({ lang, onLang, setup: s, onSetup, kept, onClear, onStart, onFork, onDemo, onBack }: Props) {
  // Errors on empty boxes wait until the student tries to start, then follow the typing.
  const [tried, setTried] = useState(false);
  const read = readSetup(s);
  const bad = (key: SetupField) => readField(key, s[key]) === null && (tried || s[key].trim() !== '');
  const near = read.ok ? expectedLengths(read.setup) : null;

  function start() {
    setTried(true);
    if (read.ok) return onStart(read.setup);
    document.getElementById(FIELDS[read.bad[0]!])?.focus();
  }
  const error = (key: SetupField) => (
    <p id={`${FIELDS[key]}-error`} className="rt-error" role="status">
      {bad(key) ? T(ERRORS[key]) : ''}
    </p>
  );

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
          <ExpIcon id="resonance-tube" />
        </span>
        <div>
          <h1 className="lab-title rt-title">{T('title')}</h1>
          <p className="lab-sub">{T('line')}</p>
        </div>
      </div>

      <section className="gcard" aria-labelledby="rt-need">
        <h2 id="rt-need" className="card-title">
          {T('need.title')}
        </h2>
        <table className="rt-need">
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

      <section className="scard" aria-labelledby="rt-place">
        <h2 id="rt-place" className="card-title">
          {T('place.title')}
        </h2>
        <svg viewBox="0 0 340 210" className="rt-draw" role="img" aria-label={T('place.alt')}>
          <Phone x={24} y={20} />
          <circle cx="80" cy="35" r="4" className="rt-ink" strokeWidth="2" />
          <circle cx="98" cy="35" r="4" className="rt-ink" strokeWidth="2" />
          <Tube x={69} top={40} cm={22} scale={4} height={164} width={40} />
          <Dim x={128} from={40} to={128}>
            ℓ
          </Dim>
          <text x="116" y="22">
            {T('place.speaker')}
          </text>
          <text x="128" y="172">
            {T('place.water')}
          </text>
          <path d="M124 168H98" className="rt-ink" strokeWidth="2" />
        </svg>
        <p className="text">{T('place.text')}</p>
        <p className="text">{T('place.safety')}</p>
      </section>

      <section className="scard" aria-labelledby="rt-tone">
        <h2 id="rt-tone" className="card-title">
          {T('tone.title')}
        </h2>
        <div className="seg rt-seg" role="group" aria-label={T('tone.from')}>
          {(['phone', 'fork'] as const).map((from) => (
            <button key={from} type="button" aria-pressed={s.from === from} onClick={() => onSetup({ ...s, from })}>
              {T(`tone.${from}`)}
            </button>
          ))}
        </div>
        {s.from === 'fork' && (
          <button type="button" className="btn btn-secondary btn-block" onClick={onFork}>
            {T('tone.measure')}
          </button>
        )}
        <span id="rt-forks" className="row-label">
          {T('tone.hz')}
        </span>
        <div className="rt-chips" role="group" aria-labelledby="rt-forks">
          {FORKS.map((hz) => (
            <button key={hz} type="button" aria-pressed={readField('hz', s.hz) === hz} onClick={() => onSetup({ ...s, hz: String(hz) })}>
              {hz}
            </button>
          ))}
        </div>
        <div className="row">
          <label className="row-label" htmlFor="rt-hz">
            {T('tone.other')}
            <small>{T('tone.otherHint')}</small>
          </label>
          <input id="rt-hz" className="rt-in" inputMode="decimal" autoComplete="off" value={s.hz} aria-invalid={bad('hz') || undefined} aria-describedby="rt-hz-error" onChange={(e) => onSetup({ ...s, hz: e.target.value })} />
        </div>
        {error('hz')}
        {near && <Notice kind="info">{T('expect', 'en', { a: one(near[0]), b: one(near[1]), tube: tubeNeeded(near[1]) })}</Notice>}
      </section>

      <section className="scard" aria-labelledby="rt-room">
        <h2 id="rt-room" className="card-title">
          {T('room.title')}
        </h2>
        <div className="row">
          <label className="row-label" htmlFor="rt-temp">
            {T('room.temp')}
            <small>{T('room.tempHint')}</small>
          </label>
          <Stepper id="rt-temp" value={s.tempC} invalid={bad('tempC')} describedBy="rt-temp-error" nudge={(by) => nudge(s.tempC, 'tempC', by, 30, 0)} onChange={(tempC) => onSetup({ ...s, tempC })} />
        </div>
        {error('tempC')}
        <div className="row">
          <label className="row-label" htmlFor="rt-width">
            {T('room.width')}
            <small>{T('room.widthHint')}</small>
          </label>
          <Stepper
            id="rt-width"
            value={s.diameterCm}
            invalid={bad('diameterCm')}
            describedBy="rt-width-error"
            nudge={(by) => nudge(s.diameterCm, 'diameterCm', by * 0.1, 4)}
            onChange={(diameterCm) => onSetup({ ...s, diameterCm })}
          />
        </div>
        {error('diameterCm')}
        {kept > 0 && (
          <>
            <Notice kind="info">{T('kept', 'en', { n: kept })}</Notice>
            <button type="button" className="btn btn-quiet" onClick={onClear}>
              {T('kept.clear')}
            </button>
          </>
        )}
      </section>

      <section className="scard" aria-labelledby="rt-lang">
        <h2 id="rt-lang" className="card-title">
          {T('langTitle')}
        </h2>
        <div className="seg rt-seg rt-langs" role="group" aria-labelledby="rt-lang">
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
