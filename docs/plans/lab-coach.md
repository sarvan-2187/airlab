# PLAN: Lab Coach, an agent that runs the pendulum practical

Status: plan only, written Dec 20. Not in the prototype scope (CONTEXT.md section 5, frozen until Dec 20 18:00 IST). Add one line to `docs/FINALE.md` before any code. Build after the portal submission.

## 1. Goal

Today the student runs one trial, reads the result and decides alone what to do next. Lab Coach runs the whole practical as a loop. It watches each trial, has the physics engine judge it, then decides the next step itself: redo the trial, take one more reading, or move on. When the readings are good enough, it fills the observation table and runs a viva built from the mistakes this student actually made.

**What makes it agentic:** it chooses its own next action from a fixed set, acts on the app (opens a screen, logs a reading, starts the viva), and keeps going until a stop condition holds. The student sees each decision and its reason.

**What it never does:** compute a number, pick a cause or invent a correction. `packages/physics` does all of that. AGENTS.md rule 3 holds: the model only picks from actions the engine allows and words the message.

## 2. First experiment: pendulum only

The pendulum has the richest engine (`analyseRun`, five rules, AGM correction, `gUncertainty`, the L–T² graph) and live tracking. Other experiments join later through their `AgentHooks` (section 13, phase 4).

## 3. What it builds on (real files)

| Need | Already in the repo |
| --- | --- |
| Judge a trial | `analyseRun(samples, cal)` and `analyseRunDetail` in `packages/physics/src/analyseRun.ts`; rules and thresholds in `packages/physics/src/rules.ts` (`RULE_ORDER`, `WIDE_RELEASE_DEG`, `G_RANGE`) |
| Error of one trial | `RunResult.gUncertainty` from `packages/physics/src/uncertainty.ts` (δL/L + 2δT/T) |
| Several lengths | `fitLengthGraph` in `packages/physics/src/lengthGraph.ts`; `apps/web/src/state/graphRuns.ts` (`countsForGraph`, `toReading`) |
| Did the retry fix it | `compareRuns` in `apps/web/src/live/beforeAfter.ts` |
| Facts the model may quote | `pendulumAgent.facts()` and `nextSteps()` in `packages/content/src/experiments/pendulum/agent.ts`; `Fact` in `packages/contracts/src/experiment.ts` |
| Words and viva | `explanationTemplate`, `spokenFeedback`, `vivaFor(mistake, lang)` in `packages/content` |
| On-device model | `loadLlm`, `gemmaPrompt`, `MODEL_URLS` (mini, lite, full) in `packages/ai/src/models.ts`; queue, timeouts and the number guard `acceptRewrite` in `packages/ai/src/explainer.ts`; tier pick in `detectTier.ts` and `apps/web/src/state/ai.ts` |
| Chat and actions with Undo | `askAirLab` in `packages/ai/src/agent/answer.ts`; `apps/web/src/components/ask/` (AskSheet, UndoBar) |
| Screens and flow | `apps/web/src/App.tsx` (screens setup, live, result, viva, record, graph); `screens/Live.tsx`, `Result.tsx`, `Viva.tsx`, `Record.tsx` |
| Voice | `speak`, `stopSpeaking` in `packages/ai/src/speech.ts` |
| Storage | `apps/web/src/state/db.ts` (IndexedDB `airlab`, version 2, stores `runs` and `expRuns`) |
| Test data | `packages/physics/test/fixtures/*.json` (from `analysis/export_fixtures.py`), `analysis/labels.csv`, `analysis/iris/`, `analysis/make_synthetic.py` |

Name clash: `apps/web/src/live/coach.ts` and `packages/content/src/coach.ts` are the release coach ("Bring it lower"). The new code uses `labCoach` everywhere so the two never mix.

## 4. The loop

```
start (length typed, language set)
  -> trial: Live screen records as today
  -> judge_trial: engine returns RunResult + session stats
  -> policy (engine) lists the allowed next actions and a default
  -> picker (model, or rules on Basic) chooses one allowed action and words it
  -> act: ask_redo | ask_reading | log_reading | start_viva
  -> repeat until start_viva, then the record screen
```

## 5. The tool set (fixed, five tools)

The model never calls code directly. It returns one action name from the allowed list; the app runs it.

| Tool | Input | What the app does | Who computes |
| --- | --- | --- | --- |
| `judge_trial` | trial id | Runs `analyseRun`, adds the trial to the session, updates stats | Engine. Always runs after every trial; the model cannot skip it |
| `ask_redo` | mistake id from the trial | Shows the redo card with that mistake's advice (`spokenFeedback`), speaks it, returns to Live at the same length | Engine picks the mistake |
| `ask_reading` | `same_length` or `new_length` | Asks for one more trial; for `new_length` suggests a length that widens the span (engine picks it) | Engine picks the length |
| `log_reading` | trial id | Adds the clean trial to the observation table | Engine checks it is clean |
| `start_viva` | none | Builds the viva from the session's mistakes and opens it | Engine lists the mistakes |

