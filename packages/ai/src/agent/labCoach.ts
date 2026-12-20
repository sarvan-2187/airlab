import type { Lang, RunResult } from '@airlab/contracts';
import { pendulumAgent } from '@airlab/content/experiments/pendulum';
import { generatorIfReady, numbersIn, withTimeout } from '../explainer';
import type { Generate } from '../explainer';
import type { ModelId } from '../models';
import { fmt } from './answer';
import { labCoachPrompt } from './labCoachPrompt';

type Action = 'ask_reading' | 'ask_redo' | 'log_reading' | 'start_viva';
type Input = {
  result: RunResult; lang: Lang; allowed: readonly Action[]; default: Action;
  reason: string; advice: string; trials: number; readings: number;
};
const TIMEOUT = 4000;

/** The same number tokens as acceptRewrite, with the stricter unit and sign
 * checks required for a coach. A coach may omit facts but cannot add any. */
function grounded(text: string, facts: string[]) {
  if (/[+−-]\s*\d|\d[eE]\d|\d,\d|[^\x20-\x7E°²]/.test(text)) return false;
  const values = facts.map(f => f.slice(f.indexOf(': ') + 2));
  if (!numbersIn(text).every(n => numbersIn(values.join(' ')).includes(n))) return false;
  const rest = values.sort((a,b) => b.length - a.length).reduce((s, value) => {
    const escaped = value.replaceAll('.', '\\.');
    return s.replace(new RegExp('(?<![\\w.])' + escaped + '(?![\\w%°]|[.]\\d)', 'g'), '');
  }, text);
  return !/[0-9°%²]/.test(rest) && !/\d\s+(kg|cm|metres?|degrees?|seconds?)\b/i.test(text);
}

export async function pickLabCoach(input: Input, model?: ModelId | Generate) {
  const checks = { json: false, allowed: false, numbersRejected: false };
  const fallback = { source: 'rules' as const, action: input.default, text: input.advice, checks };
  if (!model || input.lang !== 'en') return fallback;
  const facts = pendulumAgent.facts(input.result, 'en').map(fmt);
  const fields = {
    allowed: input.allowed.join(', '), default: input.default, reason_text: input.reason,
    advice_text: input.advice, facts: facts.join(', '), trial_count: input.trials, reading_count: input.readings,
  };
  const prompt = labCoachPrompt.replace(/\{(\w+)\}/g, (_, key: keyof typeof fields) => String(fields[key]));
  try {
    const raw = await withTimeout((async () => {
      const generate = typeof model === 'function' ? model : await generatorIfReady(model);
      return generate ? generate(prompt, TIMEOUT) : '';
    })(), TIMEOUT);
    const parsed = JSON.parse(raw) as { action: Action; say: string } | null;
    checks.json = true;
    if (!parsed || !input.allowed.includes(parsed.action)) return fallback;
    checks.allowed = true;
    const text = parsed.say;
    if (Object.keys(parsed).length !== 2 || typeof text !== 'string' || !text.trim() || text.length > 200 ||
      /[\n*#<>{}`]|^\s*[-+]/.test(text) || text.split(/[.!?]+(?:\s+|$)/).filter(Boolean).length > 2) return fallback;
    if (!grounded(text, facts)) {
      checks.numbersRejected = true;
      return fallback;
    }
    return { action: parsed.action, text: text.trim(), source: 'model' as const, checks };
  } catch {
    return fallback;
  }
}
