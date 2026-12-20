import { useId, useMemo, useState } from 'react';
import type { Lang } from '@airlab/contracts';
import { fillCoach, labCoachText, professorName } from '@airlab/content';
import { EXP_COACH, expCoachStep } from '@airlab/physics/expCoach';
import type { ExpCoachId, ExpCoachStep, ExpCoachSummary } from '@airlab/physics/expCoach';
import { ProfFace } from '../../labCoach/Coach';
import '../../labCoach/labCoach.css';

type Thing = 'reading' | 'length' | 'ball';
type Logged = { readings: number; step: ExpCoachStep; why: string };
type Point = { title: string; advice: string; figure?: string };

/** Decisions per experiment for this visit. A shorter table means a new run, so the log starts again. */
const logs = new Map<ExpCoachId, Logged[]>();
function remember(id: ExpCoachId, readings: number, step: ExpCoachStep, why: string): Logged[] {
  let log = logs.get(id) ?? [];
  const last = log.at(-1);
  if (last && readings < last.readings) log = [];
  const same = last && last.readings === readings && last.step.action === step.action && last.step.reason.id === step.reason.id;
  if (!same) log = [...log, { readings, step, why }];
  logs.set(id, log);
  return log;
}
/** For tests. */
export const resetExpCoachLogs = () => logs.clear();

type Props = {
  id: ExpCoachId;
  lang: Lang;
  summary: ExpCoachSummary;
  /** What one reading is called in this practical. */
  thing?: Thing;
  /** The main mistake as the experiment's own card shows it, in the student's language where it has one. */
  point?: Point | null;
  /** Take one reading again; reading is 0-based when the engine names one. */
  onRedo(reading: number | undefined, mistake: string): void;
  /** Fix the setup, then measure again. Defaults to onRedo. */
  onCheck?(mistake: string): void;
  /** Add readings. reason is the engine's: count, spread or a mistake such as narrow_range. */
  onMore(reason: string): void;
  onViva(): void;
};

const pct = (x: number) => (x * 100).toFixed(2) + '%';

/** What the professor says after the student looks at the result, for the seven table-of-readings practicals. */
export function expCoachLines(id: ExpCoachId, step: ExpCoachStep, lang: Lang, p: { thing?: Thing; point?: Point | null }) {
  const w = labCoachText(lang);
  const thing = { reading: w.thingReading, length: w.thingLength, ball: w.thingBall }[p.thing ?? 'reading'];
  const r = step.reason;
  const spec = EXP_COACH[id];
  let say: string;
  let why: string;
  let advice: string | undefined;
  if (r.id === 'count') {
    say = fillCoach(w.sayMoreThing, { thing });
    why = fillCoach(w.readingsOf, { a: r.value, b: spec.minReadings });
  } else if (r.id === 'spread' || r.id === 'ready') {
    say = r.id === 'ready' ? w.sayViva : fillCoach(w.sayMoreThing, { thing });
    why = `${w.spread} ${pct(r.value)} ${r.id === 'spread' ? '>' : '≤'} ${pct((r as { target: number }).target)}`;
  } else if (r.id === 'max_trials') {
    say = fillCoach(w.sayEnough, { n: r.value });
    why = fillCoach(w.readingsOf, { a: r.value, b: spec.maxReadings });
  } else {
    const m = r as Extract<ExpCoachStep['reason'], { kind: unknown }>;
    say = m.kind === 'more' ? fillCoach(w.sayMoreThing, { thing })
      : m.kind === 'check' ? w.sayCheckSetup
      : m.reading !== undefined ? fillCoach(w.sayRedoN, { thing, n: m.reading + 1 }) : w.sayRedoThis;
    why = p.point ? p.point.title + (p.point.figure ? ' · ' + p.point.figure : '') : m.id;
    advice = p.point?.advice;
  }
  return { say, why, advice };
}

/** The professor's card on a platform experiment's result: the decision, why, the log and one button that does it. */
export function ExpCoach(props: Props) {
  const { id, lang, summary, onRedo, onCheck, onMore, onViva } = props;
  const w = labCoachText(lang);
  const [mine, setMine] = useState(false);
  const titleId = useId();
  const step = expCoachStep(id, summary);
  const { say, why, advice } = expCoachLines(id, step, lang, props);
  // remember() is idempotent: the same decision for the same table is stored once.
  const log = useMemo(() => remember(id, summary.readings, step, why), [id, summary.readings, step.action, step.reason.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (mine) return null;
  const r = step.reason;
  const kind = 'kind' in r ? r.kind : undefined;
  const mistake = kind ? r.id : '';
  const act = () => {
    if (step.action === 'start_viva') onViva();
    else if (kind === 'check') (onCheck ?? (m => onRedo(undefined, m)))(mistake);
    else if (kind === 'redo') onRedo('reading' in r ? r.reading : undefined, mistake);
    else onMore(r.id);
  };
  const label = step.action === 'start_viva' ? w.start_viva : kind === 'check' ? w.btnCheck : kind === 'redo' ? w.btnRedo : w.ask_reading;
  const min = EXP_COACH[id].minReadings;
  return (
    <section className={`scard coach-card no-print is-${step.action}`} lang={lang} aria-labelledby={titleId}>
      <div className="coach-head">
        <ProfFace lang={lang} size={72} className="coach-face coach-pop" key={log.length} />
        <div className="coach-bubble" aria-live="polite">
          <p className="coach-name">{professorName(lang)}<b className="coach-src is-rules">{w.rules}</b></p>
          <h2 id={titleId} className="coach-say">{say}</h2>
          <p className="coach-why"><strong>{w.why}:</strong> {why}</p>
          {advice && <p className="coach-advice">{advice}</p>}
        </div>
      </div>
      <p className="coach-progress">
        <span className="coach-dots" aria-hidden="true">
          {Array.from({ length: Math.max(min, Math.min(summary.readings, 12)) }, (_, i) => <i key={i} className={i < summary.readings ? 'on' : ''} />)}
        </span>
        <span>{fillCoach(summary.readings >= min ? w.readingsEnough : w.readingsOf, { a: summary.readings, b: min })}</span>
      </p>
      {log.length > 0 && (
        <section className="coach-log-wrap" aria-label={w.decided}>
          <h3 className="coach-log-title">{w.decided}</h3>
          <ol className="coach-log">
            {log.map((entry, i) => {
              const d = entry.step;
              const line = d.action === 'ask_redo' ? w.didRedo : d.action === 'start_viva' ? w.didViva : w.didMore;
              return (
                <li key={i}>
                  <span className="coach-log-trial">{fillCoach(w.afterN, { n: entry.readings })}</span>
                  <ul>
                    <li className={`coach-log-row is-${d.action}`}>
                      <i aria-hidden="true" />
                      <span>{line}<small>{entry.why}</small></span>
                      <b className="coach-src is-rules">{w.rules}</b>
                    </li>
                  </ul>
                </li>
              );
            })}
          </ol>
        </section>
      )}
      <div className="coach-actions">
        <button type="button" className="btn btn-secondary" onClick={() => setMine(true)}>{w.skip}</button>
        <button type="button" className="btn btn-primary" onClick={act}>{label}</button>
      </div>
    </section>
  );
}
