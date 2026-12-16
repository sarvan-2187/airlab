import type { RunResult } from '@airlab/contracts';
import type { RecordedRun } from './run';

/** File format for "Save samples as JSON"; Track B reads these as physics fixtures. */
export type RunExport = RecordedRun & {
  format: 'airlab-run';
  version: 1;
  savedAt: string;       // ISO time the file was saved (not used for frame timing)
  result: RunResult;     // what analyseRun returned on the phone
};

export function buildRunExport(run: RecordedRun, result: RunResult, savedAt: Date): RunExport {
  return { format: 'airlab-run', version: 1, savedAt: savedAt.toISOString(), ...run, result };
}

export function runFileName(savedAt: Date, lengthM: number): string {
  const stamp = savedAt.toISOString().slice(0, 19).replace(/[:T]/g, '-');
  return `airlab-run-${stamp}-L${lengthM.toFixed(2)}m.json`;
}

/** Downloads the run as a JSON file; nothing leaves the phone. */
export function downloadJson(fileName: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
