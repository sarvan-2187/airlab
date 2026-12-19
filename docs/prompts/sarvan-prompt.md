# Sarvan: platform, agent, instruments and board audit

You run six prompts. One is the **experiment platform**, which unblocks Santhosh and Rohith. Two build the **agent features**. Two build **vernier calipers** and the **screw gauge**. The last is the **board audit**.

| # | Prompt | When | Gates |
| --- | --- | --- | --- |
| 0 | Experiment platform | **First**, Dec 19 12:00 to about 16:00 | Gate A (lab home) and Gate B (plan), kept short |
| 1 | Ask AirLab: chat panel and agent core | Dec 19 16:00 onward | A and B |
| 5A | Board audit, part A: research the board norms | Alongside Prompt 1 (it is research, little code) | Report reviewed |
| 2 | Lab agent: planner, coach, tutor, record helper | After Prompt 1 | A and B |
| 5B | Board audit, part B: audit and fix | Dec 20 08:00 to 11:30, on what ships; again for the finale | Report reviewed |
| 3 | Vernier calipers | Last, if time allows before the freeze; otherwise the finale | A and B |
| 4 | Screw gauge | After vernier, reusing it | A and B |

## How to run

1. Pull `main`. Prompt 0 works on `platform/registry`; the others on `exp/<id>` or `agent/<feature>`.
2. Paste one prompt into Claude Code at the repo root and stay with it. Reply "screens approved" at Gate A and "plan approved" at Gate B.
3. When Prompt 0 is merged, message Santhosh and Rohith. They are waiting on it to start coding.
4. If Rohith runs out of usage, take over R-3 (EMI) from `docs/prompts/rohith-prompt.md`, starting from his branch and his docs.

## Team timeline (IST)

| When | Sarvan | Santhosh | Rohith |
| --- | --- | --- | --- |
| Dec 19, 12:00 to 16:00 | Prompt 0: platform | S-1 sonometer: design and mic spike | R-1 viscosity: design and bead spike |
| Dec 19, 16:00 to 24:00 | Prompt 1: Ask AirLab. 5A research | S-1 build | R-1 build |
| Dec 20, 08:00 to 11:30 | 5B audit on what ships. Help with ship gates | S-1 ship gate | R-1 ship gate |
| Dec 20, 12:00 | **Code freeze.** Only what passes its ship gate is shown; the rest stays behind `?dev=1` | | |
| Dec 20, 12:00 to 18:00 | README, video, deck with the new experiments and the chat | | |
| After Dec 20 (if shortlisted) | Prompts 2, 3, 4 and 5B again | S-2, S-3 | R-2, R-3 |

## What I think about this plan (read before starting)

- **10 experiments will not be ready by Dec 20 12:00.** About 24 working hours remain. A realistic prototype: the platform, the pendulum and spring as now, **one new experiment from each of Santhosh and Rohith**, and the chat panel. Everything else is designed now and built for the finale. The judges see the platform and the screens for all ten, which makes the "growing to 10" story believable without shipping half-working labs.
- **The platform is not optional.** The spring was added with `experiment === 'spring'` branches in eight files. Three people adding eight more that way in parallel would end in merge conflicts and broken screens. Prompt 0 fixes this first.
- **Scope and ownership change.** The mentor's direction overrides the Dec 17 freeze, but CONTEXT.md section 5 and the ownership table in AGENTS.md must say so. Prompt 0 updates both. Contract changes need both humans to agree (AGENTS.md rule 6): get the yes in chat before merging Prompt 0.
- **The 1B model cannot reliably pick tools.** Gemma 3 1B makes up arguments and breaks JSON. So the chat's main path is a rule-based router plus search over our own text. The model only rephrases, and on Full tier it may plan short tool chains, checked against a whitelist. Every answer has to work on Basic tier with no model at all.
- **Voice input** needs on-device speech recognition. Chrome on Android may send audio to Google's servers for `SpeechRecognition`, which breaks our "nothing leaves the phone" rule. Leave voice input off unless an on-device path is proven; spoken replies through `speak()` are fine.
- **Translations.** Each new experiment adds about 20 viva questions in five languages. Most will be machine-drafted. Mark them "needs native review" and say so in the README; do not claim they are checked.

---

## Prompt 0: Experiment platform (run first)

