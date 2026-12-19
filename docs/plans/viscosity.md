# Viscosity (E11) plan

Spec: `docs/design/viscosity/spec.md`. Branch `exp/viscosity`, `ready: false`.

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

The viscosity suite has 50 tests (19 physics, 6 content and 25 web). The Playwright check in docs/design/viscosity/smoke.py exercises light and dark demo, six poses, viva, record, camera fallback and three synthetic MediaStream drops. Run with the HTTPS dev server and CHROMIUM_PATH pointing to Chromium.

Task 5 and task 12 stay open. No real liquid or OPPO data yet. The slow stream warning and camera timing must be checked on the device. Sensor thresholds are untuned. The castor oil comparison is approximate and limited to 20 to 27 °C. Honey, other liquids and glycerine below 95% have no reference. The demo uses a painted steel ball for the 6 mm fast-fall example.

## Requests for Sarvan

- Arrange the OPPO spike and ship checks described in docs/rohith-pending.md. Review the raw hit fraction against the fitted sample set for long drops.
- Confirm the NCERT kit manual page 41 and the CBSE list. Supply a wider sourced castor oil table if needed.
- Arrange native review for Hindi, Telugu, Tamil and Kannada. Handle the shared README, screenshots and docs/plan.md at the ship gate.
