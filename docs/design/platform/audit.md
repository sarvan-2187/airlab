# Platform audit: where the app assumes one experiment

Dec 19, before the experiment platform (sarvan-prompt.md, Prompt 0). Read on `main` at `01d3939`.

The pendulum was built first and the spring was added by branching on `settings.experiment === 'spring'`. This lists every such branch and every place that only works for the pendulum, so the platform knows what it must absorb and what it can leave alone.

## 1. Branches on the experiment

| File | Count | What branches |
| --- | --- | --- |
| `apps/web/src/screens/Live.tsx` (985 lines) | 17 | Auto-detect mode, frame-run mode, live value (angle vs stretch), angle gauge and coach hidden for the spring, demo camera options, 3D demo model, swing vs bob counter labels, demo banner, release-angle checks |
| `apps/web/src/screens/Setup.tsx` | 5 | Experiment radio cards (hard-coded `['pendulum', 'spring']`), length vs mass inputs, demo slider pendulum only, hint line, submit path |
| `apps/web/src/App.tsx` | 2 + 2 screen kinds | `onRecorded` runs `analyseSpring` or `analyseRun`; separate `springResult` and `springViva` screens next to `result`, `viva`, `record` |
| `apps/web/src/state/settings.ts` | 3 | `Experiment = 'pendulum' \| 'spring'`; spring fields `massG`, `springMassG` sit on the shared `Settings` |
| `apps/web/src/screens/LengthGraph.tsx` | 3 | Pendulum / Spring tabs hard-coded |
| `apps/web/src/tracking/frameRun.ts` | 3 | `mode: 'pendulum' \| 'spring'` |
| `apps/web/src/tracking/autoDetect.ts` | 2 | `findSpringTop` vs `findPivot` |
| `apps/web/src/screens/Result.tsx` | 1 | Push check off for the spring |
| `apps/web/src/screens/Runs.tsx` | n/a | Takes a separate `springRuns` list from App |
| `apps/web/src/screens/Viva.tsx` | n/a | Optional `spring` prop switches the question bank |
| `apps/web/src/components/Demo3D.tsx` | n/a | `spring` prop |

## 2. Pendulum-only by design (not branches, but block a third experiment)

- **Storage.** `state/db.ts` stores `SavedRun` with a pendulum `RunResult`. Spring runs are never stored in IndexedDB; the Runs tab keeps them only for the visit, and the spring graph keeps `{massKg, periodS}` in localStorage (`state/springRuns.ts`).
- **Contracts.** `MistakeId`, `Mistake` and `RunResult` are the pendulum's. `VivaQuestion.mistake` is typed `MistakeId | 'none'`, so the spring bank only fits by casting. `StringKey` is one union for the whole app; the spring went around it with its own `SpringKey` and `springT` (English only on screen, `springRecordT` for the record).
- **Screens.** `Result.tsx`, `Record.tsx`, `Viva.tsx`, `Twin`, `LtCard`, `BeforeAfter` read pendulum fields. The spring has its own `SpringResult.tsx` (278 lines) that holds result, working, graph and record in one screen.
- **Reel.** `PlayWorking` takes `samples` and `pivot` for the opening replay (camera experiments only) and maps poses by step index (`STEP_POSES`). A mic or readings experiment has no samples to replay.
- **Lab home.** `Setup.tsx` is both the Lab home and the pendulum's setup sheet. "More experiments are coming" is a fixed line.
- **Tabs.** Lab, Runs, Graph. Graph means L–T² or T²–m.
- **Deep link.** `?demo=wide|careful` opens the pendulum demo only.

## 3. What a new experiment needs that does not exist

- A place in the Lab home and a route that is not a new `case` in `App.tsx`.
- Its own Setup, Capture, Result, Viva and Record without touching the shared screens.
- Run storage for any result shape, listed in Runs.
- Its own string keys in five languages without a contracts change per experiment.
- Shared input blocks: camera capture for non-pendulum tracking, audio input, typed readings, needle reading.
- A way to stay hidden until it passes the ship gate.

## 4. Decision for Prompt 0 (to confirm at Gate B)

Moving the pendulum and spring's 17 Live branches into the new structure is the riskiest part, and no new experiment touches `Live.tsx`. So:

- **Now (merge today):** the registry, the Lab home from the registry, one generic route for every new experiment, generic run storage, the shared blocks, the scaffold, the docs. The pendulum and spring are registered as **built-in** entries: the Lab home lists them from the registry, but their screens and `Live.tsx` keep working as they do. Nothing new may add a branch to the shared screens.
- **Finale:** move the pendulum and spring fully into `experiments/pendulum` and `experiments/spring` and delete the branches, once the new experiments prove the platform API.
