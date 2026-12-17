# Status check: Dec 17, 2026

Checked against `docs/plan.md` and the code on `main` (commit `0741617`). `npm run typecheck` and `npm test` (22 tests) pass.

"Code done" means the code is on `main` but the plan's "Done when" check (usually a test on the phone with a real pendulum) has not been run.

## Summary

| Track | Done | Code done, not checked | Not started | Blocked |
| --- | --- | --- | --- | --- |
| A (App, `apps/web`) | 6 | 7 | 2 | 1 |
| B (Core: physics, AI, content, analysis) | 4 | 1 | 10 | 1 |

**The App track is about two days ahead. The Core track is the bottleneck.** `analyseRun`, `createExplainer`, `t()` and `vivaFor` are all still day-zero stubs, so every Result, Viva and Record screen shows mock numbers. Nothing the app shows today is a real measurement.

## Track A (App)

| Task | State | Evidence |
| --- | --- | --- |
| A0 Plan | Done | `docs/plan.md`, `PROMPTS.md` |
| A1.1 Monorepo, contracts, stubs | Done | Workspaces, `packages/contracts`, stubs |
| A1.2 Camera test and deploy | Done, numbers partly missing | https://airlab-sepia.vercel.app, 28 to 30 fps; dropped frames and ms per frame not recorded |
| A2.1 Setup screen and run state | Done | `state/settings.test.ts` |
| A2.2 Calibration and live tracking | Code done | `tracking/tracker.ts` with tests; never run on a real pendulum, 10 ms budget not measured |
| A2.3 Recording a run | Code done | `state/exportRun.ts`; no real run JSON (`docs/samples/` does not exist) |
| A2.4 Capacitor smoke test | Code done | `apps/web/android/`; camera fps and WebGPU in the WebView not recorded |
| A3.1 Visual direction | Done | `docs/design.md` |
| A3.2 Live screen | Done | `docs/screens/after-live.jpg` |
| A3.3 Setup and Result screens | Done | `docs/screens/after-setup.jpg`, `after-result.jpg` |
| A3.4 Viva and Record screens | Code done | Screens exist; four-language overflow check waits on real copy |
| A3.5 Checks and polish | Code done | Before and after screenshots; state-by-state check not written down |
| A4.1 Real packages end to end | Code done, waiting on B | AI chip and settings switch done; packages still return mocks |
| A4.2 Offline and saved runs | Code done | `vite-plugin-pwa`, `state/db.ts`; airplane-mode test not recorded |
| A4.3 Android APK | Not started | Needs real packages |
| A4.4 Ten real runs | **Blocked** | No pendulum |
| A5.1 Release | Not started | Dec 20 |

Extra: `camera/fakePendulum.ts` draws a pendulum as a fake camera (`?fake=1`, dev builds only). Its motion is a pure cosine, not real physics, so it is only good for checking screens.

## Track B (Core)

| Task | State | Evidence |
| --- | --- | --- |
| B0.1 Synthetic pendulum | Done | `analysis/make_synthetic.py`, real ODE, 5°, 10°, 45° clips |
| B0.2 AI and voice on the phone | Done | `docs/ai-results.md`: Lite 19.5 to 27 tok/s, Full 19.9 tok/s, all four voices |
| B1.1 Python reference | Code done | `run_clips.py`, `results.csv`; fixtures not exported to `packages/physics/test/fixtures/` |
| B1.2 Physics core | **Not started** | `packages/physics/src/index.ts` is a stub |
| B1.3 Mistake rules, real `analyseRun` | **Not started** | Stub |
| B1.4 Morpheus external check | Done | `analysis/morpheus/report.md` |
| B2.1 Explainer tiers | Partly | `detectTier` and `speak` real; `createExplainer` is a stub |
| B2.2 English copy and templates | **Not started** | `packages/content` has 15 placeholder strings |
| B2.3 Viva bank | **Not started** | Mock questions |
| B2.4 First run on real clips | **Blocked** | No real clips |
| B3.1 to B3.4, B4.1 | Not started | Dec 19 and 20 |

## Humans

| Task | State |
| --- | --- |
| Models on Hugging Face | Done (`sarvan-2187/airlab-models`) |
| Build the pendulum | **Not done** (no lab; Amazon order slow) |
| Film 26 labelled clips | **Blocked** |
| Native review of hi, te, ta | Waiting on B2.3 |

## Problems found while checking

1. **False alarm at 10°.** The synthetic clean 10° clip measures 10.01° and fires `wide_release` (`analysis/results.csv`). Rule threshold and copy must agree; decide at B3.1 tuning.
2. **Plan checkboxes are stale.** A2.2 to A4.2 have code on `main` but are unticked, because their phone checks never ran. Tick each one only after its "Done when" check.
3. **Morpheus check is weak on period.** 13 of 18 clips have missing frames; only 5 clips give a usable period spread. Good for tracking, not for g.
4. **No real-world g number exists yet.** Without a pendulum or a dataset with a known length, the pitch line has nothing to say. `docs/datasets.md` fixes this with IRIS (0.50 m known).

## Next

See `docs/prompts-3-accounts.md` for the work split across three Claude accounts and the exact prompts.
