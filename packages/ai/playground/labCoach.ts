import iris from '../../../analysis/iris/results.csv?raw';
import { mockRunResult } from '@airlab/contracts';
import { pickLabCoach } from '../src/agent/labCoach';
import { generatorIfReady } from '../src/explainer';
import type { ModelId } from '../src/models';

const button = document.querySelector<HTMLButtonElement>('#coach-run')!;
const output = document.querySelector<HTMLPreElement>('#coach-output')!;
button.onclick = async () => {
  button.disabled = true;
  try {
    const id = document.querySelector<HTMLSelectElement>('#coach-model')!.value as ModelId;
    const generate = await generatorIfReady(id);
    if (!generate) {
      output.textContent = 'No cached model available. Load one in this playground first.';
      return;
    }
    // Vary the last trial across 50 recorded windows. The prior session
    // counts and spread are scripted. This CSV is only bundled in the playground.
    const windows = iris.trim().split(/\r?\n/).slice(1).map(line => line.split(','));
    const clean = windows.filter(row => row[16] === 'none');
    const wide = windows.filter(row => row[16] === 'wide_release');
    const cases = [
      ['ask_redo','Wide release','Release the bob at a smaller angle.'],
      ['ask_reading','Too few readings','Repeat with the same setup.'],
      ['ask_reading','The readings vary','Repeat the trial or start the viva.'],
      ['start_viva','The readings agree','Explain your result in the viva.'],
      ['start_viva','Trial limit reached','Start the viva.'],
    ] as const;
    let json = 0, allowed = 0, rejected = 0, valid = 0;
    const times: number[] = [];
    for (let i = 0; i < 50; i++) {
      const j = i % cases.length;
      const [action, reason, advice] = cases[j]!;
      const result = mockRunResult();
      const row = (j === 0 || j === 4 ? wide : clean).shift()!;
      result.cycles = Number(row[7]);
      result.periodS = Number(row[8]);
      result.theta0Deg = Number(row[10]);
      result.gMeasured = Number(row[11]);
      result.gCorrected = Number(row[12]);
      result.biasPercent = 100 * (1 - result.gMeasured / result.gCorrected);
      result.mistakes = row[16] === 'none' ? [] : [{ id: 'wide_release', severity: 'warn', value: result.theta0Deg }];
      const start = performance.now();
      const reply = await pickLabCoach({ result, reason, advice, default: action, lang: 'en',
        allowed: j === 2 || j === 3 ? ['ask_reading','start_viva'] : [action],
        trials: j === 4 ? 6 : j < 2 ? 1 + i % 2 : 3 + i % 3, readings: j === 0 ? 0 : j === 1 ? 1 + i % 2 : 3,
      }, generate);
      times.push(performance.now() - start);
      json += Number(reply.checks.json);
      allowed += Number(reply.checks.allowed);
      rejected += Number(reply.checks.numbersRejected);
      valid += Number(reply.source === 'model');
      output.textContent = (i + 1) + ' / 50';
    }
    times.sort((a,b) => a-b);
    const median = (times[24]! + times[25]!) / 2;
    output.textContent = JSON.stringify({ id, jsonPct: 2*json, allowedPct: 2*allowed, numberRejections: rejected,
      passedPct: 2*valid, medianMs: median, meetsGate: 2*valid >= 95 && median < 3000 }, null, 2);
  } finally { button.disabled = false; }
};
