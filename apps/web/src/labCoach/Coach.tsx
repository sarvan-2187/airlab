import { useEffect, useId, useState } from 'react';
import type { ReactNode } from 'react';
import type { Lang } from '@airlab/contracts';
import { labCoachText } from '@airlab/content';
import { speak, stopSpeaking } from '@airlab/ai';
import { listSessions, reasonLine, coachResult, coachLines, decidedLine, liveTip, progress } from './session';
import type { Session } from './session';
import './labCoach.css';

const MASCOTS = { coach: { file: 'lab-coach', sizes: [96, 192, 320] }, ask: { file: 'ask-airlab', sizes: [64, 128, 192] } };
const fit = (sizes: number[], px: number) => sizes.find(s => s >= px) ?? sizes.at(-1)!;

/** The two robots: the lab-coat one is the Lab Coach, the headset one answers in Ask AirLab. WebP with a PNG fallback. */
export function Mascot({ kind = 'coach', size, className = '' }: { kind?: 'coach' | 'ask'; size: number; className?: string }) {
  const { file, sizes } = MASCOTS[kind];
  const src = (px: number, ext: string) => `${import.meta.env.BASE_URL}mascots/${file}-${fit(sizes, px)}.${ext}`;
  return (
    <picture className={`mascot ${className}`}>
      <source type="image/webp" srcSet={`${src(size, 'webp')} 1x, ${src(size * 2, 'webp')} 2x`} />
      <img src={src(size * 2, 'png')} alt="" width={size} height={size} decoding="async" draggable={false} />
    </picture>
  );
}

/** Readings logged out of the three the coach needs, as dots plus the counts in words. */
function Dots({ session: s }: { session: Session }) {
  const p = progress(s);
  return (
    <p className="coach-progress">
      <span className="coach-dots" aria-hidden="true">
        {Array.from({ length: Math.max(p.needed, p.logged) }, (_, i) => <i key={i} className={i < p.logged ? 'on' : ''} />)}
      </span>
      <span>{p.readings}</span>
      <span aria-hidden="true">·</span>
      <span>{p.trial}</span>
    </p>
  );
}

/** Every decision so far, oldest first. Always open: it shows what the coach did after each trial and why. */
export function DecisionLog({ session: s, lang, title = true }: { session: Session; lang: Lang; title?: boolean }) {
  const w = labCoachText(lang);
  const id = useId();
  if (!s.decisions.length) return null;
  return (
    <section className="coach-log-wrap" aria-labelledby={title ? id : undefined} aria-label={title ? undefined : w.decided}>
      {title && <h3 id={id} className="coach-log-title">{w.decided}</h3>}
      <ol className="coach-log">
        {s.trials.map((trial, i) => (
          <li key={trial.runId}>
            <span className="coach-log-trial">{w.trial} {i + 1}</span>
            <ul>
              {s.decisions.filter(d => d.afterRun === trial.runId).map((d, j) => (
                <li key={j} className={`coach-log-row is-${d.action}`}>
                  <i aria-hidden="true" />
                  <span>
                    {decidedLine(d, lang)}
                    <small>
                      {d.action === 'log_reading'
                        ? trial.value.toFixed(2) + (s.mode === 'spring' ? ' N/m' : ' m/s²')
                        : reasonLine(d.reason, lang)}
                    </small>
                  </span>
                  <b className={`coach-src is-${d.source}`}>{w[d.source]}</b>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Older name, still used by the record screens. */
export const History = DecisionLog;

export function Sessions({ lang }: { lang: Lang }) {
  const [rows, setRows] = useState<Session[]>([]);
  useEffect(() => {
    void listSessions().then(all => setRows(all.sort((a, b) => b.startedAt.localeCompare(a.startedAt)))).catch(() => undefined);
  }, []);
  return rows.length ? (
    <details className="scard lab-coach-history">
      <summary>{labCoachText(lang).sessions} ({rows.length})</summary>
      {rows.map(s => (
        <div key={s.id} className="lab-coach-row">
          {new Date(s.startedAt).toLocaleString()} · {s.mode === 'spring' ? 'k' : s.mode === 'lt2' ? 'L–T²' : 'g'} · {coachResult(s)}
          <DecisionLog session={s} lang={lang} title={false} />
        </div>
      ))}
    </details>
  ) : null;
}

/** Setup: the coach introduces itself. It is part of the practical, not a setting. */
export function CoachIntro({ lang, children }: { lang: Lang; children?: ReactNode }) {
  const w = labCoachText(lang);
  return (
    <section className="scard coach-intro" lang={lang} aria-label={w.name}>
      <div className="coach-head">
        <Mascot size={84} className="coach-face" />
        <div className="coach-bubble">
          <p className="coach-name">{w.name}</p>
          <p className="coach-say">{w.introSay}</p>
          <p className="coach-more">{w.introMore}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

/** Live screen: a slim strip with the coach, the counts and the tip for this trial. */
export function CoachStrip({ session: s }: { session: Session }) {
  const w = labCoachText(s.lang);
  return (
    <div className="coach-strip" lang={s.lang}>
      <Mascot size={44} className="coach-face" />
      <div className="coach-strip-body">
        <Dots session={s} />
        <p className="coach-strip-tip"><span className="visually-hidden">{w.tip}: </span>{liveTip(s)}</p>
      </div>
    </div>
  );
}

export type CoachControls = {
  session: Session; failed: boolean; skip(): void; proceed(): void;
};

/** After each trial: what the coach decided and why, the log, and one button that does it. */
export function DecisionCard({ session: s, failed, skip, proceed }: CoachControls) {
  const say = coachLines(s)!;
  const d = say.button;
  const w = labCoachText(s.lang);
  const titleId = useId();
  const spoken = [...say.lines, say.advice ?? ''].join(' ');
  useEffect(() => {
    if (d.action === 'ask_redo' || s.lang !== 'en') void speak(spoken, s.lang);
    return stopSpeaking;
  }, [d, s.lang, spoken]);
  return (
    <>
      <section className={`scard coach-card no-print is-${d.action}`} lang={s.lang} aria-labelledby={titleId}>
        <div className="coach-head">
          <Mascot size={72} className="coach-face coach-pop" key={s.decisions.length} />
          <div className="coach-bubble" aria-live="polite">
            <p className="coach-name">
              {w.name}
              <b className={`coach-src is-${say.source}`}>{w[say.source]}</b>
            </p>
            <h2 id={titleId} className="coach-say">{say.lines.join(' ')}</h2>
            <p className="coach-why"><strong>{w.why}:</strong> {say.why}</p>
            {say.advice && <p className="coach-advice">{say.advice}</p>}
          </div>
        </div>
        <Dots session={s} />
        {failed && <p role="status" className="coach-failed">{w.failed}</p>}
        <DecisionLog session={s} lang={s.lang} />
      </section>
      <div className="dock lab-coach-actions">
        <button type="button" className="btn btn-secondary" onClick={skip}>{w.skip}</button>
        <button type="button" className="btn btn-primary" onClick={proceed}>
          {d.reason.id === 'length_suspect' ? w.check : d.action === 'log_reading' ? w.ask_reading : w[d.action]}
        </button>
      </div>
    </>
  );
}

export function CoachSummary({ session: s, lang }: { session: Session; lang: Lang }) {
  const w = labCoachText(lang);
  if (!s.readings.length) return <p>{w.empty}</p>;
  return <p>{s.mode === 'lt2' ? w.slope : w.mean} · {s.mode === 'spring' ? 'k' : 'g'} = {coachResult(s)}</p>;
}
