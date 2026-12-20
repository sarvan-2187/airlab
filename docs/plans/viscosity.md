# Viscosity (E11) plan

Spec: `docs/design/viscosity/spec.md`. Branch `exp/viscosity`, now `ready: true`.

## Finish checklist, 20 December 2026

Branch `exp/viscosity-final`. Items are those of `docs/prompts/exp-finish-checklist.md`.

| # | Item | State | Where |
| --- | --- | --- | --- |
| 1 | 2D and 3D views | Done | `Bench.tsx`, `jar3d.ts`, `jar3d.test.ts` |
| 2 | Learn with the professor | Done | `viscosity` in `packages/content/src/experiments/guide/index.ts` |
| 3 | Step-by-step working | Done | `report.ts`, `report.test.ts` (does the job of `working.ts`) |
| 4 | Play the working | Done, 6 steps | `lesson.ts`, `lesson.test.ts` |
| 5 | Demo mode | Done | `DemoPanel.tsx`, `demo.ts`: drawn frames through the real tracker |
| 6 | Mistake rules | Done, 6 rules | `packages/physics/src/experiments/viscosity/drops.ts`. Five have a switch; the Drops slider sets off `too_few_beads` |
| 7 | Viva | Done, 17 questions, 5 languages | `packages/content/src/experiments/viscosity/index.ts` |
| 8 | Record and saved runs | Done | `App.tsx`, `report.ts` |
| 9 | Agent hooks | Done | `viscosityAgent` in content |
| 10 | Offline, loaded on demand | Done, 24.9 KB gzipped | `def.ts`, `index.ts` |

Not done: real drops filmed on a phone, thresholds tuned on them (`// tune`), and native checks of hi, te, ta and kn. Made live on 20 December at Santhosh's request, before a real test.

Demo tested; not yet tried with real apparatus.

Checked in Chrome: demo, all five switches, both views, light and dark, 320 px wide, five languages, camera refused, and offline from the production build. No console errors online. Offline, the shared professor picture `pose-1.webp` did not load; the demo still ran.

Gate B: approved by Sarvan, 19 December 2026
Each task: write the test, see it fail, make it pass, run `npm run typecheck`, `npm test`, `npm run lint`.

- [x] 1. Physics: Stokes η, Re, wall factor, steady stretch, six rules, demo `simulateDrop`. `packages/physics/src/experiments/viscosity/drops.ts`, 13 tests in `packages/physics/test/experiments/viscosity/viscosity.test.ts`. Task 10 retired the scaffold stub.
- [x] 2. Table values: `tableEta(liquid, purityPct, tempC)` in physics, ln-η interpolation of research.md Table V (glycerine 95 to 100%, 10 to 40 °C). Test: 100% at 30 °C gives 0.612; 98% at 20 °C gives 0.939.
- [x] 3. Pixels to metres: `toDropSamples(points, marks, distanceM)` (y along the line between the two tapped marks). Test with two marks 300 px apart for 0.15 m.
- [x] 4. Content `packages/content/src/experiments/viscosity/`: aim, apparatus with home swaps, precautions, errors, result line, rule texts, agent hooks (`facts`, `nextSteps`, `theory`, `apparatus`), viva: 2 or more per rule plus the brief's topics, en/hi/te/ta/kn. Copy is drafted on the canvas screens.
- [ ] 5. Spike page (throwaway): camera + tracker + `analyseDrops` on 3 real drops on the OPPO. Record the numbers in spec.md and retune `RULES`.
- [x] 6. App Setup (`apps/web/src/experiments/viscosity/`): inputs, pre-drop check, phone drawing, language. Shared blocks only.
- [x] 7. App Capture: two-mark + ball taps (`sensors/tapPoints.ts`), `startFrames`, `createTracker`, live path, speed, steady band, 3 drops, lost-ball state.
- [x] 8. App Result: `ResultHero`, `MistakeCard`, distance-time graph with the steady band, per-ball table, `WorkingSteps`, Going further. Save with `saveExpRun`.
- [x] 9. Reel, Viva (`VivaRunner`), Record (`RecordPage`, TN layout).
- [x] 10. Demo: synthetic frames from `simulateDrop` through the real tracker; sliders and 5 toggles.
- [x] 11. Error states: camera blocked, ball lost, camera too slow, offline.
- [ ] 12. Ship gate (experiment-standard Phase 6), then `ready: true`.

## Language review

- Hindi, needs native review
- Telugu, needs native review
- Tamil, needs native review
- Kannada, needs native review

## Verification and limits

The viscosity suite had 50 tests before the 2D and 3D views, which add 7 more. The whole repo has 1,296 with main merged in. The Playwright check in docs/design/viscosity/smoke.py exercises light and dark demo, six poses, viva, record, camera fallback and three synthetic MediaStream drops. Run with the HTTPS dev server and CHROMIUM_PATH pointing to Chromium.

Task 5 and task 12 stay open. No real liquid or OPPO data yet. The slow stream warning and camera timing must be checked on the device. Sensor thresholds are untuned. The castor oil comparison is approximate and limited to 20 to 27 °C. Honey, other liquids and glycerine below 95% have no reference. The demo uses a painted steel ball for the 6 mm fast-fall example.

## Requests for Sarvan

- Arrange the OPPO spike and ship checks described in docs/rohith-pending.md. Review the raw hit fraction against the fitted sample set for long drops.
- Confirm the NCERT kit manual page 41 and the CBSE list. Supply a wider sourced castor oil table if needed.
- Arrange native review for Hindi, Telugu, Tamil and Kannada. Handle the shared README, screenshots and docs/plan.md at the ship gate.