## 6. The policy (deterministic, in physics)

New pure module `packages/physics/src/labCoach.ts`, with tests. It decides which actions are allowed and which is the default. The model may only choose among the allowed ones.

Constants (definitive choices, each with its reason):

- `COACH_MIN_READINGS = 3`: three clean readings is what the CBSE record table expects, and what `fitLengthGraph` needs.
- `COACH_TARGET_REL = 0.01`: stop when the standard error of the mean of the logged `gCorrected` values is at or under 1% of their mean. One clean run already has about 0.5 to 1% `gUncertainty`, so a 5% target would stop after the first trial and the loop would decide nothing.
- `COACH_MAX_TRIALS = 6`: after six trials the coach moves on with a note, so a student with a broken setup is never stuck.
- `COACH_MIN_SPAN_M = MIN_SPAN_M` (0.4 m, from `lengthGraph.ts`) when the student chose the L–T² mode.

Rules, in order. Step A runs after each trial, step B after a reading is logged.

1. Trials = 6: allowed `start_viva` only, with reason `max_trials`.
2. A: trial has a mistake (`mistakes[0]` exists): allowed `ask_redo` (default). For `length_suspect` after one redo at a rechecked length, `log_reading` is allowed too.
3. A: trial is clean: allowed `log_reading` only. The app runs it at once, then step B.
4. B: readings < 3: allowed `ask_reading` only.
5. B: readings ≥ 3 and relative SEM > 1%: allowed `ask_reading` (default) or `start_viva`.
6. B: readings ≥ 3 and relative SEM ≤ 1%: allowed `start_viva` (default) or `ask_reading`.

Signature: `nextCoachStep(session: CoachSession): { allowed: CoachAction[]; default: CoachAction; reason: CoachReason }`. `CoachReason` is an id plus the engine figure behind it (for example `{ id: 'wide_release', value: 31.2 }`), never text.

## 7. State machine

| State | Enters when | Leaves to |
| --- | --- | --- |
| `setup` | Coached mode chosen on Setup | `recording` |
| `recording` | Start pressed on Live | `judging` when the run stops |
| `judging` | Run stopped | `deciding` after `judge_trial` |
| `deciding` | Stats updated | `redo`, `reading`, `viva` |
| `redo` | `ask_redo` chosen | `recording` |
| `reading` | `log_reading` and/or `ask_reading` | `recording`, or `viva` |
| `viva` | `start_viva` | `record` |
| `record` | Viva done | end; table and interpretation box filled from the session |

The student can always leave the loop: "Do it my way" on any decision card keeps the trials as normal runs.

## 8. Offline, on-device and fallback

- No server, no network after the model download (CONTEXT.md section 11). The coach uses the model already cached by `downloadLite` or `downloadModel`; it never asks for a new download.
- **Basic tier (no WebGPU):** the policy's default is the action, and the message comes from a content template. The coach is fully usable with no model. This is the reference behaviour.
- **Lite and Full:** the model picks from `allowed` and writes one or two sentences. Run through the existing generator queue with a 4 s timeout (shorter than `EXPLAIN_TIMEOUT_MS`, because the student is waiting at the pendulum).
- **The model is overruled when:** the reply is not valid JSON, the action is not in `allowed`, the text has any number not in the facts given to it (reuse the `acceptRewrite` number check), it is too long, or it times out. Then the default action and the template text are used. The decision log records `source: 'rules'` or `source: 'model'`.
- English only for model text in the first version (same as `modelExplainer` today). Hindi, Telugu, Tamil and Kannada use templates, spoken with `speak`.

## 9. Lab Coach runtime system prompt (on-device model)

Gemma has no system role, so this text is sent as the start of the user turn through `gemmaPrompt`. The app fills the braces. Keep it this short: small models follow short prompts better.

```text
You are Lab Coach in a school physics practical: the simple pendulum.
The physics engine has judged the student's last trial. You choose the next step and tell the student in plain words.

Rules:
1. Choose exactly one action from ALLOWED. Never choose anything else.
2. Never write a number unless it appears in FACTS, written exactly the same, with its unit.
3. Never give a cause or advice that is not in REASON or ADVICE.
4. Write at most two short sentences for a Class 11 student. No lists, no markup.
5. Reply with JSON only: {"action": "<one of ALLOWED>", "say": "<your words>"}

Tools the app runs for you:
- ask_redo: the student repeats the trial at the same length.
- ask_reading: the student takes one more trial.
- log_reading: the trial goes into the observation table.
- start_viva: the practical ends and the viva starts.

ALLOWED: {allowed}
DEFAULT: {default}
REASON: {reason_text}
ADVICE: {advice_text}
FACTS: {facts}
TRIALS SO FAR: {trial_count}, clean readings: {reading_count}
```

