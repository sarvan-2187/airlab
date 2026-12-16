import { describe, expect, it } from 'vitest';
import { MOCK_CALIBRATION, mockRunResult, mockSamples } from '@airlab/contracts';
import { buildRunExport, runFileName } from './exportRun';

describe('run export', () => {
  const run = {
    settings: { lengthM: 1, lang: 'ta' as const },
    calibration: MOCK_CALIBRATION,
    frame: { width: 320, height: 240 },
    samples: mockSamples(),
  };
  const saved = new Date('2026-12-17T10:20:30Z');

  it('round-trips through JSON with every sample numeric', () => {
    const back = JSON.parse(JSON.stringify(buildRunExport(run, mockRunResult(), saved)));
    expect(back.format).toBe('airlab-run');
    expect(back.samples).toHaveLength(run.samples.length);
    expect(back.samples.every((s: { x: unknown; y: unknown }) => typeof s.x === 'number' && typeof s.y === 'number')).toBe(true);
    expect(back.calibration.lengthM).toBe(1);
  });

  it('names the file with time and length', () => {
    expect(runFileName(saved, 1)).toBe('airlab-run-2026-12-17-10-20-30-L1.00m.json');
  });
});
