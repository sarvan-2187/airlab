import type { ExperimentId, ExpRun } from '@airlab/contracts';
import { EXP_STORE, requestIn } from './db';

// Runs of the experiments on the platform (not the pendulum, which keeps its
// own store). Every call can fail (private mode, storage full); callers show
// the run anyway and catch.

export function saveExpRun(run: ExpRun): Promise<void> {
  return requestIn(EXP_STORE, 'readwrite', (s) => s.put(run)).then(() => undefined);
}

export function getExpRun(id: string): Promise<ExpRun | undefined> {
  return requestIn<ExpRun | undefined>(EXP_STORE, 'readonly', (s) => s.get(id) as IDBRequest<ExpRun | undefined>);
}

/** Every saved run, newest first; only one experiment's when given. */
export async function listExpRuns(experiment?: ExperimentId): Promise<ExpRun[]> {
  const all = await requestIn<ExpRun[]>(EXP_STORE, 'readonly', (s) =>
    (experiment ? s.index('experiment').getAll(experiment) : s.getAll()) as IDBRequest<ExpRun[]>,
  );
  return newestFirst(all);
}

export async function saveExpInterpretation(id: string, interpretation: string): Promise<void> {
  const saved = await getExpRun(id);
  if (saved) await saveExpRun({ ...saved, interpretation });
}

export function newestFirst(runs: ExpRun[]): ExpRun[] {
  return [...runs].sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

/** Runs the Runs tab may show: hidden experiments' runs stay hidden. */
export function shownRuns(runs: ExpRun[], isVisible: (id: ExperimentId) => boolean): ExpRun[] {
  return newestFirst(runs.filter((r) => isVisible(r.experiment)));
}
