# Second Claude prompt: screw gauge, then the manual gaps

For a second Claude Code session working next to Sarvan's Claude and Codex. Two jobs, each on its own branch, in folders nobody else is editing. Job 2 starts only after Job 1 is pushed. Paste the block below as it is.

Who is where right now: Sarvan's Claude works on the platform (`apps/web/src/components/`, `App.tsx`, the Lab home, `packages/ai`). Codex builds `vernier` on `exp/vernier` and Ask AirLab's model layer on `ai/ask-model`. Santhosh has sonometer, Ohm's law and the resonance tube; Rohith has viscosity, the tangent galvanometer and induction.

```text
You are working on AirLab, an offline phone app (React + Vite PWA, TypeScript strict, npm workspaces) that turns a phone into a physics practical instructor. Two other agents and two teammates are working in the same repo right now. Stay inside the folders listed for each job.

SET UP
git checkout main && git pull origin main && npm install
npm run typecheck && npm test && npm run build -w apps/web    # must pass before you change anything

READ FIRST, IN THIS ORDER
1. CONTEXT.md and AGENTS.md (product, rules, ownership, copy style)
2. docs/research/ncert-kit-manual.md (the NCERT kit manual is the reference; page numbers and the gaps)
3. docs/experiment-platform.md (registry, shared blocks, ReadingsTable, RecordPage, VivaRunner, agent hooks)
4. docs/prompts/experiment-standard.md sections 4, 5, 7, 8 (what every experiment has, the professor reel, tests, ship gate)
5. docs/prompts/sarvan-prompt.md, "Prompt 4: Screw gauge" if present, else Prompt 3 (vernier) as the pattern
6. Examples: packages/content/src/spring.ts, packages/content/src/experiments/pendulum/agent.ts, apps/web/src/screens/SpringResult.tsx
Ask Sarvan for the manual PDF (NCERT, Manual of Higher Secondary Physics Laboratory Kit, 2018). Use pages 7 to 11 for Job 1, pages 23 to 26 and 33 to 36 for Job 2. Do not commit the PDF.

========== JOB 1: SCREW GAUGE (Class XI E2), branch exp/screw-gauge ==========

git checkout -b exp/screw-gauge && npm run new-experiment screw-gauge

YOU MAY ONLY CREATE OR EDIT
- packages/physics/src/experiments/screw-gauge/ and packages/physics/test/experiments/screw-gauge/
- packages/content/src/experiments/screw-gauge/
- apps/web/src/experiments/screw-gauge/
- docs/design/screw-gauge/ and docs/plans/screw-gauge.md
Nothing else. Not App.tsx, screens/, components/, packages/contracts, package.json or README.md. No new npm dependencies. Do not copy code from apps/web/src/experiments/vernier/ (Codex is still writing it); write your own. Anything you need outside your folders goes under "Requests for Sarvan" in docs/plans/screw-gauge.md.

The manual's aim: use of a screw gauge to (i) measure the diameter of a given wire, (ii) measure the thickness of a given sheet, (iii) determine the volume of an irregular lamina. Build (i) and (ii); list (iii) as not done.

Steps. Stop after each with tests passing and a commit.
1. Physics, pure functions, SI inside, mm only in names ending Mm:
   - pitchMm(distanceMm, rotations); leastCountMm(pitchMm, circularDivisions)
   - zero error from the circular scale: positive when the zero of the circular scale is below the reference line, negative above, exactly as the manual words it (check the page, do not guess)
   - reading = PSR + CSR × LC; corrected = reading − zero error, with its sign
   - checkTrial(entries, truth) says which step went wrong
   - analyseScrewGauge(trials, zeroErrorMm, lcMm): mean corrected reading, uncertainty (standard error, at least the least count), mistakes in this order: zero_error_sign, lc_wrong, psr_misread, csr_misread, no_zero_correction, too_few_trials (fewer than 3). Each { id, severity, value } like packages/physics/src/spring.ts. Thresholds marked // tune with a reason.
   Tests first: a worked example from the manual, positive and negative zero error, each rule firing and not firing, rule order, backlash noted in the viva but not a rule.
2. Content: key set and screwGaugeT(key, lang); the manual's aim, apparatus (with home alternatives), formula, observation table, result sentence, precautions and sources of error (backlash, undue pressure, wire not straight). Viva: at least 3 questions for 'none' and 2 per rule, three options, one correct, a one-line reason, in en, hi, te, ta, kn, the non-English marked // NEEDS NATIVE REVIEW. Agent hooks (facts, nextSteps, theory, apparatus).
3. Mode 2, "Check my readings": the manual's table with ReadingsTable (PSR in mm, CSR in divisions, zero error with sign, LC). AirLab recomputes each row and shows each step right or wrong, the mean, and the result with units and the right significant figures. ResultHero, MistakeCard, WorkingSteps, VivaRunner, RecordPage, saveExpRun.
4. Mode 1, "Practise on a drawn screw gauge" (also the demo): an SVG sleeve and thimble, pitch 0.5 mm, 50 divisions (LC 0.01 mm), a random wire and a random zero error per round. Drag the thimble with pointer events or arrow keys; the ratchet stops at the wire. The student enters zero error, PSR, CSR and the corrected reading; checkTrial marks each part. A magnified view of the reference line. Touch targets at least 48 px.
5. Professor reel (PlayWorking, without samples and pivot): pitch, least count, zero error and its sign, PSR, CSR, correction, result.

Keep def.ts at ready: false. The human decides when it ships. Write docs/plans/screw-gauge.md (done, not done, test count, Requests for Sarvan), push exp/screw-gauge, then start Job 2.

========== JOB 2: PENDULUM AND SPRING AGAINST THE MANUAL, branch align/manual ==========

git checkout main && git pull origin main && git checkout -b align/manual

Close the gaps listed in docs/research/ncert-kit-manual.md, "What the built experiments still differ on". These are Sarvan's own experiments and they are live, so every change must keep them working.

YOU MAY ONLY EDIT
- packages/content/src/ (en.ts, hi.ts, te.ts, ta.ts, kn.ts, spring.ts, experiments/pendulum/, experiments/spring/): copy only
- packages/physics/src/ and packages/physics/test/: only new functions and their tests (step 3). Do not change any existing formula or threshold
- apps/web/src/screens/Record*.tsx, SpringResult.tsx, Graph*.tsx: only to show the new copy and the L–T graph
- docs/plans/align-manual.md
Not packages/contracts, not App.tsx, not components/, not anything Sarvan's Claude is editing (git log -5 on a file before you touch it; if it changed today, ask first).

Steps, one commit each:
1. Pendulum record: the manual's aim (E6, both graphs and the second's pendulum) with g as the extra result; L = l + r + e explained in the setup hint; the manual's precautions; a note that AirLab times swings from the camera instead of a stopwatch. Keep the 10° warning (CONTEXT.md section 8); add to one viva reason that the manual's limit is 15° and why smaller is better.
2. L–T graph next to the L–T² graph, from the same lengths: a smooth curve through the points, labelled as a curve. No new physics, only plotting.
3. Spring, the manual's method (E9): with readings for three masses, K from each pair, K = 4π²(m₁ − m₂)/(T₁² − T₂²), their mean, and the T²–m line, whose slope gives K and whose intercept gives the effective mass. New pure functions with tests (a synthetic spring with known K and spring mass gives both back within 0.5%). Show it in SpringResult and the record when three or more masses exist; one mass works exactly as today.
4. Spring record: the manual's aim, apparatus, observation table columns and precautions.
Every non-English string marked // NEEDS NATIVE REVIEW.

RULES THAT DO NOT BEND (both jobs)
- No server, no network calls, no analytics. Everything runs on the phone.
- The language model never decides: every number, mistake and correction comes from physics functions.
- Copy: plain words a Class 11 student understands, short sentences, no em dashes, no hype words, numbers with units. No copy hard-coded in .tsx.
- Look: existing classes (scard, gcard, btn, btn-primary, btn-secondary, obs5, working, sheet-paper), light and pitch-black dark mode, like the pendulum and spring screens.

CHECK BEFORE EVERY COMMIT
npm run typecheck && npm run lint && npm test && npm run build -w apps/web
Then npm run dev -w apps/web -- --host, open https://localhost:5173/?dev=1, and try what you changed in light and dark. For Job 2, also run the pendulum demo and the spring demo end to end and confirm the numbers did not change.

GIT
- Commit messages start with "screw-gauge: " (Job 1) or "align: " (Job 2). Small commits.
- Push only exp/screw-gauge and align/manual. Never push to main, never force-push, never merge.
- Pull main before each step (git pull origin main --no-rebase). If package-lock.json conflicts, take main's version and run npm install.

WHEN YOU STOP
Report both branches, their last commits, test counts, and anything you were unsure about.
```

## After it finishes

Tell Sarvan's Claude: "review exp/screw-gauge and align/manual and merge them". Claude checks the folders, reruns every check and both demos, and merges. The screw gauge stays `ready: false` unless the ship gate passes.

## Budget

Two jobs, each about a long working session. Cost depends on the model and how many fix rounds it needs, so check the usage page after Job 1 before starting Job 2, and keep credit back for review rounds and the finale.
