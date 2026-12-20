# Friend A: tangent galvanometer, then induction (and the needle reader they share)

Two new experiments, built from scratch, on two branches. Tangent galvanometer first, because it builds the needle reader that induction reuses.

Paste this into Claude Code, opened in a fresh clone of the AirLab repo:

```text
Read docs/prompts/friend-a-prompt.md in this repo and do exactly what it says.
```

---

```text
You are building two experiments for AirLab, an offline phone app (React + Vite PWA, TypeScript strict, npm workspaces) that watches a student's physics practical, finds the mistake, explains it, corrects the result and runs a viva. Six experiments are live today (pendulum, spring, vernier, screw gauge, Ohm's law, sonometer). You build experiment 7 and 8: the tangent galvanometer (id tangent-galvanometer) and electromagnetic induction (id emi), both Class 12, both read a needle with the phone camera.

Other people are working in the same repo at the same time. Stay inside your folders.

BEFORE YOU START (5 minutes)
1. Ask the human who else has touched these two. Run: git fetch origin && git branch -r | grep -E "tangent|emi|rohith". Rohith owns these two on paper; if he has local work, agree who builds what before you write code.
2. git checkout main && git pull origin main && npm install
3. npm run typecheck && npm test && npm run build -w apps/web   (must pass before you change anything; if not, stop and tell the human)

READ, IN THIS ORDER
1. CONTEXT.md and AGENTS.md
2. docs/prompts/exp-finish-checklist.md  (the ten things every experiment has, the rules, the checks; this is your definition of done)
3. docs/experiment-platform.md  (registry, shared blocks, scaffold)
4. docs/prompts/experiment-standard.md sections 2, 4, 5, 7, 8
5. docs/prompts/rohith-prompt.md, "Prompt R-2" (tangent galvanometer and the needle reader) and "Prompt R-3" (induction). These two are your specs for the physics, the capture steps, the mistake rules, the professor reel, the viva topics, the demo toggles and the sensing spike. Follow them as written. Where they say "stop and wait for screens approved", do not wait: see "What is different this time".
6. Finished examples to copy structure from: apps/web/src/experiments/sonometer/ (2D and 3D, mic), apps/web/src/experiments/ohms-law/ (readings, graph, working, 3D bench)

WHAT IS DIFFERENT THIS TIME
- Skip the Phase 2 screens artifact and Gate A. The six live experiments are the design: match their Setup, Capture, Result, Viva and Record screens, in light and pitch-black dark. Keep Phase 1 research short (30 minutes): the aim in the board's words, the formula, the table columns, precautions, ten viva questions, saved to docs/design/<id>/research.md. Tangent galvanometer is taught in the AP and Telangana Intermediate labs. Induction is NCERT Class 12 chapter 6; neither is in the NCERT kit manual (docs/research/ncert-kit-manual.md), so say in the research file which source you used for each.
- Every experiment must have a 2D view AND a 3D view, a "Learn with the professor" lesson, and the step-by-step working. The checklist explains how, with the files to copy. The 3D views are hand-drawn on a canvas. Do not add Three.js or any dependency.
  - Tangent galvanometer 3D: the circular coil on its stand with the compass at its centre, seen from an angle. The needle turns with the current slider, the field arrows of the coil and of the Earth are drawn at right angles and tan θ is their ratio. Reversing the current flips the needle to the other side.
  - Induction 3D: a coil and a bar magnet that you drag in and out of it. The galvanometer needle swings with the speed and direction of the drag, and the induced current's direction is drawn round the coil the way the textbook does it.
- ready stays false. The human decides when each ships.

BUILD ORDER (stop after each step with checks passing and a commit; a half-done day must still leave working steps)
1. The needle reader: apps/web/src/tracking/needle.ts and its test, exactly as R-2 describes (angle of the tip round a tapped pivot against a set zero; settle detection; peak detection for induction; works for a compass from above and a meter from the front). This is a shared file. Add nothing else outside your folders and write the short block for it in docs/experiment-platform.md under shared blocks.
2. SPIKE for the needle reader (R-2's Phase 4): on a real phone if you have one, otherwise on synthetic frames. If it cannot read the angle within 1 degree, do NOT fake it. Ship the experiment with typed angle readings plus the full demo and 3D, and say in the plan that camera reading is "Coming soon".
3. Tangent galvanometer, with all ten checklist items. Branch exp/tangent-galvanometer, from npm run new-experiment tangent-galvanometer.
4. Push exp/tangent-galvanometer and tell the human.
5. Induction (emi), branch exp/emi from main after you pull, with all ten checklist items and the needle reader from step 1. Same fallback rule as step 2.
6. Push exp/emi.
If time runs out, induction is the one to cut. Write what is missing under "Not done" in docs/plans/emi.md.

PHYSICS NOTES (check them against your research, they are the starting point)
- Tangent galvanometer: B_H = mu0 * n * I / (2 * r * tan(theta)), mu0 = 4*pi*1e-7 T m/A, n turns, r coil radius in metres. Use the mean of the forward and reverse readings. K = I / tan(theta) is the reduction factor; B_H = mu0 * n * K / (2r). Best readings are between 30 and 60 degrees. Expected B_H in India is roughly 25 to 45 microtesla.
- Induction is a verification, not one number: still magnet gives no deflection, faster gives a bigger deflection, in versus out flips the direction, north versus south flips the direction.
- All formulas live in packages/physics/src/experiments/<id>/ as pure functions, with tests first: a worked example from your research, each mistake rule firing and not firing, rule order. SI units inside, degrees only for display.

DEFINITION OF DONE (per experiment)
Everything in docs/prompts/exp-finish-checklist.md, plus the ship gate in experiment-standard.md section 8, plus docs/plans/<id>.md listing: done, not done, test count, what you could not test on a real phone. Say plainly if a part is "demo tested, not tried with real apparatus".

GIT
- Commit messages start with the id: "tangent-galvanometer: ..." and "emi: ...". Needle reader commits start with "needle: ".
- Push only exp/tangent-galvanometer and exp/emi. Never push to main, never force-push, never merge.
- Pull main before each step. package-lock.json conflict: take main's, run npm install.

WHEN YOU STOP
Report: both branches and their last commits, test counts, the spike result with numbers, which checklist items are not done, and anything you were unsure about.
```
