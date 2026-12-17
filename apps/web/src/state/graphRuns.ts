import type { MistakeId } from '@airlab/contracts';
import type { LengthReading } from '@airlab/physics';
import type { SavedRun } from './db';

/** Mistakes that spoil T itself. wide_release stays (T is corrected); length_suspect stays (the graph checks it). */
const SPOILS_T: readonly MistakeId[] = ['bob_lost', 'too_few', 'out_of_plane'];
export const GRAPH_MIN_SWINGS = 5;

/** Real runs only: never the demo, never a run whose period cannot be trusted. */
export function countsForGraph(r: SavedRun): boolean {
  if (r.run.settings.demo) return false;
  if (r.result.cycles < GRAPH_MIN_SWINGS) return false;
  const main = r.result.mistakes[0]?.id;
  return !(main && SPOILS_T.includes(main));
}

export function toReading(r: SavedRun): LengthReading {
  return { lengthM: r.run.settings.lengthM, periodS: r.result.periodS, agmSquared: r.result.agmSquared };
}

/** Distinct lengths, to the millimetre, as fitLengthGraph groups them. */
export function lengthCount(readings: LengthReading[]): number {
  return new Set(readings.map((r) => Math.round(r.lengthM * 1000))).size;
}

/** Four computed points for "Show an example". Simulated: never saved, always labelled. */
export function exampleReadings(g = 9.78): LengthReading[] {
  return [0.4, 0.6, 0.8, 1.0].map((lengthM) => ({ lengthM, periodS: 2 * Math.PI * Math.sqrt(lengthM / g), agmSquared: 1 }));
}