`{facts}` comes from `pendulumAgent.facts(result, 'en')`, formatted like `fmt()` in `answer.ts`. `{reason_text}` and `{advice_text}` come from content templates. The app parses the JSON and applies the checks in section 8.

## 10. UI changes

- **Setup:** no switch. Lab Coach is part of every practical. The professor for the student's language introduces themselves in a speech bubble on the same card as the lesson ("I will watch every trial and tell you what to do next.") and, for the pendulum, asks "How will you find g?" with **One length** or **L–T² graph**. (Changed on 20 December 2026 at Sarvan's request: a toggle hid the coach.)
- **One guide:** the professor (Prof. Ira, Arjun, Lasya, Kathir or Nila, by language) teaches the lesson, coaches each trial and opens the viva. Faces are cropped from each professor's `pose-1.webp` into `professors/<lang>/face-96.webp` and `face-192.webp`. The headset robot (`apps/web/public/mascots/`) is only Ask AirLab. (20 December 2026: Sarvan asked for one guide, the professor, instead of a separate coach robot.)
- **The other seven experiments:** `packages/physics/src/expCoach.ts` maps each engine's mistakes to redo, check or more, with a minimum and a cap on readings and a precision target. `ExpCoach` shows the professor's decision on each result screen.
- **Live:** a small strip with the professor's face, reading dots (logged out of 3), the trial number out of 6 and the tip for this trial (the fix after a redo, or the next length). The release coach keeps working as it is.
- **Decision card** after each trial, on the Result screen: the professor's face with a speech bubble that says the decision in the first person ("I am asking you to repeat trial 3."), **Why** with the engine figure ("Wide release · 31.0°"), the advice, the reading dots, the always-open decision log ("What I decided"), and one primary button that does the action. A secondary "Do it my way" button skips the advice. Shows a small "AI" or "Rules" tag from the decision log.
- **Session view:** the trial list with each decision, so the judge sees "AI chose to repeat trial 3".
- **Observation table:** filled from logged readings in `Record.tsx`; the interpretation box stays empty for the student.
- **Viva:** `Viva.tsx` gets questions from `vivaFor` for every mistake in the session, main mistake first, then `none`.
- All copy in a new `packages/content/src/labCoach.ts`, five languages, marked NEEDS NATIVE REVIEW like `coach.ts`. Touch targets 48 px.

## 11. Data stored

New IndexedDB store `coachSessions` (bump `DB_VERSION` to 3 in `apps/web/src/state/db.ts`; existing stores unchanged).

```ts
type CoachSession = {
  id: string;
  startedAt: string;            // ISO date, records only
  lang: Lang;
  mode: 'one_length' | 'lt2';
  trials: { runId: string; lengthM: number; mainMistake?: MistakeId }[];
  readings: string[];           // runIds logged into the table
  decisions: { afterRun: string; action: CoachAction; reason: CoachReason; source: 'rules' | 'model'; text: string }[];
  state: CoachState;
};
```

Each trial is still saved as a normal `SavedRun` in `runs`, so Runs and the graph keep working. No frames, no audio and no model output beyond the shown sentence are stored. The `CoachSession`, `CoachAction` and `CoachReason` types go in `packages/contracts/src/labCoach.ts`: a contracts change, so all three owners agree first (AGENTS.md rule 6).

## 12. Testing with recorded footage

- **Policy unit tests** (`packages/physics/test/labCoach.test.ts`): every rule firing and not firing, the 1% SEM limit at 0.99% and 1.01%, the six-trial cap, rule order.
- **Replay sessions:** chain existing fixtures into scripted sessions and assert the decisions. For example `synth_L1.00m_30deg_n6` then three clean 8° fixtures gives `ask_redo (wide_release)`, `log`, `log`, `log`, `start_viva` with viva on `wide_release`. `synth_L0.50m_8deg_too_few_n6` gives `ask_redo (too_few)`.
- **Real clips:** the 26 labelled clips (`analysis/labels.csv`) and the IRIS runs, grouped into sessions per length; the coach's first decision must match the label's mistake. Add `coach_session` rows to `analysis/run_clips.py` output so Python and TypeScript agree.
- **Model checks** in the AI playground (`packages/ai/playground`), on the OPPO K13 Turbo Pro: 50 scripted states. Report valid JSON rate, allowed-action rate, number-guard rejections and time to reply. The model is switched on only if at least 95% of replies pass every check and the median reply is under 3 s; otherwise the coach ships as rules plus templates.
- **App tests:** the state machine with mocked tools; the overrule path when the model returns junk, a wrong action or a new number; DB upgrade from version 2 keeps old runs.

