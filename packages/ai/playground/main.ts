import { mockRunResult } from '@airlab/contracts';
import type { Lang } from '@airlab/contracts';
import { createExplainer, detectTier, speak } from '../src/index';

const out = document.querySelector<HTMLPreElement>('#out')!;
const langSelect = document.querySelector<HTMLSelectElement>('#lang')!;

function log(line: string): void {
  out.textContent = `${line}\n${out.textContent ?? ''}`;
}

document.querySelector('#tier')!.addEventListener('click', async () => {
  const report = await detectTier();
  log(`Tier: ${report.tier} (${report.reason})`);
});

document.querySelector('#load')!.addEventListener('click', async () => {
  const started = performance.now();
  const report = await detectTier();
  const explainer = await createExplainer(report.tier);
  const text = await explainer.explain(mockRunResult(), langSelect.value as Lang);
  log(`Loaded ${explainer.tier} in ${(performance.now() - started).toFixed(0)} ms\n${text}`);
});

document.querySelector('#speak')!.addEventListener('click', async () => {
  const lang = langSelect.value as Lang;
  const spoke = await speak('The period grows when you release the bob at a wide angle.', lang);
  log(spoke ? `Spoke in ${lang}` : `No voice for ${lang}: text shown instead`);
});
