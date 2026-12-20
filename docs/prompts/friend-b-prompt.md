# Friend B: finish viscosity and the resonance tube

Both are already mostly built on branches that never reached `main`. Santhosh's `exp/resonance-tube` has 10 commits and Rohith's `exp/viscosity` has 13 (research, physics with tests, demo, result, viva, record, five languages, a reel). What they lack is the 2D and 3D views and the "Learn with the professor" lesson, and neither has been merged with the current `main`. Finishing is faster than starting new, which is why this prompt has two.

Paste this into Claude Code, opened in a fresh clone of the AirLab repo:

```text
Read docs/prompts/friend-b-prompt.md in this repo and do exactly what it says.
```

---

```text
You are finishing two experiments for AirLab, an offline phone app (React + Vite PWA, TypeScript strict, npm workspaces) that watches a student's physics practical, finds the mistake, explains it, corrects the result and runs a viva. Six experiments are live today (pendulum, spring, vernier, screw gauge, Ohm's law, sonometer). You finish two more: viscosity by terminal velocity (id viscosity, Class 11, camera tracks a falling bead) and the resonance tube (id resonance-tube, Class 11, speaker plays a tone and the mic finds the loudest water level). Both exist on remote branches and not on main.

Other people are working in the same repo at the same time. Stay inside your folders.

BEFORE YOU START (5 minutes)
1. Ask the human whether Santhosh (resonance tube) and Rohith (viscosity) are still working on their branches. If yes, agree who pushes to which branch so nobody overwrites anyone. Default: you push to new branches exp/viscosity-final and exp/resonance-tube-final, started from the old ones, and never touch the old ones.
2. git fetch origin && git checkout main && git pull origin main && npm install
3. npm run typecheck && npm test && npm run build -w apps/web   (must pass on main first; if not, stop and tell the human)

READ, IN THIS ORDER
1. CONTEXT.md and AGENTS.md
2. docs/prompts/exp-finish-checklist.md  (the ten things every experiment has, the rules, the checks; this is your definition of done)
3. docs/experiment-platform.md and docs/prompts/experiment-standard.md sections 4, 5, 8
4. Each branch's own docs: docs/plans/<id>.md and docs/design/<id>/ (on the branch: git show origin/exp/viscosity:docs/plans/viscosity.md). They say what is done and what the owner meant to do next.
5. Finished examples: apps/web/src/experiments/sonometer/ (2D and 3D, mic) and apps/web/src/experiments/ohms-law/ (working, reel, 3D bench)

DO THIS FOR VISCOSITY, THEN FOR THE RESONANCE TUBE (one after the other, push after each)
1. Start the branch: git checkout -b exp/viscosity-final origin/exp/viscosity   (then exp/resonance-tube-final from origin/exp/resonance-tube).
2. Merge main in: git merge origin/main. Expect conflicts in package-lock.json (take main's, run npm install) and possibly in packages/content/src/index.ts or lab.ts. Keep both sides. Never resolve by deleting someone else's lines. If a conflict is outside your four folders, stop and ask the human.
3. Make it pass the checks before you add anything: typecheck, lint, tests, build. Fix what the merge broke. Note the test count.
4. Audit against the checklist. A first pass found NO ViewSwitch, no 3D file and no entry in packages/content/src/experiments/guide/index.ts in either branch. Confirm that yourself, then go through all ten items and write the result as a table at the top of docs/plans/<id>.md (item, done or not, file). Do not assume anything the branch says is done; open it in the browser.
5. Add the 2D and 3D views, following the checklist (hand-drawn canvas, orthographic projection, drag to turn, the same state as the 2D view, no new dependency).
   - Viscosity 3D: a tall glass cylinder of liquid with a ruler along it and the steel bead falling. The bead's depth follows the demo time, its size follows the radius setting, the liquid's thickness follows the viscosity setting. Show the three marked levels the board uses to time the fall, and the bead reaching constant speed after the first one.
   - Resonance tube 3D: the tube in its stand with a water reservoir on a rubber pipe. Raising or lowering the reservoir changes the air column, the speaker above it plays the tone, and the standing wave in the air column is drawn with a node at the water and an antinode at the top. The first and second resonance positions light up.
6. Add the "Learn with the professor" lesson: one entry per id in packages/content/src/experiments/guide/index.ts (three scenes, five languages). That file is shared with the other builders: add only your key and keep both entries on conflict.
7. Check the reel and working: the step-by-step working (working.ts feeding WorkingSteps) and the Play the working reel exist, match the physics result, and cover all five languages. Add what is missing.
8. Check demo mode: a slider, one toggle per mistake rule, same analysis path as the real sensor. Check the real-sensor path opens the camera or mic over HTTPS and fails safely when permission is refused or offline.
9. Check the ship gate in experiment-standard.md section 8 and every item in the checklist, in light and dark, both views, console open. Fix, do not skip.
10. Update docs/plans/<id>.md (done, not done, test count, what you could not test on a real phone) and push: git push -u origin exp/<id>-final.

Leave ready: false in def.ts. The human decides.

WATCH OUT FOR
- Windows: the viscosity branch already had a file-name clash between Demo.tsx and demo.ts (renamed). Keep file names unique ignoring case.
- Mic and camera need HTTPS: npm run dev -w apps/web -- --host and accept the certificate on the phone.
- If the resonance tube's speaker-to-mic path cannot find the loudest point reliably, keep the typed-readings mode and the demo, and mark the live mic path "Coming soon" in the plan. Do not fake it.

GIT
- Commit messages start with the id: "viscosity: ..." and "resonance-tube: ...".
- Push only your two -final branches. Never push to main, never force-push, never merge.

WHEN YOU STOP
Report: both branches and last commits, test counts before and after, the checklist table for each, and anything you were unsure about.
```
