import { useEffect, useState } from 'react';
import { t } from '@airlab/content';
import type { Lang } from '@airlab/contracts';
import { listRuns } from '../../state/db';
import type { SavedRun } from '../../state/db';

/** The newest saved pendulum run, for the Last run card; null until read or when there is none. */
export function useLastRun(): SavedRun | null {
  const [last, setLast] = useState<SavedRun | null>(null);
  useEffect(() => {
    let alive = true;
    listRuns()
      .then((all) => alive && setLast(all[0] ?? null))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  return last;
}

/** The main mistake of a saved run in a few words, or Clean. */
function lastVerdict(r: SavedRun, lang: Lang): string {
  const main = r.result.mistakes[0];
  if (!main) return t('runs.clean', lang);
  const title = t(`mistake.${main.id}.title`, lang);
  return main.id === 'wide_release' ? `${title} ${Math.round(main.value)}°` : title;
}

/** The Last run card: time, g and the verdict; tapping opens the run. */
export function LastRunCard({ run, lang, label, onOpen }: { run: SavedRun; lang: Lang; label: string; onOpen(run: SavedRun): void }) {
  return (
    <button type="button" className="sheet last-run" onClick={() => onOpen(run)}>
      <span>
        <small>
          {label} · {new Date(run.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </small>
        <b>
          {run.result.cycles > 0 ? `g ${run.result.gCorrected.toFixed(2)} m/s²` : '–'} · {lastVerdict(run, lang)}
        </b>
      </span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M9 6l6 6-6 6" />
      </svg>
    </button>
  );
}
