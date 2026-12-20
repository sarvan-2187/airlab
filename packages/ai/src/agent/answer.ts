// Ask AirLab answers. Every number and cause comes from the physics result
// through the experiment's agent hooks; the text around them comes from
// packages/content. No model is called here, so this is the Basic-tier answer
// and the one any model rewording is checked against.
import { askT, experimentTitle, explanationTemplate, spokenFeedback, springExplanation, springRecordT } from '@airlab/content';
import type { AskIntent, SpringKey } from '@airlab/content';
import { pendulumAgent } from '@airlab/content/experiments/pendulum';
import { springAgent } from '@airlab/content/experiments/spring';
import type { SpringAgentResult } from '@airlab/content/experiments/spring';
import type { ExperimentId, Fact, Lang, NextStep, RunResult } from '@airlab/contracts';
import { route, scriptLang } from './router';

/** The two experiments with their own screens; the only ones the chat can drive today. */
export type Builtin = 'pendulum' | 'spring';

export type AskContext = {
  lang: Lang;
  /** The experiment on screen, if any. */
  focus?: ExperimentId;
  /** The latest run of each built-in experiment this phone has. */
  pendulum?: { result: RunResult; demo: boolean };
  spring?: { result: SpringAgentResult; demo: boolean };
  /** Which of the two was run last. */
  latest?: Builtin;
};

/** A navigation the app performs for the student, always with Undo. */
export type AskAction = { kind: 'viva' | 'record' | 'demo'; experiment: Builtin; label: string; done: string };

/** A suggestion button; tapping it asks again without retyping. */
export type AskChip = { label: string; intent: AskIntent; experiment?: ExperimentId; topic?: string };

export type AskReply = {
  intent: AskIntent | 'help';
  /** The main answer, in English like the rest of the UI. */
  text: string;
  /** Short facts or list items under the answer. */
  lines: string[];
  /** The same advice in the student's language, when that is not English. */
  local?: string;
  /** What Read aloud says, and in which language. */
  speech: { text: string; lang: Lang };
  /** Done at once by the app, which shows Undo. */
  navigate?: AskAction;
  /** Offered as buttons. */
  actions: AskAction[];
  chips: AskChip[];
  /** Always "rules" here; a model answer would say so. */
  source: 'rules';
};

const BUILTINS: readonly ExperimentId[] = ['pendulum', 'spring'];
const isBuiltin = (id: ExperimentId): id is Builtin => BUILTINS.includes(id);
const name = (id: ExperimentId) => experimentTitle(id).toLowerCase();

export function fmt(f: Fact): string {
  const v = f.value.toFixed(f.digits);
  return f.unit ? `${f.label}: ${v} ${f.unit}`.replace(' °', '°') : `${f.label}: ${v}`;
}

function action(kind: AskAction['kind'], experiment: Builtin): AskAction {
  const exp = name(experiment);
  return { kind, experiment, label: askT(`ask.do.${kind}`, { exp }), done: askT(`ask.done.${kind}`, { exp }) };
}

function chips(experiment: ExperimentId, hasRun: boolean): AskChip[] {
  const run: AskChip[] = [
    { label: askT('ask.chip.why'), intent: 'why', experiment },
    { label: askT('ask.chip.next'), intent: 'next', experiment },
    { label: askT('ask.chip.viva'), intent: 'viva', experiment },
  ];
  const none: AskChip[] = [
    { label: askT('ask.chip.demo'), intent: 'demo', experiment },
    { label: askT('ask.chip.apparatus'), intent: 'apparatus', experiment },
  ];
  return [...(hasRun ? run : none), { label: askT('ask.chip.theory'), intent: 'theory', experiment }];
}

function reply(intent: AskReply['intent'], text: string, ctx: AskContext, experiment: ExperimentId, extra: Partial<AskReply> = {}): AskReply {
  const hasRun = isBuiltin(experiment) && Boolean(ctx[experiment]);
  const local = extra.local;
  return {
    intent,
    text,
    lines: [],
    actions: [],
    chips: chips(experiment, hasRun),
    source: 'rules',
    speech: local ? { text: local, lang: ctx.lang } : { text: [text, ...(extra.lines ?? [])].join(' '), lang: 'en' },
    ...extra,
  };
}

/** The experiment a message is about: the one it names, else the one on screen, else the last one run. */
function pick(named: ExperimentId | undefined, ctx: AskContext): ExperimentId {
  return named ?? ctx.focus ?? ctx.latest ?? 'pendulum';
}

/** Words in almost every theory question; they say nothing about which card is meant. */
const GENERIC = new Set(['explain', 'what', 'does', 'this', 'that', 'with', 'period', 'time', 'formula', 'theory', 'work', 'works', 'mean', 'meaning', 'about', 'please', 'concept', 'derive']);

