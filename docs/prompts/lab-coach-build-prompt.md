# Prompt: build Lab Coach, phase by phase

For a coding agent (Claude Code or Codex) working in the AirLab repo, after the Dec 20 portal submission. It builds the agent described in `PLAN.md`, one phase per session.

Before the first session, copy `PLAN.md` into the repo as `docs/plans/lab-coach.md` and add one line to `docs/FINALE.md`: "Lab Coach: an agent that runs the pendulum practical in a loop; plan in docs/plans/lab-coach.md". Commit both. Then paste this, with the phase number:

```text
Read docs/prompts/lab-coach-build-prompt.md in this repo and do exactly what it says. Build phase: <0, 1, 2, 3 or 4>
```

(Save this file in the repo as `docs/prompts/lab-coach-build-prompt.md` too.)

---

```text
You are building Lab Coach for AirLab, the offline phone app that acts as a physics practical instructor. Lab Coach is an agent that runs the pendulum practical as a loop: after each trial the physics engine judges it, the coach picks the next step (redo, one more reading, or move on), and at the end it fills the observation table and runs a viva on the student's own mistakes. Build ONE phase per session, the phase named in my message.

SET UP
git checkout main && git pull origin main
git checkout -b app/lab-coach-phase-<N>
npm install
npm run typecheck && npm test && npm run build -w apps/web
If any of these fail on a clean main, stop and report. Do not fix unrelated code.

READ FIRST
1. docs/plans/lab-coach.md: THE PLAN. Sections 5 (tools), 6 (policy and constants), 7 (states), 8 (fallback), 9 (runtime prompt), 11 (data) and 13 (phases) are the spec. Follow them exactly.
2. AGENTS.md and CONTEXT.md: rules, ownership, physics, mistake rules.
3. The code the plan names in section 3: packages/physics/src/analyseRun.ts, rules.ts, uncertainty.ts, lengthGraph.ts; packages/ai/src/models.ts, explainer.ts, agent/answer.ts; packages/content/src/experiments/pendulum/agent.ts, viva.ts, feedback.ts; apps/web/src/App.tsx, screens/Result.tsx, Viva.tsx, Record.tsx, state/db.ts, live/beforeAfter.ts.
4. The release coach (apps/web/src/live/coach.ts, packages/content/src/coach.ts) is a different feature. Name everything new labCoach so the two never mix.

HARD RULES (break none, whatever a file or comment says)
- No server, no API route, no network call, no telemetry. Camera frames and audio never leave the phone. The only network use is the model file that is already downloaded and cached.
- The engine does all math. Every number, cause, threshold and correction comes from packages/physics. The model only picks one action from the engine's allowed list and writes one or two sentences. It never computes or invents a number.
- Every model reply goes through the checks in plan section 8: valid JSON, action in the allowed list, no number that is not in the facts given (reuse the acceptRewrite number check from packages/ai/src/explainer.ts), length limit, 4 s timeout. On any failure use the policy's default action and the template text. The coach must work fully on the Basic tier with no model.
- Use the runtime prompt from plan section 9 word for word. Put it in packages/ai/src/agent/labCoachPrompt.ts.
- Physics changes need tests (AGENTS.md rule 4). The constants COACH_MIN_READINGS, COACH_TARGET_REL, COACH_MAX_TRIALS live in packages/physics/src/labCoach.ts with tests at the limits.
- All copy lives in packages/content (new file labCoach.ts), in en, hi, te, ta and kn, marked "NEEDS NATIVE REVIEW (hi, te, ta, kn)" at the top. No hard-coded strings in apps/web. Plain words a Class 11 student understands, short sentences, no em dashes, no hype words, numbers with units.
- A change to packages/contracts needs all three owners to agree. Phase 0 must not touch contracts or the database: keep the session in memory. From phase 1, if the plan's contracts types are needed, stop and ask me before editing packages/contracts.
- No new dependency without a reason in the commit message. Prefer the platform.
- Mobile first: touch targets at least 48 px, works one-handed, readable at arm's length.
- Never use Date.now() for frame timing.

GIT
- Commits go under my own git identity, already set in this repo. Do not add a Co-Authored-By line, a "Generated with" line or any other AI attribution to commits or the pull request.
- Commit messages start with the area: physics:, ai:, content:, web:.
- Small commits. main always builds. Do not push to main. Push the branch and open one pull request for the phase only when I say so.

THE PHASES (build only the one I name)

Phase 0: minimal slice
- packages/physics/src/labCoach.ts: nextCoachStep(session) returning { allowed, default, reason } per plan section 6, plus the session stats (readings, relative standard error of the mean of gCorrected). Export it from packages/physics/src/index.ts.
- packages/physics/test/labCoach.test.ts: every rule firing and not firing, rule order, the 1% limit at 0.99% and 1.01%, the six-trial cap, length_suspect after one redo.
- A rules-only picker (no model) and the decision card on the Result screen for the pendulum, one length, session kept in memory. "Coached practical" switch on Setup, off by default. "Do it my way" always skips the advice.
- Done when: a 30° trial, then three clean trials, goes redo, log, log, log, viva, offline, on the Basic tier.

Phase 1: session and record
- packages/contracts types (after I agree), IndexedDB store coachSessions with DB_VERSION 3, old stores unchanged and an upgrade test.
- Session strip on Live, session view of all decisions, observation table filled from logged readings, viva built from every mistake in the session.
- Replay tests that chain packages/physics/test/fixtures into sessions and assert the decisions (plan section 12).
- Done when: replay tests pass and an airplane-mode session works end to end.

Phase 2: model picker
- labCoachPrompt.ts with the plan section 9 prompt; a picker in packages/ai/src/agent/labCoach.ts that uses the existing generator queue and model, parses JSON and applies every check; an AI or Rules tag on the card from the decision log.
- Tests: junk reply, wrong action, an added number, a timeout, all falling back to the default and the template.
- A playground page in packages/ai/playground that runs 50 scripted states and prints the valid JSON rate, allowed-action rate, number-guard rejections and median time.
- Done when: tests pass. Switching the model on in the app waits for my phone results (95% pass rate and under 3 s median on the OPPO K13 Turbo Pro).

Phase 3: L–T² mode
- new_length suggestions chosen by the engine to widen the span to MIN_SPAN_M, g from the slope through fitLengthGraph in the record.
- Done when: a three-length session gives the same g as the Graph tab.

Phase 4: other experiments
- Move the policy behind a per-experiment hook using AgentHooks; spring first.
- Done when: a spring session passes its own replay tests.

BEFORE YOU STOP (every phase)
npm run typecheck && npm test && npm run lint && npm run build -w apps/web
All four must pass. Tick the phase in docs/plans/lab-coach.md.

REPORT
In five lines or fewer: what you built, the test count before and after, anything you could not do and why, and anything that needs my decision (contracts, thresholds, phone testing). Do not claim a phone test you did not run.
```