## 13. Milestones

Implementation status, 20 December 2026. Checks below cover the local build.

- [x] Phase 0. In offline Chromium the wide demo prompted a redo. Three careful readings led to the viva.
- [x] Phase 1. The session log, observation table and viva worked offline. Upgrading a seeded version 2 database preserved both old stores. Skipping the coach restored the normal result.
- [x] Phase 2. The picker, fallback tests and 50-window playground are implemented. The app uses rules until the phone gate passes.
- [x] Phase 3. The three-length demo used 1.00 m, 0.60 m and 0.80 m. A test compares the result to the Graph tab’s fit function on the same readings.
- [x] Phase 4. Spring replay tests and the offline demo reached the record. Spring follows its existing storage path, with scalar summaries saved in the coach session.

Typecheck, 1,317 tests (1,288 before), lint and the production web build passed. Run `python analysis/lab_coach.py` to regenerate the parity fixture. Python and TypeScript agree on the actions for 20 saved synthetic results and 80 IRIS windows. This checks policy agreement, not tracker accuracy.

Remaining checks and decisions

- [ ] Run the whole session in airplane mode on the OPPO K13 Turbo Pro. Run the playground on a cached model. Keep the picker off until at least 95% of replies pass and median latency is below 3 s.
- [ ] Replay the 26 real clips when available. Three saved synthetic detector results differ from their labels (`synth_L1.00m_10deg`, `synth_L1.00m_30deg_turned_n6`, `synth_L1.00m_8deg_turned_n6`). The coach follows the detector. No tracker thresholds were changed.
- [ ] Obtain all three owners’ approval before moving local session types or the experiment hook into shared contracts.
- [ ] Native review of Hindi, Telugu, Tamil and Kannada.


| Phase | Delivers | Done when |
| --- | --- | --- |
| 0. Minimal slice | `labCoach.ts` policy + tests, rules-only picker, decision card after each pendulum trial, one length | A student can go from a 30° trial to the viva with the coach deciding each step, in Basic tier, offline |
| 1. Session and record | `coachSessions` store, session strip, filled observation table, viva from all session mistakes | Replay tests pass; airplane-mode run on the OPPO works end to end |
| 2. Model picker | Runtime prompt, JSON parse, overrule checks, AI or Rules tag | Playground meets the 95% and 3 s bar on the OPPO |
| 3. L–T² mode | `new_length` suggestions, span check, g from the slope in the record | Three-length session gives the same g as the Graph tab |
| 4. Other experiments | Policy hooks per experiment through `AgentHooks` (spring first, it shares the tracker) | Spring session passes its own replay tests |

Phase 0 is the one to demo if time is short: it is safe, fully offline and shows the agent deciding.

## 14. Risks

- **It can look like a rule engine, because mostly it is.** The engine decides what is allowed; the model chooses among few options. Be honest in the pitch: "physics decides what is allowed, the agent decides what to do next and says why". The decision log is the evidence.
- **Small models break JSON or slip in numbers.** Gemma 3 1B and 270M do this often. The overrule path makes it safe, but if most replies are overruled the "AI" tag rarely shows. The playground bar in section 12 decides whether the model ships.
- **Latency at the pendulum.** A student holding a bob will not wait 8 s. The 4 s timeout and template fallback cover it.
- **A wrong redo annoys students.** Thresholds come from the existing tuned rules; the coach adds only the SEM and trial-count limits. "Do it my way" is always one tap.
- **Scope.** It touches Setup, Live, Result, Viva, Record, DB and contracts. Phase 0 avoids contracts and DB by keeping the session in memory.
- **Ownership.** Pendulum screens and the platform are Sarvan's; `packages/ai` and `packages/content` are Account C's; contracts need all three. Agree the split before phase 1.
- **Translations.** New lines in hi, te, ta and kn need native review, as with every other string.

## 15. Future work

**Institutional compliance: teachers add students, assign experiments and monitor each student's runs.** Not built. Requested by Sarvan on 20 December 2026.

- **What it would do:** a teacher creates a class, adds students, assigns experiments with a due date, and sees each student's runs, Lab Coach decisions, viva score and record. The decision log is the evidence a teacher needs: which trials were redone and why.
- **The hard part:** AirLab has no server (AGENTS.md rule 2). A teacher view needs results to leave the phone. Options, cheapest first: a signed export file or QR code the student hands in; local sync over the teacher's phone hotspot; a small sync service that stores only results, never frames or audio. Each changes the privacy promise, so it needs a decision before any code.
- **Risks:** student data of minors (consent, retention, who can see it); copying (a shared export can be edited unless signed); teachers' time (a dashboard nobody opens adds nothing). Pilot with one class before building accounts.