/** Theory card whose words best match the question; the first card (the formula) when none do. */
function bestCard<T extends { id: string; title: string; body: string }>(cards: T[], question: string, topic?: string): T | undefined {
  if (topic) return cards.find((c) => c.id === topic) ?? cards[0];
  const words = new Set((question.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => !GENERIC.has(w)));
  let best = cards[0];
  let score = 0;
  for (const c of cards) {
    const s = (`${c.title} ${c.body}`.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => words.has(w)).length;
    if (s > score) {
      best = c;
      score = s;
    }
  }
  return best;
}

/** Answers one message or chip. Always returns; anything it cannot place gets the help answer. */
export function askAirLab(input: string | AskChip, ctx: AskContext): AskReply {
  const text = typeof input === 'string' ? input : input.label;
  // A question typed in Hindi, Telugu, Tamil or Kannada gets its "In your language" line in that language.
  const typed = typeof input === 'string' ? scriptLang(input) : null;
  if (typed) ctx = { ...ctx, lang: typed };
  const routed = typeof input === 'string' ? route(input) : { intent: input.intent, experiment: input.experiment };
  const topic = typeof input === 'string' ? undefined : input.topic;
  const experiment = pick(routed.experiment, ctx);
  const intent = routed.intent;
  const exp = name(experiment);

  if (!intent) return reply('help', askT('ask.help'), ctx, experiment);
  if (!isBuiltin(experiment)) return reply(intent, askT('ask.soon', { exp }), ctx, 'pendulum');

  const hooks = experiment === 'pendulum' ? pendulumAgent : springAgent;
  const run = bind(experiment, ctx);

  switch (intent) {
    case 'theory': {
      const cards = hooks.theory(ctx.lang);
      const card = bestCard(cards, text, topic);
      if (!card) return reply('help', askT('ask.help'), ctx, experiment);
      return reply('theory', card.title, ctx, experiment, {
        lines: [card.body],
        chips: cards.filter((c) => c.id !== card.id).map((c) => ({ label: c.title, intent: 'theory', experiment, topic: c.id })),
      });
    }
    case 'apparatus':
      return reply('apparatus', askT('ask.apparatus', { exp }), ctx, experiment, {
        lines: hooks.apparatus(ctx.lang).map((a) => (a.home ? `${a.name} (${askT('ask.atHome')}: ${a.home})` : a.name)),
        actions: run ? [] : [action('demo', experiment)],
      });
    case 'demo': {
      const go = action('demo', experiment);
      return reply('demo', askT('ask.opening.demo', { exp }), ctx, experiment, { navigate: go });
    }
  }

  // Everything below needs a run.
  if (!run) return reply(intent, askT('ask.noRun', { exp }), ctx, experiment, { actions: [action('demo', experiment)] });
  const head = `${askT('ask.lastRun', { exp })}${run.demo ? ` ${askT('ask.demoTag')}` : ''}`;

  switch (intent) {
    case 'viva':
    case 'record': {
      const go = action(intent, experiment);
      return reply(intent, askT(`ask.opening.${intent}`, { exp }), ctx, experiment, { navigate: go });
    }
    case 'result':
      return reply('result', head, ctx, experiment, { lines: run.facts().map(fmt), actions: [action('record', experiment)] });
    case 'next':
      return reply('next', askT('ask.next'), ctx, experiment, {
        lines: run.next().map((s) => s.text),
        local: run.local(),
        actions: run.mistake ? [] : [action('viva', experiment)],
      });
    case 'why':
      return reply('why', run.why(), ctx, experiment, {
        lines: run.mistake ? run.next().map((s) => s.text) : [],
        local: run.local(),
        actions: [action('viva', experiment)],
      });
  }
}

/** One experiment's latest run, seen through its agent hooks. */
type Bound = { demo: boolean; mistake?: string; facts(): Fact[]; next(): NextStep[]; why(): string; local(): string | undefined };

function bind(experiment: Builtin, ctx: AskContext): Bound | undefined {
  const { lang } = ctx;
  if (experiment === 'pendulum') {
    const run = ctx.pendulum;
    if (!run) return undefined;
    const r = run.result;
    return {
      demo: run.demo,
      mistake: r.mistakes[0]?.id,
      facts: () => pendulumAgent.facts(r, lang),
      next: () => pendulumAgent.nextSteps(r, lang),
      why: () => explanationTemplate(r, 'en'),
      // Already written in all five languages for the spoken feedback.
      local: () => (lang === 'en' ? undefined : spokenFeedback(r, lang)),
    };
  }
  const run = ctx.spring;
  if (!run) return undefined;
  const r = run.result;
  const main = r.mistakes[0]?.id;
  return {
    demo: run.demo,
    mistake: main,
    facts: () => springAgent.facts(r, lang),
    next: () => springAgent.nextSteps(r, lang),
    why: () => springExplanation(r),
    local: () => (lang === 'en' || !main ? undefined : springRecordT(`spring.${main}.advice` as SpringKey, lang)),
  };
}
