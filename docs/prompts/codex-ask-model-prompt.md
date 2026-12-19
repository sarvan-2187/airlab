# Codex prompt: Ask AirLab with the on-device model

For Codex, as a second job next to the vernier calipers. It works on its own branch, in `packages/ai`, and does not touch the app screens. Sarvan's Claude wires it into the chat sheet after review. Paste the block below into Codex as it is.

```text
You are working on AirLab, an offline phone app (React + Vite PWA, TypeScript strict, npm workspaces) that turns a phone into a physics practical instructor. Other agents and two teammates are working in the same repo right now, so stay inside the files listed below.

SET UP
git checkout main && git pull origin main && npm install
git checkout -b ai/ask-model
npm run typecheck && npm test && npm run build -w apps/web    # must pass before you change anything

READ FIRST, IN THIS ORDER
1. CONTEXT.md sections 4, 9 and 10 (the language model never decides; AI tiers)
2. AGENTS.md (conventions, what not to do)
3. packages/ai/src/agent/router.ts, answer.ts, index.ts (Ask AirLab today: rules only, no model)
4. packages/ai/src/explainer.ts (how a model rewrites text today: rewritePrompt, acceptRewrite, modelExplainer, generatorIfReady, timeouts)
5. packages/ai/src/models.ts and detectTier.ts (models mini 270M, lite 1B, full E2B; how a cached model is found)
6. packages/content/src/ask.ts (intents, phrases, copy keys)
7. packages/ai/test/ask.test.ts and explainer.test.ts

WHAT EXISTS
Ask AirLab answers from the lab rules. route() matches keywords to 8 intents (why, next, result, theory, apparatus, viva, record, demo). askAirLab(input, ctx) builds an AskReply whose numbers come from the run (packages/physics via the agent hooks). It is synchronous, works on every phone, and answers "help" when no keyword matches.

WHAT YOU BUILD
An optional model layer on top. The rules answer always comes first and is always kept. The model can only (a) pick an intent for a question the keywords missed, and (b) reword an English answer. It never writes a number, a cause, a mistake, a correction or an action.

YOU MAY ONLY CREATE OR EDIT
- packages/ai/src/agent/   (new files: model.ts, planner.ts, guard.ts; small edits to answer.ts and index.ts)
- packages/ai/test/        (new: ask-model.test.ts, guard.test.ts)
- packages/ai/src/explainer.ts and packages/ai/src/index.ts: exports only (for example export generatorIfReady), no behaviour change
- packages/ai/playground/  (a test panel, see step 5)
- packages/content/src/ask.ts: new keys only, appended to the EN object; change no existing key
- docs/plans/ask-model.md
Nothing else. Not apps/web (Sarvan's Claude is editing AskSheet.tsx right now), not packages/contracts, not packages/physics, not package.json. No new npm dependencies.

STEPS. Stop after each with tests passing and a commit.

1. guard.ts: the safety check, generalised from acceptRewrite.
   acceptAnswer(source: string, reply: string): string | null. source is the rules answer (text plus lines joined). Return null unless ALL hold:
   - every number in the reply appears in the source (compare as written, "9.07" is not "9.1"); the numbers in the source's first sentence all appear in the reply
   - the same units: m/s², %, °, s, m, cm, g, N/m. A unit in the reply that the source lacks rejects it
   - no physics cause words that the source lacks. Keep a list in guard.ts: air, friction, drag, mass, weight, length, string, angle, release, plane, circle, camera, light, timer, reaction, spring, stretch, zero error, parallax. If the reply uses one and the source does not, reject
   - no markup (* # < > { } backticks), no line breaks, no "Here is", "Sure", "As an AI"
   - length at most 1.6 times the source plus 40 characters, at least 20 characters
   - strip <start_of_turn>, <end_of_turn> and wrapping quotes before checking
   Tests first: a reply that adds a number, rounds one, drops the main number, adds "air resistance", changes a unit, uses markup, runs long, and a good reply that passes.

2. planner.ts: intents for odd phrasings.
   planIntent(text: string, generate: Generate, timeoutMs = 4000): Promise<{ intent: AskIntent; experiment?: Builtin } | null>
   - The prompt lists the 8 intents with one plain example each and the experiments (pendulum, spring), and asks for JSON only: {"intent":"why","experiment":"pendulum"}
   - Parse defensively: take the first {...} in the reply (models wrap JSON in code fences), JSON.parse inside try, intent must be in ASK_ORDER, experiment must be a built-in id or absent. Anything else returns null
   - Never call it for an empty question
   Tests: good JSON, JSON in a code fence, extra keys, unknown intent, prose, a throw, a timeout. All failures give null.

3. model.ts: the public entry point.
   refineReply(input: string | AskChip, rules: AskReply, ctx: AskContext, generate?: Generate | null): Promise<AskReply | null>
   - No generate (no model downloaded, Basic tier): resolve null at once. Never start a download
   - rules.intent === 'help' and input is typed text: planIntent, then build the answer with askAirLab({ label: text, intent, experiment }, ctx). The reply is the rules answer for that intent, so the numbers are still the run's
   - Otherwise, for why, next, result and theory, when ctx.lang is 'en': ask the model to reword rules.text plus rules.lines into at most three short sentences for a Class 11 student, keeping every number and unit. Run acceptAnswer; on null keep the rules answer (return null)
   - viva, record, demo, apparatus: return null. Actions, navigate, chips, local and speech are always copied from the rules reply, never from the model. speech.text uses the reworded text only if it passed the guard
   - The returned reply carries source: 'model' (extend the AskReply source type inside packages/ai to 'rules' | 'model') and keeps the rules text in a new field rulesText so the screen can show "Show the lab rules answer"
   - Must resolve, never throw. Total time limit 8 s, then null
   - Mini (270M) may reword but must not plan: plan only when the cached model is lite or full. Find which one is loaded the way explainer.ts does
   Tests with a fake generate: the help case routes to the planned intent with the run's numbers; a reword that passes; a reword that adds a number falls back; a throw falls back; a timeout falls back; Hindi gets null; viva gets null; actions are identical to the rules reply in every case.

4. Copy (packages/content/src/ask.ts, append only): 'ask.model' "Worded by the on-device model", 'ask.showRules' "Show the lab rules answer", 'ask.thinking' "Wording it more simply". Plain words, no em dashes.

5. Playground (packages/ai/playground): a panel where you type a question, pick a canned run result (use mockRunResult from @airlab/contracts and a 45° release), and see the rules answer, the model reply, and whether the guard passed. Run 20 questions on each model you can load (mini, lite) and write the pass rate and median time per model in docs/plans/ask-model.md. If the guard rejects more than half of a model's replies, say so plainly; it means that model should not reword at all.

RULES THAT DO NOT BEND
- No server, no network calls except the model files the app already downloads. No analytics.
- The language model never decides. If you are unsure whether something counts as deciding, it does; leave it to the rules.
- Every model call has a timeout and a rules fallback. Basic-tier phones must behave exactly as today.
- Copy: plain words, short sentences, no em dashes, no hype, numbers with units.

CHECK BEFORE EVERY COMMIT
npm run typecheck && npm run lint && npm test && npm run build -w apps/web

GIT
- Commit messages start with "ai: ". Small commits, one step each.
- Push only the branch ai/ask-model. Never push to main, never force-push, never merge.
- Pull main before each step (git pull origin main --no-rebase). If package-lock.json conflicts, take main's version and run npm install.

WHEN YOU STOP
Write docs/plans/ask-model.md: steps done, test count, pass rates from step 5, what is not done, and a "Hookup for Sarvan" section with the exact code AskSheet.tsx needs (show the rules reply at once, call refineReply, swap in the result with the ask.model tag and a Show the lab rules answer toggle). Then report the branch and the last commit.
```

## After Codex finishes

Tell Claude: "review ai/ask-model and merge it". Claude checks it stays in its files, reruns every check, tries the guard with a few bad replies of its own, wires `refineReply` into `AskSheet.tsx`, and merges. If the pass rate for a model is under half, rewording stays off for that model.