```text
You are working on AirLab, an offline phone app that watches a student's physics practical, finds the mistake, explains it, and runs a viva. Read CONTEXT.md, AGENTS.md, docs/prompts/experiment-standard.md, docs/prompts/santhosh-prompt.md and docs/prompts/rohith-prompt.md first. Two teammates will build six new experiments in parallel as soon as this lands, so speed and a clean, small surface matter more than polish. Target: merged to main within about 4 hours.

GOAL
Turn AirLab from a pendulum app with a spring bolted on into a lab with an experiment registry. After this, adding an experiment means adding one folder per package and one registry entry, with no edits to App.tsx, Setup.tsx, Live.tsx or Result.tsx.

WORKFLOW (shortened gates, because others are waiting)
1. Map the current code: every `experiment === 'spring'` branch and every pendulum-only assumption (search App.tsx, Setup.tsx, Live.tsx, Result.tsx, LengthGraph.tsx, settings.ts, frameRun.ts, autoDetect.ts, the Runs and Graph tabs, content keys). Write the list into docs/design/platform/audit.md.
2. GATE A: a quick screens artifact (claude-artifacts tools if available, else docs/design/platform/screens.html) for the new Lab home only: experiments grouped by Class 11 and Class 12, each card with its name, what the phone uses (camera, mic, typed readings, drawn instrument), a Demo button, and a "Coming soon" state for hidden ones; light and dark; same glossy style as the current home. Stop and wait for "screens approved".
3. Use superpowers:brainstorming for the registry design, then superpowers:writing-plans into docs/plans/platform.md. GATE B: stop and wait for "plan approved".
4. Build with superpowers:executing-plans and test-driven development.

WHAT TO BUILD
- ExperimentDef registry (apps/web/src/experiments/registry.ts) with, per experiment: id, class (11 or 12), title and short line keys, sensor kind, ready flag, and lazy loaders for its Setup, Capture, Result, Demo, Working (reel steps), Viva source, Record and agent hooks. Each experiment's code loads as its own chunk.
- Migrate the pendulum and the spring onto it with NO behaviour change. Prove it: all existing tests pass, and before-and-after screenshots of every screen in light and dark match (Playwright; list any pixel differences and explain them).
- Contracts (packages/contracts), agreed by both humans before merge: ExperimentId union; a generic mistake shape that keeps the pendulum's MistakeId working (for example `{ id: string; severity; value; }` with each experiment exporting its own id union); a generic run record for Runs storage; the agent hook types below. Keep the old pendulum types so nothing else breaks.
- Shared blocks, documented with one example each:
  - result hero, mistake card, working steps, PlayWorking reel (add an optional pose per step so each experiment can pick its professor poses), generic viva runner, generic record page;
  - camera capture block (frame loop, timestamps, wake lock, tap calibration) used by the pendulum, spring, viscosity and needle experiments;
  - audio input service (getUserMedia with echoCancellation, noiseSuppression and autoGainControl off; AudioContext clock; level meter) for Santhosh;
  - ReadingsTable (typed readings with units, validation, add and delete rows) for Ohm's law and the instruments;
  - a motion service (DeviceMotion with permission) for later experiments.
- Runs and Graph tabs become generic: each run row shows the experiment's own headline figure; filters by experiment.
- Visibility: an experiment with ready false appears as "Coming soon" on the Lab home and is hidden from Runs, unless the URL has `?dev=1`.
- Agent hooks, per experiment, for Sarvan's chat (Prompt 1): facts(run) returns the numbers and mistakes as plain data; nextSteps(run) returns the rule-based next actions; theory() returns short theory cards in all five languages; apparatus() returns the lab and home lists. Pendulum and spring implement them now.
- Scaffold: `npm run new-experiment <id>` creates the empty folders, stub files, a registry entry with ready false, and failing placeholder tests, following experiment-standard.md section 3.
- Docs:
  - docs/experiment-platform.md: how to add an experiment, step by step, with the folder layout, the ExperimentDef fields, the shared blocks, string keys per experiment (as the spring's SpringKey does), and the agent hooks.
  - CONTEXT.md section 5: add a dated note, "Dec 19, mentor direction: grow to about 10 experiments (list), agent features and a chat panel; only experiments that pass the ship gate appear in the prototype", and move the experiment rows accordingly. Keep the rest.
  - AGENTS.md: replace the Dec 17 file-ownership exception with vertical ownership: each person owns their experiment folders; the platform, shared blocks and contracts stay shared and change by agreement.
  - docs/plan.md: add the platform task and the experiment list with owners.

DONE WHEN
typecheck, lint, all tests and the build pass; the pendulum and spring behave and look the same; the scaffold creates a demo experiment that builds and shows as "Coming soon" (delete it after); the bundle grows by less than 10 KB gzipped on first load; merged to main; tell me the exact message to send Santhosh and Rohith (what landed, how to run the scaffold, which doc to read).
```

