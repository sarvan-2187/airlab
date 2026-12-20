import type { RunResult } from '@airlab/contracts';
import type { RecordedRun } from './run';

/** One saved run: the raw samples, the analysis and the student's practical record note. */
export type SavedRun = {
  id: string;
  savedAt: string; // ISO date, for the student's records only (never frame timing)
  run: RecordedRun;
  result: RunResult;
  interpretation: string;
};

const DB_NAME = 'airlab';
// Version 3 adds session metadata without rewriting runs or expRuns.
const DB_VERSION = 3;
export const COACH_STORE = 'coachSessions';
const STORE = 'runs';
export const EXP_STORE = 'expRuns';

export function upgradeStores(db: IDBDatabase) {
  if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' }).createIndex('savedAt', 'savedAt');
  if (!db.objectStoreNames.contains(EXP_STORE)) db.createObjectStore(EXP_STORE, { keyPath: 'id' }).createIndex('experiment', 'experiment');
  if (!db.objectStoreNames.contains(COACH_STORE)) db.createObjectStore(COACH_STORE, { keyPath: 'id' });
}

let opening: Promise<IDBDatabase> | undefined;

function open(): Promise<IDBDatabase> {
  opening ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => upgradeStores(req.result);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB open failed'));
    req.onblocked = () => reject(new Error('IndexedDB blocked by another tab'));
  });
  opening.catch(() => (opening = undefined)); // let a later call try again
  return opening;
}

function request<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return requestIn(STORE, mode, run);
}

/** One request in one store, resolved when its transaction completes. */
export function requestIn<T>(store: string, mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(store, mode);
        const req = run(tx.objectStore(store));
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = () => reject(tx.error ?? new Error('IndexedDB write failed'));
        tx.onabort = () => reject(tx.error ?? new Error('IndexedDB write aborted (storage full?)'));
      }),
  );
}

export function newRunId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function saveRun(saved: SavedRun): Promise<void> {
  return request('readwrite', (s) => s.put(saved)).then(() => undefined);
}

export function getRun(id: string): Promise<SavedRun | undefined> {
  return request<SavedRun | undefined>('readonly', (s) => s.get(id) as IDBRequest<SavedRun | undefined>);
}

/** Saves the practical record note for one run; a no-op if the run was never saved. */
export async function saveInterpretation(id: string, interpretation: string): Promise<void> {
  const saved = await getRun(id);
  if (saved) await saveRun({ ...saved, interpretation });
}

/** Every saved run, newest first. */
export async function listRuns(): Promise<SavedRun[]> {
  const all = await request<SavedRun[]>('readonly', (s) => s.getAll() as IDBRequest<SavedRun[]>);
  return all.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}
