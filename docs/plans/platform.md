# Plan: experiment platform (Prompt 0)

Design: `docs/design/platform/spec.md`. Audit: `docs/design/platform/audit.md`. Screens: Gate A approved Dec 19.
Branch: `claude/laughing-hypatia-8ob82k` (this session cannot push other branch names). Commits: `platform:`, authored as Sarvan, no co-author line.
Target: about 4 hours. Each task ends with its tests green; `main` must build after every commit.

## Task 1. Contracts (30 min)
1. Add `packages/contracts/src/experiment.ts` with the types from the spec; export from `index.ts`.
2. Widen `VivaQuestion.mistake` to `string`.
3. `npm run typecheck`. Show the diff to Sarvan; **no merge to main until "contracts agreed"**.

## Task 2. Package subpaths (15 min)
1. `packages/physics/package.json` and `packages/content/package.json`: add `"./experiments/*": "./src/experiments/*/index.ts"` to `exports`.
2. Test: a tiny `experiments/_probe` import resolves in Vitest and in a Vite build; then remove the probe.

## Task 3. Catalogue, registry, Lab home copy (40 min)
1. Test first (`apps/web/src/experiments/registry.test.ts`): ten entries in the catalogue, ids unique, every id in `ExperimentId`; `visible(false)` returns the ten with `pendulum` and `spring` openable and the rest Coming soon; `visible(true)` marks a def with `ready: false` as In progress and openable; `find` returns the def.
2. `packages/content/src/lab.ts`: `LabKey` and `labT(key, lang)` for titles, lines, class headings, tags, dev banner. English plus the four languages (marked `NEEDS NATIVE REVIEW`). Content test: every `LabKey` exists in all five languages.
3. `catalog.ts`, `types.ts`, `registry.ts` with `import.meta.glob('./*/def.ts', { eager: true })`; `pendulum/def.ts`, `spring/def.ts` as built-ins.

## Task 4. Lab home and the new routes (50 min)
1. `LabHome.tsx` as approved: header (logo, AI chip, settings), title, last run card, Class 11 and Class 12 grids, Coming soon and In progress tags, dev banner. Card icons as inline SVG in `components/exp/ExpIcon.tsx`.
2. `App.tsx`: `home` screen first; Lab tab to `home`; `setup` carries the built-in; `{ name: 'exp', id, run? }` renders `ExperimentHost`; `?dev=1` read once.
3. `Setup.tsx`: remove the radio cards, take `experiment` as a prop, add the Back header with the experiment's icon, name and line. Everything else in it unchanged.
4. `ExperimentHost.tsx`: `React.lazy` on `def.load`, Suspense fallback, error card with Back.
5. Check: Playwright on the preview: Lab → Pendulum → demo run → Result, and Lab → Spring → demo run → Result, light and dark, no page errors.

## Task 5. Run storage and Runs tab (30 min)
1. Test first: `expRuns.ts` against `fake-indexeddb`? No new dependency: test the pure parts (row building, filtering by visibility) and keep the IndexedDB calls thin, as `db.ts` does.
2. `state/db.ts`: database version 2 creates store `expRuns` (keyPath `id`, index `experiment`). The `runs` store untouched.
3. `state/expRuns.ts`: `saveExpRun`, `listExpRuns`, `getExpRun`, `saveExpInterpretation`.
4. `Runs.tsx`: add rows from `expRuns` for visible experiments; tap opens the experiment with that run.

## Task 6. Shared blocks (70 min)
1. `components/exp/`: `ExpScreen`, `ResultHero`, `MistakeCard`, `WorkingSteps`, `VivaRunner`, `RecordPage`, `ReadingsTable`, `ExpIcon`. Styles in `apps/web/src/exp.css`, reusing the app's tokens (`--lseg`, `--ink-soft`, sheet styles) so they match light and dark.
2. `ReadingsTable` test: parse with units and ranges, add and delete rows, error per cell.
3. `PlayWorking`: optional `poses` (one per step) and optional `samples` (no replay scene without them). Test that the pendulum and spring reels are unchanged (same scenes and poses).
4. `sensors/audioInput.ts` (`openMic()` with echoCancellation, noiseSuppression, autoGainControl false; `AudioContext`; level in dB; close). Test the constraint object and the level maths.
5. `sensors/cameraFrames.ts` (`startFrames(source, onFrame)`: back camera via `openBackCamera` or any `MediaStream` such as a demo canvas stream; 320×240 `ImageData` with `requestVideoFrameCallback` media time; wake lock; stop). `sensors/tapPoints.ts` (screen to frame pixels, pure, tested).

## Task 7. Agent hooks for pendulum and spring (20 min)
1. `packages/content/src/experiments/pendulum/agent.ts` and `spring/agent.ts`: `facts`, `nextSteps` (from the mistake rules' advice), `theory` (3 to 4 cards), `apparatus` (lab and home). English now; other languages fall back to English, marked for Prompt 1.
2. Tests: facts carry the result's numbers with units; nextSteps follows the main mistake; a clean run suggests the viva.

## Task 8. Scaffold (30 min)
1. `scripts/new-experiment.mjs` and root script `"new-experiment": "node scripts/new-experiment.mjs"`.
2. Templates per the spec, using the shared blocks; demo toggle; `ready: false`.
3. Check: scaffold `sonometer` in a scratch copy, typecheck, test and build pass, it shows as Coming soon, opens with `?dev=1`, a demo run saves and shows in Runs. Delete it.

## Task 9. Parity and budget (25 min)
1. Rebuild; run `parity.cjs` (after) in light and dark. Compare with the baseline: every screen except the Lab home and the two Setups must match within anti-aliasing noise; list and explain any difference.
2. Main chunk gzip size before and after: under +10 KB.

## Task 10. Docs and merge (25 min)
1. `docs/experiment-platform.md`: how to add an experiment, folders, `ExperimentDef`, shared blocks with one example each, key sets, agent hooks, `?dev=1`, the ship gate link.
2. CONTEXT.md §5: dated note on the mentor direction (Dec 19) and the ten experiments; only ship-gated ones in the prototype.
3. AGENTS.md: replace the Dec 17 ownership exception with vertical ownership by experiment folder; platform, shared blocks and contracts shared.
4. `docs/plan.md`: the platform task and the ten experiments with owners. `docs/FINALE.md`: full move of pendulum and spring off the built-in path; motion service.
5. typecheck, lint, test, build. Wait for "contracts agreed". Merge to `main`, push, and give Sarvan the message for Santhosh and Rohith.

## Risks
- `import.meta.glob` must also work under Vitest: it does with Vite's config; covered by the registry test.
- IndexedDB version bump: an open tab on version 1 blocks the upgrade; `db.ts` already rejects on `blocked`, and the run still shows. Tested by hand once.
- The Setup header change shifts the pendulum Setup layout: expected, approved at Gate A.