---

## Prompt 1: Ask AirLab (chat panel and agent core)

```text
You are working on AirLab, an offline phone app that watches a student's physics practical, finds the mistake, explains it, and runs a viva. Read CONTEXT.md, AGENTS.md, docs/experiment-platform.md and packages/ai/src first. Follow the standard workflow from docs/prompts/experiment-standard.md for a feature: research, screens artifact then GATE A ("screens approved"), superpowers brainstorming and writing-plans then GATE B ("plan approved"), build with tests, verification before completion.

GOAL
"Ask AirLab": a chat panel where the student talks to the app in English, Hindi, Telugu, Tamil or Kannada, using the on-device model the app already uses. It answers questions about their run, the theory and the viva, and it can do things in the app for them. All on the phone, no server, and the language model never decides a number or a cause.

WHAT THE STUDENT CAN ASK (examples to design and test against)
"Why is my g low?" · "What should I do next?" · "Explain the time period" · "Start the spring demo" · "Compare my last two runs" · "Open the viva" · "What apparatus do I need for the sonometer?" · "मेरा g कम क्यों आया?" · "నా రీడింగ్ ఎందుకు తప్పు?"

ARCHITECTURE (packages/ai/src/agent/, no React)
1. Router first: rule-based intent matching (keywords and patterns in all five languages, written in packages/content) maps a message to a tool call and its arguments. This handles the common questions on every tier, including Basic with no model.
2. Tools: a whitelist of deterministic functions. Each takes typed arguments, returns plain data, and is marked read-only or navigation:
   - read-only: get_last_result(experiment?), explain_mistake(runId?), suggest_next_step(runId?), compare_runs(a, b), list_runs(experiment?), read_theory(experiment, topic), apparatus(experiment), viva_hint(questionId).
   - navigation: open_experiment(id), start_demo(id), open_viva(runId?), open_record(runId?), open_settings(section), set_setting(key, value) for a short whitelist (language, theme, voice on or off).
   Tools read only through the platform's agent hooks (facts, nextSteps, theory, apparatus) and the run store. None of them measures, records or deletes.
3. Planner (Lite and Full only, optional): if the router is not confident, ask the model for a plan as strict JSON (at most 3 tool calls). Validate against the whitelist and argument types; anything invalid falls back to retrieval. Timeout 8 s.
4. Retrieval: search over theory cards, viva reasons, mistake fixes and the glossary in the chosen language (simple keyword and n-gram scoring is enough; no embeddings download). The answer is built from what is found.
5. Writer: the template answer from tool data and retrieval is the answer on Basic tier. On Lite and Full the model may rephrase it in plain words, followed by a NUMBER CHECK: every number in the model's text must appear in the tool data; if not, show the template answer. Never let the model add a cause the rules did not find.
6. History: in IndexedDB, last 50 messages, with a Clear button. Nothing leaves the phone.

UI (apps/web; only shared files, by agreement)
- An "Ask" entry that does not fight the dock or the tab bar (a sheet from a button in the header, or a tab; design both at Gate A and recommend one).
- Context chips above the input from the current screen and last run ("Why is g low?", "Next step", "Start viva").
- Answers as short text plus action cards (Open viva, Start demo) and an undo bar for navigation actions ("Opened the spring demo. Undo").
- Speak replies with speak() when voice is on. Voice input: only if on-device recognition is confirmed; otherwise leave it out and record why in docs/FINALE.md.
- Shows which tier answered (chip) and "Answer from the lab rules" for template answers.
- Works with no run yet (suggests starting one or a demo).

POLICY
Read-only tools run at once. Navigation tools run at once and show undo. Settings changes show what changed. The agent never starts a real capture, never deletes, never changes a result. Every answer must resolve: on error or timeout, show the template or "I can help with your run, the theory or the viva" plus chips.

TESTS
Router intents in all five languages (at least 10 phrases per intent in English, 3 in each other language); each tool with fixtures; planner JSON validation (bad JSON, unknown tool, wrong arguments, too many steps); number check (passes and fails); Basic-tier answers for the 9 example questions; an end-to-end Playwright test: run the pendulum demo, ask "why is my g low", get the wide-release explanation with the run's real numbers, tap "Open viva".

DONE WHEN
Checks and build pass; tried in the app on the demo runs for pendulum and spring on Basic and Lite; works in airplane mode; README section "Ask AirLab" with one screenshot; docs/plan.md ticked.
```

