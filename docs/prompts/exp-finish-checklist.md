# What "finished" means for an AirLab experiment

Read by everyone who builds or finishes an experiment. It is the process in `experiment-standard.md` plus the four things the six live experiments (pendulum, spring, vernier, screw gauge, Ohm's law, sonometer) now all have. Where this file and the standard disagree, ask the human.

Reference experiments to copy from, because they pass the gate today:

| Need | Look at |
| --- | --- |
| 2D and 3D views of the apparatus | `apps/web/src/experiments/sonometer/` (`Model.tsx`, `model3d.ts`, `Capture.tsx`), `apps/web/src/experiments/ohms-law/` (`Bench.tsx`, `bench3d.ts`), `apps/web/src/experiments/screw-gauge/` (`renderGauge.ts`) |
| Step-by-step working and the professor reel | `apps/web/src/experiments/ohms-law/working.ts` and `Result.tsx`, `apps/web/src/components/PlayWorking.tsx` |
| Learn with the professor | `packages/content/src/experiments/guide/index.ts` and `apps/web/src/components/exp/ProfessorGuide.tsx` |
| Everything wired together | `docs/experiment-platform.md` |

## The ten things

1. **2D and 3D views.** A `ViewSwitch` (`components/exp/ViewSwitch.tsx`) on the Setup or Capture screen flips between a flat drawing and a 3D view of the apparatus.
   - The 3D view is drawn by hand on a 2D canvas with an orthographic projection function (see `point()` in `sonometer/model3d.ts`). **Do not add Three.js, WebGL libraries or any new dependency.** The bundle budget is under 30 KB gzipped per experiment.
   - Drag with pointer events to turn it (yaw and pitch, clamped). Arrow keys do the same. Double-tap resets.
   - It shows the same state as the 2D view. The length slider, the current, the magnet position: change it in one and the other follows. It is the apparatus, not a picture of it.
   - Colours come from the theme, so it is readable in light and pitch-black dark. Honour `prefers-reduced-motion`.
   - Keep the drawing function pure (state in, draw calls out) and test the projection and any hit-testing, as `model3d.test.ts` does.
2. **Learn with the professor.** Add an entry for your experiment id to `lessons` in `packages/content/src/experiments/guide/index.ts`: three scenes (set up, take a reading, check the result), each with the formula and a spoken line in en, hi, te, ta and kn. `ExperimentSetup` then shows the "Learn with the professor" button. That file is shared. Add only your own key, and if git conflicts, keep both people's entries.
3. **Step-by-step working.** A pure `working.ts` returns the steps in the lab manual's order, with this run's numbers. `WorkingSteps` shows them on the Result screen and the Record uses the same list. A test checks the steps against the physics result.
4. **Play the working.** The professor reel (`PlayWorking`) with 4 to 7 steps, a pose per step from the table in `experiment-standard.md` section 5, narration in all five languages. No new art.
5. **Demo mode** that feeds the same analysis path as the real sensor, a slider for the key variable, and one toggle per mistake rule that makes it happen on purpose.
6. **Mistake rules.** 3 to 6, in a fixed order, each with a figure and a fix line. Thresholds marked `// tune` with the reason.
7. **Viva.** At least 3 questions for no mistake and 2 per rule, three options, one correct, a one-line reason, in all five languages. Files a native speaker has not checked start with `// NEEDS NATIVE REVIEW`.
8. **Practical record** in the student's language (aim, apparatus, theory, table, calculation, result, precautions, sources of error, empty interpretation box), and **runs** saved with `saveExpRun`.
9. **Agent hooks** (`facts`, `nextSteps`, `theory`, `apparatus`) so Ask AirLab can answer about the experiment. Numbers come from the physics result, never from a model.
10. **Works offline** with no network call, and loads in its own lazy chunk.

## Rules that do not bend

- No server, no analytics, no new dependency. Camera frames and audio never leave the phone.
- The language model never decides. Every number, mistake and correction comes from `packages/physics`.
- Copy: plain words a Class 11 or 12 student understands, short sentences, no em dashes, no hype words, numbers with units. All copy lives in `packages/content`. None is hard-coded in `.tsx`.
- Stay in your own folders: `packages/physics/src/experiments/<id>/` and its tests, `packages/content/src/experiments/<id>/`, `apps/web/src/experiments/<id>/`, `docs/design/<id>/`, `docs/plans/<id>.md`. The only outside edit allowed is your key in `guide/index.ts`.
- Never add `if (experiment === '<id>')` outside your folders.
- `ready: false` in `def.ts` until the human says otherwise. Every other state is `?dev=1` only.
- Never commit audio, video, model files, keys or `.env` files.

## Check before every commit

```bash
npm run typecheck && npm run lint && npm test && npm run build -w apps/web
```

Then run the demo end to end at `https://localhost:5173/?dev=1` (`npm run dev -w apps/web -- --host`), in light and dark, both views, with the browser console open. No errors. Then the ship gate in `experiment-standard.md` section 8.

## Git

- Branch `exp/<id>`. Commit messages start with the id: `viscosity: 3D view of the tube`.
- Pull `main` before each step: `git pull origin main --no-rebase`. If `package-lock.json` conflicts, take main's and run `npm install`.
- Push only your own branches. Never push to `main`, never force-push, never merge. Sarvan reviews and merges.
- Ideas that are not in your prompt go to `docs/FINALE.md` with one line of why. Do not build them.
