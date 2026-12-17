import { downloadModel, downloadOffer } from '@airlab/ai';
import type { ModelId } from '@airlab/ai';

// One download for the whole app, so leaving Setup and coming back never
// starts a second fetch. The model offered comes from the phone's RAM,
// processor and GPU (suggestModel in @airlab/ai).

export type DownloadState =
  | { kind: 'hidden' }
  | { kind: 'offer'; model: ModelId }
  | { kind: 'downloading'; model: ModelId; percent: number | null }
  | { kind: 'failed'; model: ModelId }
  | { kind: 'done' };

const DECLINED_KEY = 'airlab.aiDownloadDeclined';

let state: DownloadState = { kind: 'hidden' };
const listeners = new Set<(s: DownloadState) => void>();

function set(next: DownloadState) {
  state = next;
  listeners.forEach((l) => l(state));
}

export function downloadState(): DownloadState {
  return state;
}

export function onDownloadState(listener: (s: DownloadState) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function declined(): boolean {
  try {
    return localStorage.getItem(DECLINED_KEY) === '1';
  } catch {
    return false;
  }
}

/** Shows the offer if this phone can run a model, it is not downloaded and the student has not said no. */
export async function checkOffer(): Promise<void> {
  if (state.kind !== 'hidden' || declined()) return;
  const offer = await downloadOffer();
  if (offer && offer.model !== 'none' && state.kind === 'hidden') set({ kind: 'offer', model: offer.model });
}

export function decline(): void {
  try {
    localStorage.setItem(DECLINED_KEY, '1');
  } catch {
    // Storage blocked: the card stays hidden for this visit only.
  }
  set({ kind: 'hidden' });
}

/** Choosing Auto or Lite in settings brings the offer back. */
export function clearDecline(): void {
  try {
    localStorage.removeItem(DECLINED_KEY);
  } catch {
    // nothing saved, nothing to clear
  }
}

export function startDownload(model: ModelId): void {
  if (state.kind === 'downloading') return;
  set({ kind: 'downloading', model, percent: null });
  downloadModel(model, (loaded, total) => {
    set({ kind: 'downloading', model, percent: total > 0 ? Math.floor((loaded / total) * 100) : null });
  }).then(
    () => set({ kind: 'done' }),
    () => set({ kind: 'failed', model }),
  );
}
