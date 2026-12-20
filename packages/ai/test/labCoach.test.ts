import { describe, expect, it, vi } from 'vitest';
import { mockRunResult } from '@airlab/contracts';
import { pickLabCoach } from '../src/agent/labCoach';

const input = {
  result: mockRunResult(), lang: 'en', allowed: ['ask_reading','start_viva'], default: 'ask_reading',
  reason: 'Readings vary.', advice: 'Repeat with the same setup.', trials: 4, readings: 3,
} as const;
const fallback = { source: 'rules', action: input.default, text: input.advice };
describe('Lab Coach picker', () => {
  it.each(['bad json', '{}', 'null', '{"action":"open_camera","say":"Repeat the measurement."}',
    '{"action":"ask_reading","say":"Take 999 readings."}', '{"action":"ask_reading","say":"Try 9.78 kg."}',
    '{"action":"ask_reading","say":"First. Second. Third."}', JSON.stringify({ action:'start_viva',say:'x'.repeat(201) })])('overrules %s', async raw => {
    expect(await pickLabCoach(input, async () => raw)).toMatchObject(fallback);
  });
  it('accepts an allowed alternative', async () => {
    expect(await pickLabCoach(input, async () => '{"action":"start_viva","say":"Start your viva now."}'))
      .toMatchObject({ source:'model',action:'start_viva' });
  });
  it('never invokes a generator outside English', async () => {
    const generate = vi.fn();
    expect(await pickLabCoach({ ...input,lang:'kn' },generate)).toMatchObject(fallback);
    expect(generate).not.toHaveBeenCalled();
  });
  it('falls back after four seconds including queuing', async () => {
    vi.useFakeTimers();
    try {
      const p = pickLabCoach(input, () => new Promise(() => undefined));
      await vi.advanceTimersByTimeAsync(4000);
      expect(await p).toMatchObject(fallback);
    } finally { vi.useRealTimers(); }
  });
});

it('allows a subset of engine facts only with the supplied units', async () => {
  const say = 'The corrected value is 9.78 m/s².';
  expect(await pickLabCoach(input,async () => JSON.stringify({ action:'ask_reading', say }))).toMatchObject({source:'model'});
});
