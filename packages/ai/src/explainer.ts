// Explainers for each tier. The language model only rewords the template
// sentence from @airlab/content: the numbers, the cause and the advice all
// come from packages/physics (CONTEXT.md section 4). Any reply that changes a
// number, runs long or arrives late is thrown away and the template is shown.
import type { LlmInference } from '@mediapipe/tasks-genai';
import { explanationTemplate } from '@airlab/content';
import type { AiTier, Explainer } from '@airlab/contracts';
import { gemmaPrompt, isCached, loadLlm, modelUrl } from './models';
import type { ModelId } from './models';

/** Longest wait for one explanation before the template is shown (AGENTS.md). */
export const EXPLAIN_TIMEOUT_MS = 8000;
/** Longest wait to load a model that is already downloaded. */
export const LOAD_TIMEOUT_MS = 20000;

/** Generates a reply, rejecting after timeoutMs. */
export type Generate = (prompt: string, timeoutMs: number) => Promise<string>;

export const basicExplainer: Explainer = {
  tier: 'basic',
  explain: async (result, lang) => explanationTemplate(result, lang),
};

/** The instruction sent to the model. Spaces only: the template's no-break spaces confuse small models. */
export function rewritePrompt(template: string): string {
  return (
    'Rewrite this explanation of a pendulum experiment for a Class 11 student. ' +
    'Use at most two short sentences and plain words. ' +
    'Keep every number and unit exactly as written. ' +
    'Do not add numbers, causes or advice. Reply with the rewritten text only.\n\n' +
    `Explanation: ${template.replace(/\u00a0/g, ' ')}`
  );
}

const NUMBER = /\d+(?:\.\d+)?/g;
export const numbersIn = (text: string) => [...new Set(text.match(NUMBER) ?? [])].sort();

/**
 * The model's reply if it is safe to show, else null. Safe means: the same
 * numbers as the template (none added, none dropped), the same units, no
 * markup, and not much longer than the template.
 */
export function acceptRewrite(template: string, reply: string): string | null {
  const text = reply
    .replace(/<end_of_turn>|<start_of_turn>\w*/g, '')
    .trim()
    .replace(/^["'“]|["'”]$/g, '')
    .trim();
  if (text.length < 20 || text.length > template.length * 1.6 + 40) return null;
  if (/[*#<>{}\n]|^(here|sure|rewritten|explanation)\b/i.test(text)) return null;
  if (numbersIn(text).join() !== numbersIn(template).join()) return null;
  for (const unit of ['m/s²', '%', '°']) {
    if (template.includes(unit) !== text.includes(unit)) return null;
  }
  return text.replace(/(\d) m\/s²/g, '$1\u00a0m/s²');
}

/** An explainer that rewords the template with a model, falling back to the template. */
export function modelExplainer(tier: AiTier, generate: Generate, timeoutMs = EXPLAIN_TIMEOUT_MS): Explainer {
  return {
    tier,
    async explain(result, lang) {
      const template = explanationTemplate(result, lang);
      // The prototype rewrites English only; the viva carries the other languages.
      if (lang !== 'en') return template;
      try {
        return acceptRewrite(template, await generate(rewritePrompt(template), timeoutMs)) ?? template;
      } catch {
        return template;
      }
    },
  };
}

export function withTimeout<T>(p: Promise<T>, ms: number, onTimeout?: () => void): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    p,
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        onTimeout?.();
        reject(new Error(`no reply within ${ms / 1000} s`));
      }, ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

/** One generation at a time: MediaPipe rejects a second call while one runs. */
function generatorFor(llm: LlmInference): Generate {
  let queue: Promise<unknown> = Promise.resolve();
  return (prompt, timeoutMs) => {
    const run = queue.then(() =>
      withTimeout(llm.generateResponse(gemmaPrompt(prompt)), timeoutMs, () => llm.cancelProcessing()),
    );
    queue = run.catch(() => undefined);
    return run;
  };
}

const loaded = new Map<ModelId, Promise<Generate>>();

/**
 * The model's generator, if the model file is already downloaded. Never
 * starts a download: that happens in detectTier, after the tier check.
 * A load that is still running keeps going for the next run.
 */
export async function generatorIfReady(id: ModelId): Promise<Generate | null> {
  try {
    if (!loaded.has(id)) {
      if (!(await isCached(modelUrl(id)))) return null;
      const p = loadLlm(modelUrl(id), undefined, true).then(generatorFor);
      p.catch(() => loaded.delete(id));
      loaded.set(id, p);
    }
    return await withTimeout(loaded.get(id)!, LOAD_TIMEOUT_MS);
  } catch {
    return null;
  }
}

/** For tests: forget loaded models. */
export function resetExplainers(): void {
  loaded.clear();
}

/**
 * The explainer for a tier. Full falls back to Lite, Lite to Basic, when the
 * model is not downloaded or does not load in time. The returned tier says
 * which one the student actually gets.
 */
export async function createExplainer(tier: AiTier, ready = generatorIfReady): Promise<Explainer> {
  const order: ModelId[] = tier === 'full' ? ['full', 'lite', 'mini'] : tier === 'lite' ? ['lite', 'mini'] : [];
  for (const id of order) {
    const generate = await ready(id);
    if (generate) return modelExplainer(id === 'full' ? 'full' : 'lite', generate);
  }
  return basicExplainer;
}