---

## Prompt 2: Lab agent (planner, coach, tutor, record helper)

```text
You are working on AirLab. Read CONTEXT.md, AGENTS.md, docs/experiment-platform.md and the Ask AirLab code in packages/ai/src/agent first; this prompt builds on it. Follow the standard workflow: research, screens artifact then GATE A ("screens approved"), superpowers brainstorming and writing-plans then GATE B ("plan approved"), build with tests, verification before completion.

GOAL
Turn the chat's tools into a few agent features that save the student real work. At most four. Each one must work on Basic tier, run only whitelisted tools, and keep the rule that numbers and causes come from physics.

THE FOUR FEATURES
1. Practical planner. "I have a sonometer practical tomorrow" → the agent builds a plan from the experiment's hooks: aim, apparatus checklist (lab or home), steps, how many readings, time needed, and the three most common mistakes. The student ticks the checklist; the plan opens the experiment with the right settings.
2. Run coach (next best action). After each run, the agent looks at this run and the earlier ones of the same experiment and says the one thing to do next, from nextSteps(): "Your release is still 18°. Try once more below 10°", or "Three lengths done. Two more for the graph", or "Good run. Try the viva". Shown as one card on the Result screen and in chat.
3. Adaptive viva tutor. The viva picks the next question from what the student got wrong (same mistake, then the related theory), explains the reason in their language after a wrong answer, and ends with a short score and "Practise again". Questions come only from the bank; the model may only rephrase.
4. Record helper. Fills the practical record from the run: observation table, calculation and result are locked (from the run); the helper drafts precautions and sources of error from the run's actual mistakes and the board norms in docs/board-norms.md; the student edits the interpretation box. Clearly marked "Draft. Check and edit before you copy it".
Optional fifth only if time allows: a teacher demo script (projector mode that runs the demo of each experiment with narration). Otherwise put it in docs/FINALE.md.

AGENT LOG
A small "What AirLab did" list per session: each action with time and an Undo where it makes sense. The student can turn agent suggestions off in Settings.

TESTS
Planner output for each ready experiment; coach decisions for scripted run sequences (wide release twice, then good; too few lengths; all good); tutor question selection; record helper never changes a locked number; e2e for one experiment.

DONE WHEN
Checks and build pass; tried on demo runs; works offline and on Basic tier; README updated; docs/plan.md ticked.
```

---

## Prompt 3: Vernier calipers

