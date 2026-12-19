# Codex prompt: vernier calipers

For a second coding agent (Codex) working next to Claude. It owns one experiment, in its own folders, on its own branch, so it never touches what Claude or the team are editing. Paste the block below into Codex as it is.

```text
You are working on AirLab, an offline phone app (React + Vite PWA, TypeScript strict, npm workspaces) that turns a phone into a physics practical instructor. Another agent and two teammates are working in the same repo right now, so you must stay inside the folders listed below.

SET UP
git checkout main && git pull origin main && npm install
git checkout -b exp/vernier
npm run new-experiment vernier
npm run typecheck && npm test && npm run build -w apps/web    # must pass before you change anything

READ FIRST, IN THIS ORDER
1. CONTEXT.md (product, rules, copy style)
2. AGENTS.md (ownership, conventions, what not to do)
3. docs/experiment-platform.md (the API you build against: registry, shared blocks, ReadingsTable, RecordPage, VivaRunner, agent hooks)
4. docs/prompts/experiment-standard.md sections 4, 5, 7, 8 (what every experiment must have, the professor reel, tests, ship gate)
5. docs/prompts/sarvan-prompt.md, "Prompt 3: Vernier calipers" (the experiment spec)
6. The pendulum and spring as examples: packages/content/src/spring.ts, packages/content/src/experiments/pendulum/agent.ts, apps/web/src/screens/SpringResult.tsx

YOU MAY ONLY CREATE OR EDIT FILES IN
- packages/physics/src/experiments/vernier/ and packages/physics/test/experiments/vernier/
- packages/content/src/experiments/vernier/
- apps/web/src/experiments/vernier/
- docs/design/vernier/ and docs/plans/vernier.md
Nothing else. Not App.tsx, not screens/, not components/, not packages/contracts, not package.json, not README.md. No new npm dependencies. If you need a change outside these folders, write it under "Requests for Sarvan" in docs/plans/vernier.md and work around it.

THE EXPERIMENT (cut to fit the Dec 20, 12:00 IST code freeze)
Vernier calipers, Class 11, the first practical on the CBSE list. Aim (use the NCERT lab manual's wording): measure the diameter of a small sphere or cylinder using vernier calipers.

Build, in this order. Stop after each step with tests passing and a commit, so a half-done day still leaves working steps.
1. Physics (packages/physics/src/experiments/vernier/), pure functions, SI inside, mm only in names ending Mm:
   - leastCountMm(mainDivisionMm, vernierDivisions)
   - reading: MSR + VSC × LC; corrected = reading − zeroError (zero error keeps its sign: positive when the vernier zero is right of the main zero)
   - checkTrial(student entries, true values) returns which step went wrong
   - analyseVernier(trials, zeroErrorMm, lcMm) returns mean corrected reading, ± (standard error, at least the least count), and mistakes in this rule order: zero_error_sign, lc_wrong, msr_misread, vsc_misread, no_zero_correction, too_few_trials (fewer than 3)
   - Each mistake: { id, severity, value }, like packages/physics/src/spring.ts. Thresholds marked // tune with the reason.
   Tests first: a worked example from the NCERT manual, positive and negative zero error, each rule firing and not firing, rule order.
2. Content (packages/content/src/experiments/vernier/index.ts): key set and vernierT(key, lang), the board's aim, apparatus with home alternatives, formula, precautions and sources of error from the lab manual, result sentence. Viva: at least 3 questions for 'none' and 2 per rule, three options each, one correct, one-line reason, in en, hi, te, ta, kn. Mark the non-English text // NEEDS NATIVE REVIEW. Agent hooks (facts, nextSteps, theory, apparatus) like packages/content/src/experiments/pendulum/agent.ts.
3. Mode 2, "Check my readings" (apps/web/src/experiments/vernier/): replace the scaffold's single column with the board's table using ReadingsTable: MSR (mm), VSC, plus zero error (with sign) and LC fields above it. AirLab recomputes each row, shows each step right or wrong, the mean and the result with units and the right significant figures. Result with ResultHero, MistakeCard and WorkingSteps; Viva with VivaRunner; Record with RecordPage; runs saved with saveExpRun.
4. Mode 1, "Practise on a drawn vernier" (also the demo): an SVG vernier, 10 divisions (LC 0.1 mm), a random object size and a random zero error per round. The student enters zero error, MSR, VSC and the corrected reading; checkTrial marks each part. A magnified view of the coinciding line. Touch targets at least 48 px; drag the jaw with pointer events; keyboard arrows move it too.
5. Professor reel (PlayWorking, without samples and pivot): least count, zero error and its sign, MSR, VSC, correction, result; poses 3, 6, 4, 2, 5, 7.

RULES THAT DO NOT BEND
- No server, no network calls, no analytics. Everything runs on the phone.
- The language model never decides: every number, mistake and correction comes from your physics functions.
- Copy: plain words a Class 11 student understands, short sentences, no em dashes, no hype words, numbers with units. All copy in your content folder, none hard-coded in .tsx.
- Use the existing CSS classes (scard, gcard, btn, btn-primary, btn-secondary, obs5, working, sheet-paper). It must look like the pendulum and spring screens in light and pitch-black dark mode. If you need new CSS, put it in apps/web/src/experiments/vernier/vernier.css and import it from your App.tsx.
- Keep def.ts at ready: false. The human decides when it ships.
- Never add `if (experiment === 'vernier')` anywhere outside your folders.

CHECK BEFORE EVERY COMMIT
npm run typecheck && npm run lint && npm test && npm run build -w apps/web
Then open https://localhost:5173/?dev=1 (npm run dev -w apps/web -- --host), open Vernier calipers, and run Mode 1 and Mode 2 once, in light and dark.

GIT
- Commit messages start with "vernier: ". Small commits, one step each.
- Push only the branch exp/vernier. Never push to main, never force-push, never merge.
- Pull main before each step (git pull origin main --no-rebase). If package-lock.json conflicts, take main's version and run npm install.

WHEN YOU STOP
Write docs/plans/vernier.md: what is done (steps 1 to 5), test count, what is not done, Requests for Sarvan, and anything you were unsure about. Then report the branch name and the last commit.
```

## After Codex finishes

Tell Claude: "review exp/vernier and merge it". Claude checks it stays inside the four folders, runs every check and the parity screenshots, and merges it with `ready: false` unless the ship gate passes.
