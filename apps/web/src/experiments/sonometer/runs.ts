// The readings inside a saved run, so it can be reopened and a reading redone.
import type { ExpRun } from '@airlab/contracts';
import type { SonometerReading } from '@airlab/physics/experiments/sonometer';
import type { Wire } from './working';

type Inputs = ExpRun['inputs'];

export function toInputs(readings: SonometerReading[], wire: Wire | undefined): Inputs {
  return { readings: JSON.stringify(readings), ...wire };
}

const isReading = (r: unknown): r is SonometerReading => {
  const x = r as Partial<SonometerReading> | null;
  return typeof x?.lengthM === 'number' && typeof x.tries === 'number' && Array.isArray(x.plucksHz) && x.plucksHz.every((h) => typeof h === 'number');
};

export function fromInputs(inputs: Inputs): { readings: SonometerReading[]; wire: Wire | undefined } {
  let readings: SonometerReading[] = [];
  try {
    const raw: unknown = JSON.parse(String(inputs.readings));
    if (Array.isArray(raw) && raw.every(isReading)) readings = raw;
  } catch {
    // a damaged run still opens, with its saved result
  }
  const { massKg, massPerM } = inputs;
  return { readings, wire: typeof massKg === 'number' && typeof massPerM === 'number' ? { massKg, massPerM } : undefined };
}
