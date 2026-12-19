import { describe, expect, it, vi } from 'vitest';
import { explanationTemplate } from '@airlab/content';
import { mockRunResult } from '@airlab/contracts';
import { acceptRewrite, createExplainer, modelExplainer, rewritePrompt } from '../src/explainer';
import type { Generate } from '../src/explainer';

const result = mockRunResult(); // 45° release, 7.2% low, 9.07 -> 9.78
const template = explanationTemplate(result, 'en');
const reply = (text: string): Generate => async () => text;

describe('acceptRewrite', () => {
  const good =
    'Your 45° release explains a 7.2% low g, because a wide swing is slower than the formula expects. ' +
    'Correcting for the angle moves g from 9.07 m/s² to 9.78 m/s².';

  it('accepts a plain rewrite that keeps every number and unit', () => {
    expect(acceptRewrite(template, good)).toBe(good.replace(/(\d) m\/s²/g, '$1\u00a0m/s²'));
  });

  it('strips quotes and the end-of-turn marker', () => {
    expect(acceptRewrite(template, `"${good}"<end_of_turn>`)).not.toBeNull();
  });

  it.each([
    ['a changed number', good.replace('9.78', '9.81')],
    ['a dropped number', good.replace(' to 9.78 m/s²', '')],
    ['an added number', `${good} Gravity is 9.8 m/s² on Earth.`],
    ['a dropped unit', good.replace(/°/g, ' degrees')],
    ['markdown', `**${good}**`],
    ['a preamble', `Here is the rewrite: ${good}`],
    ['a list', good.replace('. ', '.\n')],
    ['an empty reply', ''],
    ['a long ramble', `${good} ${'It swings and swings. '.repeat(20)}`],
  ])('rejects %s', (_why, text) => {
    expect(acceptRewrite(template, text)).toBeNull();
  });
});

describe('modelExplainer', () => {
  it('shows the model text when it passes the checks', async () => {
    const text = 'Your 45° release explains a 7.2% low g. With the angle fixed, g goes from 9.07 m/s² to 9.78 m/s².';
    await expect(modelExplainer('lite', reply(text)).explain(result, 'en')).resolves.toContain('goes from 9.07');
  });

  it('falls back to the template when the model invents a number', async () => {
    await expect(modelExplainer('lite', reply('Your g is 9.81 m/s², which is perfect.')).explain(result, 'en')).resolves.toBe(template);
  });

  it('falls back to the template when the model fails or times out', async () => {
    const fails: Generate = async () => {
      throw new Error('no reply within 8 s');
    };
    await expect(modelExplainer('lite', fails).explain(result, 'en')).resolves.toBe(template);
  });

  it('gives the template for Hindi, Telugu and Tamil without calling the model', async () => {
    const generate = vi.fn(reply('anything'));
    for (const lang of ['hi', 'te', 'ta'] as const) {
      await expect(modelExplainer('lite', generate).explain(result, lang)).resolves.toBe(explanationTemplate(result, lang));
    }
    expect(generate).not.toHaveBeenCalled();
  });

  it('asks only for a rewrite, with the finished sentence in the prompt', () => {
    const p = rewritePrompt(template);
    expect(p).toContain('Keep every number');
    expect(p).toContain('9.78 m/s²');
    expect(p).not.toContain('\u00a0');
  });
});

describe('createExplainer', () => {
  it('Basic never touches a model', async () => {
    const ready = vi.fn(async () => reply('x'));
    expect((await createExplainer('basic', ready)).tier).toBe('basic');
    expect(ready).not.toHaveBeenCalled();
  });

  it('Lite uses the Lite model when it is ready', async () => {
    expect((await createExplainer('lite', async (id) => (id === 'lite' ? reply('x') : null))).tier).toBe('lite');
  });

  it('Lite drops to Basic when the model is not downloaded or fails to load', async () => {
    expect((await createExplainer('lite', async () => null)).tier).toBe('basic');
  });

  it('Lite uses Mini (270M) when only Mini is on the phone, still as the Lite tier', async () => {
    const ready = vi.fn(async (id: string) => (id === 'mini' ? reply('x') : null));
    expect((await createExplainer('lite', ready)).tier).toBe('lite');
    expect(ready.mock.calls.map((c) => c[0])).toEqual(['lite', 'mini']);
  });

  it('Full drops to Lite, then Basic', async () => {
    expect((await createExplainer('full', async (id) => (id === 'lite' ? reply('x') : null))).tier).toBe('lite');
    expect((await createExplainer('full', async () => null)).tier).toBe('basic');
  });

  it('with the real loader and no model in the browser, gives Basic', async () => {
    vi.stubGlobal('caches', { open: async () => ({ match: async () => undefined }) });
    expect((await createExplainer('lite')).tier).toBe('basic');
    vi.unstubAllGlobals();
  });
});
