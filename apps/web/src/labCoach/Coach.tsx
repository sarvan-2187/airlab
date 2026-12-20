import { useEffect, useState } from 'react';
import type { Lang } from '@airlab/contracts';
import { labCoachText } from '@airlab/content';
import { speak, stopSpeaking } from '@airlab/ai';
import { listSessions, reasonLine, coachResult } from './session';
import type { Session } from './session';
import './labCoach.css';

export function History({ session: s, lang }: { session: Session; lang: Lang }) {
  const w = labCoachText(lang);
  return <details className="lab-coach-history">
    <summary>{w.history} ({s.trials.length})</summary>
    {s.trials.map((trial, i) => <div className="lab-coach-row" key={trial.runId}>
      <strong>{w.trial} {i + 1}</strong>
      {s.decisions.filter(d => d.afterRun === trial.runId).map(d =>
        <p key={d.action}>{w[d.source]} · {w[d.action]} · {d.action === 'log_reading'
          ? trial.value.toFixed(2) + (s.mode === 'spring' ? ' N/m' : ' m/s²')
          : reasonLine(d.reason, lang)}
          {d.action !== 'log_reading' && d.reason.id !== 'new_length' && <small lang={s.lang}>{d.text}</small>}
        </p>)}
    </div>)}
  </details>;
}

export function Sessions({ lang }: { lang: Lang }) {
  const [rows, setRows] = useState<Session[]>([]);
  useEffect(() => {
    void listSessions().then(all => setRows(all.sort((a,b) => b.startedAt.localeCompare(a.startedAt)))).catch(() => undefined);
  }, []);
  return rows.length ? <details className="scard lab-coach-history">
    <summary>{labCoachText(lang).sessions} ({rows.length})</summary>
    {rows.map(s => <div key={s.id} className="lab-coach-row">
      {new Date(s.startedAt).toLocaleString()} · {s.mode === 'spring' ? 'k' : s.mode === 'lt2' ? 'L–T²' : 'g'}
      <History session={s} lang={lang} />
    </div>)}
  </details> : null;
}

export type CoachControls = {
  session: Session; failed: boolean; skip(): void; proceed(): void;
};
export function DecisionCard({ session: s, failed, skip, proceed }: CoachControls) {
  const d = s.decisions.at(-1)!;
  const w = labCoachText(s.lang);
  useEffect(() => {
    if (d.action === 'ask_redo' || s.lang !== 'en') void speak(d.text, s.lang);
    return stopSpeaking;
  }, [d, s.lang]);
  return <><section className="scard lab-coach no-print" lang={s.lang}>
    <div className="card-head">
      <h2 className="card-title">{w[d.action]}</h2><strong>{w[d.source]}</strong>
    </div>
    <p className="text-muted">{d.reason.id !== 'count' && <>{w.count} {s.readings.length} · </>}{reasonLine(d.reason,s.lang)}</p>
    {d.reason.id !== 'new_length' && <p className="text">{d.text}</p>}
    {failed && <p role="status">{w.failed}</p>}
    <History session={s} lang={s.lang} />
    </section>
    <div className="dock lab-coach-actions">
      <button type="button" className="btn btn-secondary" onClick={skip}>{w.skip}</button>
      <button type="button" className="btn btn-primary" onClick={proceed}>
        {d.reason.id === 'length_suspect' ? w.check : w[d.action]}
      </button>
    </div>
  </>;
}

export function CoachSummary({ session: s, lang }: { session: Session; lang: Lang }) {
  const w = labCoachText(lang);
  if (!s.readings.length) return <p>{w.empty}</p>;
  return <p>{s.mode === 'lt2' ? w.slope : w.mean} · {s.mode === 'spring' ? 'k' : 'g'} = {coachResult(s)}</p>;
}
