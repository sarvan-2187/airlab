import { useState } from 'react';
import { tangentGalvanometerAgent, tangentGalvanometerT as T } from '@airlab/content/experiments/tangent-galvanometer';
import type { Lang } from '@airlab/contracts';
import type { TgCoil } from '@airlab/physics/experiments/tangent-galvanometer';
import { ExperimentSetup } from '../../components/exp/ExperimentSetup';
import { Notice } from '../../components/Notice';
import { LIMITS, PLACES, readCoil } from './coil';
import type { CoilBox, CoilText } from './coil';

type Props = { lang: Lang; text: CoilText; onText(t: CoilText): void; onStart(coil: TgCoil): void; onType(coil: TgCoil): void; onDemo(): void; onBack(): void; onSettings(): void };
const START = { turns: 50, radiusCm: 8 };
const STEP = { turns: 1, radiusCm: 0.1 };

export function Setup({ lang, text, onText, onStart, onType, onDemo, onBack, onSettings }: Props) {
  // Errors wait until the student tries to start, then follow the typing.
  const [tried, setTried] = useState(false);
  const read = readCoil(text);
  const bad = tried && !read.ok ? read.bad : [];

  function go(then: (coil: TgCoil) => void) {
    setTried(true);
    if (read.ok) then(read.coil);
    else document.getElementById(`tg-${read.bad[0]}`)?.focus();
  }
  function nudge(box: CoilBox, by: 1 | -1) {
    const now = text[box].trim() === '' ? NaN : Number(text[box].replace(',', '.'));
    const next = Number.isFinite(now) ? Math.max(LIMITS[box].min, Math.min(LIMITS[box].max, now + by * STEP[box])) : START[box];
    onText({ ...text, [box]: next.toFixed(box === 'turns' ? 0 : 1) });
  }
  const row = (box: CoilBox, label: string, hint: string) => (
    <div>
      <div className="row">
        <label className="row-label" htmlFor={`tg-${box}`}>
          {label}
          <small>{hint}</small>
        </label>
        <span className="stepper">
          <button type="button" aria-label={T('less')} aria-controls={`tg-${box}`} onClick={() => nudge(box, -1)}>
            −
          </button>
          <input id={`tg-${box}`} inputMode="decimal" autoComplete="off" value={text[box]} aria-invalid={bad.includes(box) || undefined} aria-describedby={bad.includes(box) ? `tg-${box}-bad` : undefined} onChange={(e) => onText({ ...text, [box]: e.target.value })} />
          <button type="button" aria-label={T('more')} aria-controls={`tg-${box}`} onClick={() => nudge(box, 1)}>
            +
          </button>
        </span>
      </div>
      {bad.includes(box) && (
        <p id={`tg-${box}-bad`} className="tg-error" role="alert">
          {T(`bad.${box}`)}
        </p>
      )}
    </div>
  );

  return (
    <ExperimentSetup id="tangent-galvanometer" lang={lang} aim={T('line')} kit={tangentGalvanometerAgent.apparatus('en')} onBack={onBack} onSettings={onSettings} onDemo={onDemo} onStart={() => go(onStart)}>
      <Notice kind="info">{T('safety')}</Notice>
      <section className="scard" aria-labelledby="tg-coil">
        <h2 id="tg-coil" className="card-title">
          {T('coil.title')}
        </h2>
        {row('turns', T('coil.turns'), T('coil.turnsHint'))}
        {row('radiusCm', T('coil.radius'), T('coil.radiusHint'))}
        <div className="tg-pick">
          <label className="row-label" htmlFor="tg-place">
            {T('coil.place')}
            <small id="tg-place-hint">{T('coil.placeHint')}</small>
          </label>
          <select id="tg-place" aria-describedby="tg-place-hint" value={text.place} onChange={(e) => onText({ ...text, place: e.target.value as CoilText['place'] })}>
            <option value="">{T('coil.noPlace')}</option>
            {PLACES.map((p) => (
              <option key={p} value={p}>
                {T(`place.${p}`)}
              </option>
            ))}
          </select>
        </div>
      </section>
      <section className="scard" aria-labelledby="tg-where">
        <h2 id="tg-where" className="card-title">
          {T('place.title')}
        </h2>
        <svg className="tg-place" viewBox="0 0 300 150" role="img" aria-label={T('place.alt')}>
          <rect className="tg-phone" x="95" y="14" width="90" height="10" rx="4" />
          <path className="tg-stand" d="M60 138V27h34M186 27h14v111" />
          <path className="tg-see" d="M140 26 112 112h56z" />
          <ellipse className="tg-ring" cx="140" cy="112" rx="10" ry="30" />
          <ellipse className="tg-dial" cx="140" cy="113" rx="24" ry="6" />
          <path className="tg-hand" d="M140 113l17-3" />
          <path className="tg-line" d="M40 138h200M214 30v76m-4-69 4-7 4 7m-8 62 4 7 4-7" />
          <text x="222" y="64">
            <tspan>{T('place.gap').slice(0, 5)}</tspan>
            <tspan x="222" dy="16">
              {T('place.gap').slice(6)}
            </tspan>
          </text>
        </svg>
        <p className="text">{T('place.text')}</p>
        <Notice kind="warn">{T('untested')}</Notice>
        <button type="button" className="btn btn-secondary btn-block" onClick={() => go(onType)}>
          {T('typeInstead')}
        </button>
      </section>
    </ExperimentSetup>
  );
}
