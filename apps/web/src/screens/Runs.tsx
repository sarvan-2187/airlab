import { Sessions } from '../labCoach/Coach';
import { useEffect, useState } from 'react';
import { experimentTitle, labT, springT, t } from '@airlab/content';
import type { ExpRun, Lang } from '@airlab/contracts';
import type { SpringResult } from '@airlab/physics';
import { Band } from '../components/Band';
import { ExpIcon } from '../components/exp/ExpIcon';
import { visible } from '../experiments/registry';
import { listExpRuns, shownRuns } from '../state/expRuns';
import { listRuns } from '../state/db';
import type { SavedRun } from '../state/db';
import type { RecordedRun } from '../state/run';

/** A spring run from this visit. Spring runs are not kept in IndexedDB, so the list shows them until the app closes. */
export type SpringRunRow = { run: RecordedRun; spring: SpringResult; at: Date };

type Props = {
  lang: Lang;
  springRuns: SpringRunRow[];
  onOpen(saved: SavedRun): void;
  onOpenSpring(row: SpringRunRow): void;
  /** A run of an experiment on the platform. */
  onOpenExp(run: ExpRun): void;
  dev: boolean;
};

const PENDULUM_ICON = 'M5 4h14M12 4l3.6 10.5M18.5 17a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0z';
const SPRING_ICON = 'M7 3h10M12 3v2l-4 1.5 8 2-8 2 8 2-4 1.5v1.5M9.5 17h5v4h-5z';

type Row = { key: string; at: Date; icon: string | ExpRun['experiment']; value: string; meta: string; chip: string; warn: boolean; open(): void };

const time = (d: Date) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

/** Every finished run, newest first. A row opens that run's result, viva and record. */
export function Runs({ lang, springRuns, onOpen, onOpenSpring, onOpenExp, dev }: Props) {
  const [saved, setSaved] = useState<SavedRun[] | null>(null);
  const [expRuns, setExpRuns] = useState<ExpRun[]>([]);
  useEffect(() => {
    let alive = true;
    listExpRuns()
      .then((all) => alive && setExpRuns(shownRuns(all, (id) => visible(id, dev))))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [dev]);
  useEffect(() => {
    let alive = true;
    listRuns()
      .then((all) => alive && setSaved(all))
      .catch(() => alive && setSaved([]));
    return () => {
      alive = false;
    };
  }, []);

  const rows: Row[] = [
    ...(saved ?? []).map((r): Row => {
      const main = r.result.mistakes[0];
      const at = new Date(r.savedAt);
      return {
        key: r.id,
        at,
        icon: PENDULUM_ICON,
        value: r.result.cycles > 0 ? `g = ${r.result.gCorrected.toFixed(2)} m/s²` : '–',
        meta: `${t('runs.pendulum', lang)} · ${r.run.settings.lengthM.toFixed(2)} m · ${time(at)}`,
        chip: r.run.settings.demo ? t('runs.demo', lang) : main ? t(`mistake.${main.id}.title`, lang) : t('runs.clean', lang),
        warn: !r.run.settings.demo && main !== undefined,
        open: () => onOpen(r),
      };
    }),
    ...springRuns.map((s, i): Row => {
      const main = s.spring.mistakes[0];
      return {
        key: `spring-${i}`,
        at: s.at,
        icon: SPRING_ICON,
        value: s.spring.cycles > 0 ? `k = ${s.spring.k.toFixed(1)} N/m` : '–',
        meta: `${t('runs.spring', lang)} · ${Math.round(s.spring.massKg * 1000)} g · ${time(s.at)}`,
        chip: s.run.settings.demo ? t('runs.demo', lang) : main ? springT(`spring.${main.id}.title`) : t('runs.clean', lang),
        warn: !s.run.settings.demo && main !== undefined,
        open: () => onOpenSpring(s),
      };
    }),
    ...expRuns.map((r): Row => {
      const at = new Date(r.savedAt);
      return {
        key: r.id,
        at,
        icon: r.experiment,
        value: r.headline,
        meta: `${experimentTitle(r.experiment)} · ${time(at)}`,
        chip: r.demo ? t('runs.demo', lang) : r.mainMistake ? labT('lab.mistake') : t('runs.clean', lang),
        warn: !r.demo && r.mainMistake !== undefined,
        open: () => onOpenExp(r),
      };
    }),
  ].sort((a, b) => b.at.getTime() - a.at.getTime());

  return (
    <main className="screen" lang={lang}>
      <Band heightPx={220} />
      <h1 className="screen-title screen-title-top">{t('runs.title', lang)}</h1>
      <Sessions lang={lang} />
      {saved !== null && rows.length === 0 ? (
        <section className="scard">
          <p className="text">{t('runs.empty', lang)}</p>
        </section>
      ) : (
        <ul className="scard run-list">
          {rows.map((r) => (
            <li key={r.key}>
              <button type="button" className="run-row" onClick={r.open}>
                <span className="run-icon" aria-hidden="true">
                  {r.icon.startsWith('M') ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" focusable="false">
                      <path d={r.icon} />
                    </svg>
                  ) : (
                    <ExpIcon id={r.icon as ExpRun['experiment']} />
                  )}
                </span>
                <span className="run-text">
                  <b>{r.value}</b>
                  <small>{r.meta}</small>
                </span>
                <span className={`badge${r.warn ? ' badge-warn' : ''}`}>{r.chip}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