```text
You are working on AirLab, an offline phone app that watches a student's physics practical, finds the mistake, explains it, and runs a viva. Read CONTEXT.md, AGENTS.md, docs/prompts/experiment-standard.md and docs/experiment-platform.md first. Follow the standard's workflow exactly: Phase 1 research, Phase 2 screens artifact then GATE A ("screens approved"), Phase 3 superpowers brainstorming and writing-plans then GATE B ("plan approved"), Phase 5 build, Phase 6 ship gate. Never add experiment if-branches to App.tsx, Setup.tsx, Live.tsx or Result.tsx; use the registry. There is no sensing spike: this experiment has no sensor.

EXPERIMENT: vernier calipers (id `vernier`), Class 11, the first practical in the CBSE list and on most state boards. Aims (pick the board's wording in Phase 1): to measure the diameter of a small sphere or cylinder, and the internal diameter and depth of a beaker, using vernier calipers.

WHY IT IS IN AIRLAB
Students lose marks here on four things: the least count, reading the vernier line that coincides, the sign of the zero error, and forgetting to correct for it. A phone cannot measure 0.1 mm through the camera reliably, so AirLab does two things instead: a realistic drawn instrument to practise reading, and a real-readings mode that checks the student's own table.

MODE 1: PRACTISE ON A DRAWN VERNIER
- A clear, zoomable drawing of a vernier: main scale in mm, vernier scale with 10 divisions (LC 0.1 mm); later a 20-division (LC 0.05 mm) variant. Drag the jaw to close on an object (sphere, cylinder, beaker rim, beaker depth with the depth rod). Pinch or a loupe to zoom on the coinciding line.
- Each round has a random object size and a random zero error (none, positive or negative). The student enters: zero error, main scale reading (MSR), vernier scale coincidence (VSC), and the final corrected reading. AirLab checks each part separately and says which step went wrong.
- Reading = MSR + VSC × LC; corrected = reading − zero error (with sign).

MODE 2: CHECK MY READINGS
- ReadingsTable with the board's columns: S.No, MSR (mm), VSC, VSC × LC, observed reading, corrected reading; plus a zero error row (with sign) and LC.
- AirLab recomputes each row, flags arithmetic and sign slips, computes the mean, and keeps the result with units and the right number of significant figures.
- A saved measurement (for example a bead diameter) can be picked later in Setup of viscosity, Ohm's law (wire diameter) and the pendulum (bob radius). Expose it through the platform.

MISTAKE RULES (in this order)
1. zero_error_sign: zero error entered with the wrong sign, or subtracted the wrong way.
2. lc_wrong: least count wrong (for example 0.01 mm on a 10-division vernier).
3. msr_misread: main scale reading off by one or more mm.
4. vsc_misread: wrong coinciding division.
5. no_zero_correction: final reading not corrected for a non-zero zero error.
6. too_few_trials: fewer than 3 readings (Mode 2).

RESULT, REEL, VIVA, RECORD, DEMO
- Result: corrected reading with units, each step marked right or wrong, a magnified drawing of the student's reading with the coinciding line highlighted.
- Reel (4 to 6 steps): least count (pose 3), zero error and its sign (pose 6), MSR (pose 4), VSC (pose 2), correction (pose 5), result (pose 7).
- Viva: least count, why vernier is better than a ruler, positive and negative zero error, how to find the coinciding line, why the jaws must not be tight, measuring depth; one per rule.
- Record: board layout with the table, mean, result, precautions and sources of error.
- Demo: Mode 1 itself is the demo; add a "watch me" round that the professor reads aloud step by step.

DONE WHEN
The ship gate in experiment-standard.md passes. Bundle under 30 KB gzipped for this chunk.
```

---

## Prompt 4: Screw gauge

```text
You are working on AirLab, an offline phone app that watches a student's physics practical, finds the mistake, explains it, and runs a viva. Read CONTEXT.md, AGENTS.md, docs/prompts/experiment-standard.md, docs/experiment-platform.md and the vernier experiment's code first: reuse its drawn-instrument parts, ReadingsTable use and step-checking. Follow the standard's workflow: Phase 1 research, Phase 2 screens artifact then GATE A ("screens approved"), Phase 3 superpowers brainstorming and writing-plans then GATE B ("plan approved"), Phase 5 build, Phase 6 ship gate. Never add experiment if-branches to the shared screens.

EXPERIMENT: screw gauge (id `screw-gauge`), Class 11. Aims (board wording in Phase 1): to measure the diameter of a given wire and the thickness of a given sheet using a screw gauge.

MODE 1: PRACTISE ON A DRAWN SCREW GAUGE
- Sleeve with a mm scale and half-mm marks, a thimble with 100 (or 50) divisions; pitch 1 mm (or 0.5 mm); least count = pitch / number of divisions = 0.01 mm.
- Turn the thimble with a drag; the ratchet clicks; zoom on the thimble line. Random wire diameter and random zero error (positive or negative, by where the thimble zero sits against the reference line).
- Optional backlash lesson: if the student turns back and forth, the reading jumps; teach to always close in one direction.
- Two readings at right angles for a wire; the student enters both.
- The student enters pitch, LC, zero error, PSR (pitch scale reading), HSR (head scale reading) and the final reading; each step checked.
- Reading = PSR + HSR × LC; corrected = reading − zero error.

MODE 2: CHECK MY READINGS
Board table with two perpendicular readings per position, mean, zero correction; recomputed and flagged as in vernier. Saved measurements feed Ohm's law (wire diameter for resistivity) through the platform.

MISTAKE RULES (in this order)
1. zero_error_sign
2. lc_wrong (pitch or divisions mixed up)
3. psr_misread (missed a half-mm mark)
4. hsr_misread
5. backlash (Mode 1: approached from both directions)
6. not_perpendicular (only one reading per position on a wire)
7. too_few (fewer than 3 positions)

RESULT, REEL, VIVA, RECORD, DEMO
As vernier. Reel steps: pitch and least count (pose 3), zero error (pose 6), PSR with the half-mm marks (pose 4), HSR (pose 2), correction (pose 5), result (pose 7). Viva: pitch, least count, why the ratchet, backlash error, why two perpendicular readings, positive and negative zero error, screw gauge vs vernier; one per rule.

DONE WHEN
The ship gate in experiment-standard.md passes.
```

---

## Prompt 5: Board audit

Run **part A** alongside Prompt 1 on Dec 19. Run **part B** on Dec 20 morning on whatever ships, and again before the finale on everything.

```text
You are auditing AirLab, an offline phone app for Class 11 and 12 physics practicals, against what Indian school boards actually expect. Read CONTEXT.md, AGENTS.md, docs/prompts/experiment-standard.md and docs/experiment-platform.md first. Use the humanizer and antislop-copywriting skills for every piece of copy you write or change. Use web search and fetch for research, and cite every source with its URL and the date you read it.

PART A: RESEARCH THE NORMS (writes docs/board-norms.md)
Boards: CBSE (NCERT lab manual and the current CBSE practical syllabus and marking scheme for Class 11 and 12), Andhra Pradesh BIE (Intermediate first and second year), Telangana BIE, Tamil Nadu HSC, Karnataka PUC, and note which large Hindi-belt boards follow NCERT directly (for example UP and MP) so one entry covers them. If a source is not online, say so; never guess.
For each of AirLab's ten experiments (pendulum, spring, sonometer, Ohm's law with rheostat, resonance tube, viscosity, tangent galvanometer, electromagnetic induction, vernier calipers, screw gauge), and for each board where it appears:
- whether it is listed, and in which year;
- the aim's exact wording;
- the formula in the form the board writes it;
- the observation table's columns and units;
- how the result is written (units, significant figures, ± or not);
- graph rules (axes, scale, origin, which quantity on which axis);
- the board's precautions and sources of error;
- common viva questions (from the lab manual and from sample viva lists);
- how marks are split (experiment, record, viva, project, activities).
Finish with a matrix (experiment × board: listed / activity / not listed) and a short "what this means for AirLab" list. Then stop and show me the report before part B.

PART B: AUDIT THE APP (writes docs/audit-report.md, then fixes)
For each experiment that is marked ready (and for the finale, all ten), check every piece a student reads or hears: Setup, Capture coach lines, Result, mistake card, working, the professor reel narration, viva questions and reasons, the practical record and the agent's answers.
Check against these norms:
1. Correct physics, with the board's formula form and units.
2. Readable by a Class 11 student: short sentences, plain words, no jargon without a one-line meaning. Advanced methods stay out of the main view: for example the AGM large-angle correction is shown in Simple view as "a wide swing makes the period longer; AirLab corrects for it", and the AGM maths moves under Detailed, "Going further". Do this for every experiment.
3. Record pages match the board layout: aim, apparatus, theory and formula, diagram where the board asks for one, observation table with the board's columns, calculation, result with units and sensible significant figures, precautions, sources of error.
4. Viva questions match what examiners ask; at least 3 for "no mistake" and 2 per rule; one correct answer each; reasons are one line.
5. Graphs follow the board rules.
6. Language: every string exists in all five languages; mark machine-drafted translations "needs native review" and list them; check that numbers, units and formula symbols survive translation.
7. Copy rules from AGENTS.md: no em dashes, no hype words, numbers with units.
Write the report as a table: experiment, screen, issue, board reference, severity (wrong / confusing / style), fix, owner (Sarvan, Santhosh or Rohith by folder). Fix the issues in shared files and in Sarvan's experiments yourself, with tests where physics or numbers are touched. For the others, list the exact fix and send each owner their list.
Recommendation to make, with reasons: whether AirLab needs a board selector (CBSE / AP / TN ...) for the record layout, or one layout that satisfies all of them. Prefer one layout unless the research shows real differences that cost marks.

DONE WHEN
docs/board-norms.md and docs/audit-report.md are written with sources; every "wrong" issue in shipped experiments is fixed or assigned; checks and build pass; README links the audit in one line.
```
