# AirLab build plan: Dec 16 to Dec 20

> **For agentic workers:** each task below is one Claude Code session. Read `CONTEXT.md`, `AGENTS.md` and this file first, do one task, run its "Done when" check, tick its box here, and merge at the next merge point. Use superpowers:executing-plans for the task itself.

**Goal:** the frozen prototype scope in `CONTEXT.md` section 5 (simple pendulum, end to end, on the phone, offline) live on Vercel and as an APK by Dec 20, 18:00 IST.

**Architecture:** npm workspaces monorepo. Track A (Account A) builds `apps/web`; Track B (Account B) builds `packages/physics`, `packages/ai`, `packages/content` and `analysis`. The tracks meet only through `packages/contracts` and the day-zero stubs, so neither ever waits for the other.

**Tech stack:** Vite, React, TypeScript (strict), Vitest, `@mediapipe/tasks-genai` on WebGPU, Web Speech API, `vite-plugin-pwa`, IndexedDB, Capacitor Android, Python with OpenCV and NumPy.

**Spec:** `CONTEXT.md` (what) and `AGENTS.md` (how to work). This plan only says when and in what order. Session prompts for each day are in `PROMPTS.md`.

**Live link:** https://airlab-iqoo-nine.vercel.app (camera test at `/camera-test`)

**Clock:** written Dec 16, 21:00 IST. Code freeze Dec 20, 12:00. Submission ready Dec 20, 18:00. Portal closes 23:59.

## Status, Dec 19 morning

Checked against `main` at `3640f21`: typecheck, lint, 717 tests and the build pass.

**Everything in the prototype column is built.** What is left is proof on a real pendulum and the release:

| Left to do | Tasks | Who |
| --- | --- | --- |
| Ten real runs on the OPPO with a homemade pendulum; nothing real has been measured yet | A2.2, A2.3, A4.4, B2.4, B3.2, A-6 | Humans, then Claude fixes the worst failure |
| Check this week's screens on the phone: setup checks, gyroscope, live curve speed, arc red above 10° | A3.5, A-6, C-8 recheck | Humans |
| Native review of hi, te, ta, kn; 36 lines from Dec 18 are English only | B3.3 | Humans |
| Airplane-mode second visit, cached load under 2 s | A4.2 | Humans |
| Signed APK from the frozen `main` (v0.1.0 is from Dec 17) | A4.3, A5.1, A-7 | Humans |
| Make the repo public | B4.1 | Team lead |
| Demo video, team video, deck, portal | Dec 20 | Humans |

### Dec 19 afternoon: ten experiments (mentor direction)

- [x] **P-0 Experiment platform** (Sarvan, Prompt 0). Registry and Lab home, generic route and run store, shared blocks and sensors, agent hooks for pendulum and spring, `npm run new-experiment <id>`, `docs/experiment-platform.md`. Pendulum and spring screens unchanged (before and after screenshots, light and dark); main chunk +2.7 KB gzipped.
- [x] **P-1a Ask AirLab, rules only** (Sarvan, Dec 19): router in five languages, answers from the agent hooks, demo, viva and record actions with Undo. Basic tier, no model.
- [x] **Lab home follows the NCERT kit manual** (Sarvan, Dec 19): Class 11 and Class 12 in the manual's order, then Additional experiments; each experiment has its own icon. PR #17.
- [ ] **P-1b Ask AirLab with the model** (planner, retrieval, number check, history) and **P-2 lab agent**: finale, see `docs/FINALE.md`

Each experiment follows `docs/prompts/experiment-standard.md` on branch `exp/<id>`, and shows as Coming soon until its ship gate passes.

| Order | Id | Owner | Status |
| --- | --- | --- | --- |
| done | `pendulum` | built | ready |
| done | `spring` | built | ready |
| S-1 | `sonometer` | Santhosh | [x] live Dec 19; pluck sounds pass on the phone, not yet tried on a real wire |
| S-2 | `ohms-law` | Santhosh | [x] live Dec 19; typing test passed on the phone, not yet tried with a real circuit |
| S-3 | `resonance-tube` | Santhosh | [ ] built Dec 19, demo works; hidden until tried with a real tube |
| R-1 | `viscosity` | Rohith (finished by Santhosh) | [x] live Dec 20; demo tested, not yet tried with a real jar |
| R-2 | `tangent-galvanometer` | Rohith (built by Santhosh) | [x] live Dec 20; demo tested, not yet tried with a real compass and coil |
| R-3 | `emi` | Rohith | [ ] |
| last | `vernier` | Sarvan | [ ] merged, hidden; phone check passed Dec 19, ship gate next |
| last | `screw-gauge` | Sarvan | [ ] merged, hidden; phone check next |

Ticks below mean the task's "Done when" check passed. A task that is built but still waits on its phone check stays open, with a "Dec 19" note saying what is left.

---

## How this plan works

- **Three lanes a day.** Track A, Track B, and Humans (filming, reviews, videos, deck). Agents never wait on each other; when a task needs something from the other track, it builds against the stub or mock and swaps in the real thing later.
- **One dependency tonight, with a way round it.** The repo skeleton (A1.1) must land before Track B can work in `packages/`. Track B starts tonight in `analysis/`, which needs nothing from the skeleton. If A1.1 slips past 23:30, B0.2 moves to Dec 17 morning and B keeps going on B0.1.
- **Merge points.** 14:00 and 22:00 every day. Each lists what must be on `main` by then. On Dec 20 the only merge is the 12:00 code freeze. Whoever merges second runs `npm install` and commits the lockfile.
- **`main` always builds.** Before any merge: `npm run typecheck`, `npm test`, `npm run build -w apps/web`.
- **StringKey.** A1.1 defines a full `StringKey` union up front (every screen's labels, states and errors). Adding a key later is a one-line contracts change, agreed in chat and named in the commit. Until real copy lands, `t()` returns the key itself, so screens never block on copy.
- **README.md** belongs to Track B, by agreement of both humans.
- **Skills.** Before a design or copy session, check the skills are installed (see the skills table at the end). If one is missing, stop and tell the human, as `AGENTS.md` says.

## Global constraints

Copied from `CONTEXT.md` and `AGENTS.md`. Every task includes these.

- No backend, API routes, serverless functions, API keys, telemetry or analytics. Camera frames never leave the phone.
- Network only to load the app and to download the model file once.
- Must work in airplane mode after the first visit.
- Frame timing from `requestVideoFrameCallback` media time, never `Date.now()`.
- Camera 640×480 back camera, processed at 320×240.
- The language model never decides: mistakes, numbers and corrections come from `packages/physics`. Every AI feature has a non-AI fallback.
- `explain()` must resolve, never throw; 8 s timeout, then template text.
- Ask before any 2 GB download.
- Languages: UI and explanations in English. Viva and spoken feedback in English, Hindi, Telugu and Tamil (`Lang = 'en' | 'hi' | 'te' | 'ta'`).
- Viva bank: at least 5 questions for `wide_release`, 2 for each other rule, in all four languages, three options, one correct, one-line reason.
- Copy: plain words for a Class 11 student, short sentences, no em dashes, no hype, numbers with units. All copy in `packages/content`.
- Touch targets at least 48 px. Live screen readable from 1.5 m.
- Budgets: tracking under 10 ms per frame on the OPPO K13 Turbo Pro; 30 fps steady; `analyseRun` under 200 ms; cached load under 2 s; Lite first words under 3 s.
- Physics formulas are never tuned. Only the 5% and 10% thresholds are tuned, on Dec 19, from `analysis/run_clips.py`.

## Review focus

Cases the spec implies but is easy to miss. Each is pinned to the task that owns it.

1. **Camera permission denied or no back camera:** the Live screen shows a clear message and a retry, never a blank preview. Owner: A2.2, checked again in A3.5.
2. **Length typed in centimetres (for example `100`):** Setup rejects values outside 0.2 to 3.0 m with a message saying "metres". Owner: A2.1 (unit test on the validator).
3. **Tab hidden or screen locks mid-run:** frames stop, so the run is marked incomplete and the student is asked to redo it, not given a wrong g. Owner: A2.3.
4. **Model download interrupted or storage full:** the tier drops one level, the choice is saved, and the app keeps working in Basic. Owner: B2.1 (test with the loader mocked to fail).
5. **Bob leaves the frame or is lost for a few frames:** samples get `found: false`, the run still analyses, and `bob_lost` fires only above the threshold. Owner: B1.3 (rule test), A2.2 (tracker marks `found: false`).

---

## Dec 16, tonight

| Track A | Track B |
| --- | --- |
| A0 This plan | B0.1 Synthetic pendulum and Python reference start |
| A1.1 Monorepo, contracts, stubs | B0.2 AI and voice checks on the phone (after A1.1 is on main) |
| A1.2 Camera test page and Vercel deploy | |

### Track A

- [x] **A0 Plan.** `docs/plan.md`, `docs/FINALE.md`, Tamil added to `CONTEXT.md`, `AGENTS.md`, `PROMPTS.md`.
  Done when: committed to `main`.
- [x] **A1.1 Monorepo, contracts and day-zero stubs.** Prompt A1 steps 1 to 3. Root `package.json` with workspaces and scripts, `tsconfig.base.json`, `.gitignore`; `packages/contracts` (types word for word from `AGENTS.md`, plus `mocks.ts` and the full `StringKey` union); stubs for every function in "Package APIs" returning mocks; one passing test per package; `packages/ai/playground` with "Load model" and "Speak" buttons.
  Done when: `npm install`, `npm run typecheck`, `npm test` pass from the root and it is on `main`. Tell Account B to pull.
- [x] **A1.2 Camera test page and deploy.** Prompt A1 steps 4 and 5. `apps/web` with `@vitejs/plugin-basic-ssl`, page `/camera-test` showing live fps, dropped frames and ms per frame; deploy to Vercel.
  Done when: `/camera-test` runs on the OPPO phone over the LAN and on Vercel at about 30 fps, and the fps figure is written in the risks table below.
  Dec 16: 28 to 30 fps on Vercel, in the risks table. LAN, dropped frames and ms per frame not recorded.

### Track B

- [x] **B0.1 Synthetic pendulum and Python reference start.** In `analysis/` only. `requirements.txt`; a script that renders a synthetic pendulum video with OpenCV (known L, release angle, 30 fps, 640×480, coloured bob on a plain background); the per-clip calibration JSON format (pivot pixel, bob HSV, length in metres) written down in `analysis/README.md`.
  Done when: the script makes a 1.0 m, 10° clip and a 1.0 m, 45° clip, and their JSON files exist.
- [x] **B0.2 AI and voice checks on the phone.** Prompt B0. Real `detectTier()`, Gemma 3 1B and Gemma 4 E2B loaded in the playground from the team's Hugging Face URL, speed numbers, a prompt box, real `speak()` and a list of every voice on the phone including `ta-IN`.
  Done when: `docs/ai-results.md` has load time, first-token time, tokens per second and tab survival for both models, and which of `en-IN`, `hi-IN`, `te-IN`, `ta-IN` voices exist.

### Humans

- [x] Put the Gemma 3 1B and Gemma 4 E2B web model files, with licence and terms, in the team's public Hugging Face repo, so B0.2 has a URL.
- [ ] Build the pendulum (CONTEXT.md section 13) so it is ready for filming tomorrow.
  Dec 19: still needed; it blocks every real-run task.
- [x] Install the design and copy skills on Account A's machine (skills table at the end).
- [ ] Install antislop and antislop-copywriting on Account B's machine, and check humanizer is there.

### Merge tonight (target 22:00, hard stop 23:59)

- **Track A:** A1.1 on `main`. A1.2 can follow before midnight.
- **Track B:** B0.1 on `main` (only `analysis/`). B0.2 merges when done, even after midnight.

---

## Dec 17

| Track A | Track B |
| --- | --- |
| A2.1 Setup screen and run state | B1.1 Python reference pipeline and fixtures |
| A2.2 Calibration and live tracking | B1.2 Physics core: AGM, period, θ₀, g |
| A2.3 Recording a run and saving samples | B1.3 Mistake rules and real `analyseRun` |
| A2.4 Capacitor smoke test | B1.4 Morpheus external check |

### Track A (prompt A2, unstyled)

- [x] **A2.1 Setup screen and run state.** Length in metres with validation (0.2 to 3.0 m), language picker with all four languages, settings and run state in `apps/web/src/state/`.
  Done when: a unit test shows `100` and `0.05` rejected and `1.0` accepted; the chosen language survives a reload.
- [ ] **A2.2 Calibration and live tracking.** Tap the pivot, tap the bob to sample HSV, then HSV threshold and centroid of the largest patch near the last position at 320×240, a dot on the bob and a line to the pivot. Camera-denied state shown. The tracker is a pure function with a unit test on a synthetic frame.
  Done when: a real pendulum is tracked on the phone in good light with no lost bob, and tracking measures under 10 ms per frame.
  Dec 19: built, with tests, auto-detect of pivot and bob, and the bob-lost search. Tracking measured on the demo pendulum only: 8.7 ms a frame on a Galaxy A55, 6.2 to 6.4 ms on a vivo V29e. Open: a real pendulum on the OPPO.
- [ ] **A2.3 Recording a run.** Start and Stop, collect `Sample[]` with media time, Screen Wake Lock, auto stop at 10 swings or 30 s, a run marked incomplete if the tab is hidden, `analyseRun` (stub or real) shown raw on the Result screen, and "Save samples as JSON".
  Done when: one real run on the phone produces a JSON file, committed to the shared `docs/samples/` folder. Track B copies what it wants into its own fixtures.
  Dec 19: built (Start, Stop, wake lock, auto stop, "Save the samples"). Open: one real run's JSON in `docs/samples/`, which does not exist yet.
- [ ] **A2.4 Capacitor smoke test.** `npx cap add android`, wrap the current build, open `/camera-test` inside the APK.
  Done when: the camera works in the APK and its fps is written in the risks table; WebGPU presence inside the WebView noted.
  Dec 19: superseded by the v0.1.0 APK release (Dec 17). APK fps and WebGPU in the WebView still not written down.

### Track B (prompt B1)

- [x] **B1.1 Python reference pipeline.** `analysis/run_clips.py` as prompt B1 task 1, run on the synthetic clips; `results.csv`; fixtures exported to `packages/physics/test/fixtures/`.
  Done when: on the synthetic 10° clip, corrected g is within 0.5% of the value used to render it, and the 45° clip is flagged `wide_release`.
- [x] **B1.2 Physics core.** `period.ts` (zero crossings, interpolated), `correction.ts` (AGM, five iterations), θ₀ as the mean per-cycle peak, g measured and corrected. Test first.
  Done when: Vitest passes AGM² at 5°, 10°, 45°, 60° against the `CONTEXT.md` table (0.999, 0.996, 0.925, 0.868), the period from a synthetic sine, and the interpolation test.
- [x] **B1.3 Mistake rules and real `analyseRun`.** `rules.ts` in the order `bob_lost`, `too_few`, `out_of_plane`, `wide_release`, `length_suspect`; `analyseRun.ts` replaces the stub, same signature.
  Done when: each rule has a firing and a not-firing test, rule order is tested, fixtures match Python within 0.5% for g and exactly for the main mistake, and `analyseRun` runs under 200 ms on a 30 s series.
- [x] **B1.4 Morpheus external check.** Prompt B1 task 3. Licence first: stop if it does not allow this use.
  Done when: `analysis/morpheus/report.md` shows lost-frame share, release-angle order, and corrected period spread against raw period spread.
  Done Dec 17. The IRIS check (`analysis/iris/report.md`, 80 real lab runs) was added on top and is the one the README quotes.

### Humans

- [ ] Film the 26 labelled clips (CONTEXT.md section 14), fill `analysis/labels.csv`, share the clips on Drive.
  Dec 19: not filmed; `labels.csv` holds the 20 synthetic clips only. If time is short, the ten real runs of A4.4 come first.

### Merge 14:00

- **Track A:** A2.1 on `main`.
- **Track B:** B1.1 and B1.2 on `main`.

### Merge 22:00

- **Track A:** A2.2 and A2.3 on `main` (tracking and sample export work on the phone). A2.4 result noted.
- **Track B:** B1.3 on `main`: real `analyseRun` replaces the stub. B1.4 report merged if done; otherwise it moves to Dec 18 evening.

---

## Dec 18

| Track A | Track B |
| --- | --- |
| A3.1 Visual direction (taste) | B2.1 Explainer: Basic and Lite tiers |
| A3.2 Live screen (impeccable) | B2.2 English copy and explanation templates |
| A3.3 Setup and Result screens | B2.3 Viva bank in four languages |
| A3.4 Viva and Record screens | B2.4 First run on the real clips |
| A3.5 Checks, critique and polish | |

### Track A (prompt A3)

- [x] **A3.1 Visual direction.** Use the taste skill (`design-taste-frontend`) for direction only: it targets marketing sites, so take its palette, type and tone thinking, not its hero sections or effects. Write `docs/design.md`: palette with contrast ratios, type scale, spacing, components, and the states each screen needs.
  Done when: `docs/design.md` is committed and every text colour pair is at least 4.5:1.
- [x] **A3.2 Live screen.** Use impeccable. Preview, bob dot, pivot line, swing count, live period, readable from 1.5 m. Apply antislop (core) while building.
  Done when: a screenshot taken from 1.5 m on the phone shows the swing count and period clearly.
- [x] **A3.3 Setup and Result screens.** Use impeccable and antislop. Result shows measured g, corrected g, the main mistake card, the explanation slot and the AI chip slot.
  Done when: both screens render with `mockRunResult()` and real copy keys.
- [x] **A3.4 Viva and Record screens.** Use impeccable and antislop. Viva: question, three options, feedback, speak button, text shown when no voice. Record: aim, apparatus, observation table (L, T, θ₀, measured g, corrected g), result, empty interpretation box.
  Done when: both screens render from mocks in all four languages without text overflow.
  Viva and Record now run on real copy in five languages (Kannada added Dec 17); Tamil viva on the phone in `docs/screens/phone-viva-tamil.jpg`.
- [ ] **A3.5 Checks, critique and polish.** Run antislop-ui, antislop-layoutmobile and antislop-human on every screen: contrast, 48 px targets, focus, and the states (camera denied, bob not found, model not loaded, voice missing). Then impeccable critique and polish.
  Done when: every state can be triggered and looks finished; before and after phone screenshots are in `docs/screens/`.
  Dec 19: screens redesigned (glass, light and pitch-black dark) and checked at 390 and 320 px in a desktop browser. Open: the state-by-state check on the phone (camera denied, bob not found, model not loaded, voice missing).

### Track B (prompt B2)

- [x] **B2.1 Explainer tiers.** `createExplainer` for Basic (template) and Lite (Gemma 3 1B). Prompt gives the model the numbers and the template sentence and asks only for a plain rewrite. 8 s timeout. Full tier only behind the tier check, and only if `docs/ai-results.md` shows 8 or more tokens per second.
  Done when: tests show `explain()` resolving with template text when the model is missing, fails to load, or times out, and when WebGPU is mocked away `detectTier()` returns `basic`.
  Tests in `packages/ai/test/explainer.test.ts` and `ai.test.ts`.
- [x] **B2.2 English copy and templates.** Use humanizer and antislop-copywriting. `en.ts` for every `StringKey`; `explanationTemplate` for each rule with number slots.
  Done when: the test "every `StringKey` exists in `en`" passes and each template renders with `mockRunResult()` with no empty slots.
- [x] **B2.3 Viva bank.** Use humanizer and antislop-copywriting for English, then `hi.ts`, `te.ts`, `ta.ts` with "NEEDS NATIVE REVIEW" at the top.
  Done when: the test "every `MistakeId` has viva questions in all four languages" passes with at least 5 for `wide_release` and 2 for each other rule.
- [ ] **B2.4 First run on the real clips.** Run `analysis/run_clips.py` over the 26 clips filmed on Dec 17, with today's thresholds. No tuning yet.
  Done when: `results.csv` is committed and the two metrics are printed; worst clips listed for tomorrow.
  Dec 19: blocked, no real clips filmed. Run on synthetic and IRIS clips instead (`analysis/metrics.md`).

### Humans

- [ ] Native review of Hindi, Telugu and Tamil viva questions as soon as B2.3 is on `main` (a Tamil speaker checks Tamil, a Telugu speaker checks Telugu).
  Dec 19: not done. Kannada now needs a reviewer too.
- [x] Draft the demo script (CONTEXT.md section 15) and the deck outline.
  Dec 19: `docs/demo-script.md` and `docs/deck.md`, with blanks for the real-run numbers.

### Merge 14:00

- **Track A:** `docs/design.md` and the Live screen.
- **Track B:** B2.2 English copy, so screens show real words. B2.1 if done.

### Merge 22:00

- **Track A:** all five screens styled, A3.5 checks done.
- **Track B:** B2.1 explainer (Basic and Lite), B2.3 viva bank in four languages, B2.4 results.

---

## Dec 19

| Track A | Track B |
| --- | --- |
| A4.1 Real packages end to end, AI chip | B3.1 Tune thresholds on 26 clips |
| A4.2 Offline and saved runs | B3.2 Metrics and pitch line |
| A4.3 Android APK | B3.3 Full tier decision and native fixes |
| A4.4 Ten real runs, fix the worst | B3.4 README |

### Track A (prompt A4)

- [x] **A4.1 Real packages end to end.** `analyseRun`, `detectTier` with the AI chip and a manual switch in settings, the explainer, `speak`, Viva from `vivaFor`, Record from the `RunResult`.
  Done when: one full run on the phone goes Setup → Live → Result → Viva → Record with real numbers.
  Checked Dec 17 on a Samsung Galaxy A55 (Chrome, demo pendulum, Tamil viva): 30 fps, 8.7 ms a frame, g 9.09 measured, 9.79 ± 0.03 corrected, wide release 45°, Tamil voice read the question, run and note saved to IndexedDB. Screens in `docs/screens/phone-*.jpg`.
- [ ] **A4.2 Offline and saved runs.** `vite-plugin-pwa` service worker and manifest; runs and records saved to IndexedDB. Model files stay in the model loader's own cache, not the service worker precache.
  Done when: a second visit works in airplane mode, past runs are listed, and cached load is under 2 s.
  Dec 19: built (service worker precaches the app shell; runs in IndexedDB; Runs tab lists them). Open: the airplane-mode second visit and the 2 s load, timed on the phone.
- [ ] **A4.3 Android APK.** Capacitor build of the real app. If WebGPU or the model does not work in the WebView, the APK uses the Basic tier.
  Done when: the APK installs, runs a full pendulum run, and its tier is noted in `docs/ai-results.md`.
  Dec 19: v0.1.0 APK released Dec 17 (GitHub Releases). Open: a build with this week's work, and its tier noted in `docs/ai-results.md`.
- [ ] **A4.4 Ten real runs.** Ten runs on the phone; fix the single worst failure. Deploy to Vercel.
  Done when: the ten results are logged in `docs/runs-dec19.md` and the fix is merged.
  Dec 19: the most important task left. Needs the pendulum.

### Track B (prompt B3)

- [x] **B3.1 Tune thresholds.** Only the 5% and 10% thresholds, never the formulas. Update fixtures and tests together.
  Done when: Vitest and the Python fixtures agree, and false alarms on clean clips are reported.
  Dec 18: no threshold changed (`analysis/metrics.md`). 10° decision: no margin, the rule stays "over 10°"; clean homemade clips aim for about 7°. Recheck on the homemade clips.
- [ ] **B3.2 Metrics and pitch line.** Both metrics from CONTEXT.md section 14 and the filled pitch line.
  Done when: `analysis/metrics.md` has the corrected and uncorrected g errors, the mistake match rate, and the pitch line with real numbers.
  Dec 18: written for IRIS and synthetic, with an IRIS pitch line. Stays open until the homemade clips are in.
- [ ] **B3.3 Full tier decision and native fixes.** Turn the Full tier on only if B0.2 and B2.1 show it stable at 8 tokens per second or more; otherwise it stays off. Apply the native reviewers' changes to `hi.ts`, `te.ts`, `ta.ts` and remove the review banner from reviewed files.
  Done when: the decision is written in `docs/ai-results.md` and viva tests still pass.
- [ ] **B3.4 README.** Use humanizer and antislop-copywriting. Sections as prompt B3 step 3.
  Done when: README has the real metrics, the live link and the APK install steps.
  Dec 19: README has the IRIS and synthetic metrics, the live link, the APK link and a full feature list. Open: the homemade-run numbers from A4.4.

### Humans

- [ ] Rehearse the demo on the real app; note any step that breaks.
- [ ] Draft the team video and the deck with real numbers from B3.2.

### Merge 14:00

- **Track A:** A4.1 and A4.2.
- **Track B:** B3.1 and B3.2.

### Merge 22:00

- **Track A:** A4.3 APK and A4.4 fix; Vercel deployed from `main`.
- **Track B:** B3.3 and B3.4.

---

## Dec 20

| Track A | Track B |
| --- | --- |
| A5.1 Release: Vercel and signed APK | B4.1 Release: README, screenshots, public repo |

- [ ] **A5.1 Release.** Final Vercel deploy, signed release APK on a GitHub Release with install steps, both tested on a second phone that never had the app, including a second visit in airplane mode.
  Done when: both links work from that second phone.
- [ ] **B4.1 Release.** Final metrics in README, screenshots and demo GIF in `docs/`, repo made public, live link, APK release and README opened in an incognito window.
  Done when: everything opens logged out.

Only bugs that break the demo get fixed. Anything else goes into `docs/FINALE.md`.

### Code freeze and final merge: 12:00

- **Both tracks:** everything on `main`, tagged `v0.1.0`. Nothing merges after this.

### Humans, 12:00 to 18:00

- [ ] Film the demo video (2 to 3 minutes) with real numbers from a real run.
- [ ] Film the team video (60 to 120 seconds).
- [ ] Finish the pitch deck.
- [ ] Team lead submits all five links on the portal by 18:00.

---

## Dec 17 additions: coach, comparison, graph, working

Added to the prototype on Dec 17. Requirements: `docs/PRD.md` section 6.7. Prompts and file ownership: `docs/prompts-3-accounts.md`, "Dec 17 additions". All on `main` by Dec 19, 14:00.

### Account C

- [x] **C-6 Coach before release.** N1 and N2. Done when: the arc turns red above 10° and the line is heard in all four languages on the phone.
  Dec 18: heard on a vivo V29e (USB, stand-in bob): "lower" and "ready" in en, hi, te, ta, silent at Start. Not yet tried with the real camera; hi, te, ta wording still needs native review.
- [x] **C-7 Before and after card.** N3 and N4. Done when: tests cover fixed, not fixed, a new mistake and no full swing.
- [x] **C-8 Live angle curve.** N9. Done when: tracking stays under 10 ms a frame on the phone with the curve on.
  Dec 18, vivo V29e, demo run, whole frame callback: median 6.2 to 6.4 ms with the curve, 6.0 to 6.8 ms without, about 30 fps. Recheck on the OPPO.

### Account B

- [x] **B-6 L–T² fit.** N5, N6 and N7. Done when: tests pass and `analysis/lt2.md` holds the precision table.
- [ ] **B-7 Graph screen.** N5 to N8. Done when: three saved runs at different lengths draw a graph on the phone.
  Dec 19: built (Graph tab, L–T² and spring T²–m, example points). Open: three real runs at different lengths on the phone.
- [x] **B-8 Show the working.** N10. Done when: the printed figures give the same g by hand.

### Account A

- [ ] **A-6 Phone check.** Done by a person with the checklist; Claude only fixes one failure.
- [ ] **A-7 Release build.** Done when: the signed APK from the frozen `main` runs on a phone that never had the app.

### Dec 18 additions: live assist and the ideal pendulum

Asked for by the team lead on Dec 18, outside the frozen column in `CONTEXT.md` section 5. Plan: `docs/plan-live-assist.md`.

- [x] **Setup checks before Start**: light, bob, background, phone steady (gyroscope), release angle. Warn only.
- [x] **Live curve, trail, tracking dot, bob-lost banner** with a gap in the curve.
- [x] **You and the ideal pendulum** on Result, with Replay and "What if I let go lower?".
- [x] **Simple or Detailed** in Settings.
  All four built and tested in a desktop browser. Open: thresholds (light 55, stray 48 px, 3°/s) and the gyroscope on the OPPO.

---

## Risky unknowns

| Unknown | Test | When | Fallback |
| --- | --- | --- | --- |
| Camera at 30 fps in Chrome on the OPPO, with `requestVideoFrameCallback` | A1.2 `/camera-test`: fps, dropped frames, ms per frame over 60 s. **Result Dec 16:** 28 to 30 fps on Vercel (LAN not checked; dropped frames and ms per frame not recorded) | Dec 16 | Ask for 30 fps in constraints; if it stays below, accept 24 fps and log drops (the physics uses real timestamps, so a lower rate still works); move tracking to a Web Worker only if the UI lags |
| Tracking under 10 ms per frame | A2.2 timing overlay on the phone | Dec 17 | Search only a window around the last position; skip every other pixel; Web Worker |
| Gemma 3 1B (Lite) loads and runs on the phone | B0.2 playground: load time, tokens per second, tab survives. **Result Dec 16:** loads in 86 s with the 700 MB download, 19.5 to 27 tok/s, tab survived; wording is wrong, so it only rewrites the template (`docs/ai-results.md`) | Dec 16 | Basic tier (templates); the app is complete without a model |
| Gemma 4 E2B (Full, about 2 GB) loads | B0.2 playground, after asking before the download. **Result Dec 16:** loads in 347 s with the 2 GB download, 19.9 tok/s, tab survived, correct English; Hindi, Telugu and Tamil still to check (B3.3) | Dec 16 | Lite tier; Full stays off for the prototype and moves to the finale |
| Hindi, Telugu and Tamil voices exist | B0.2 voice list on the phone; test `hi-IN`, `te-IN`, `ta-IN`. **Result Dec 16:** all four (`en_IN`, `hi_IN`, `te_IN`, `ta_IN`) exist and are offline on the OPPO; no speech pack needed | Dec 16 | `speak()` returns false and the text is shown on screen; note which voices need the Google speech pack installed, for the demo phone |
| Camera inside the Capacitor APK | A2.4 smoke test | Dec 17 | Add the Android camera permission and grant the WebView's permission request; if it still fails, ship the APK as a Trusted Web Activity of the Vercel site, which runs in Chrome itself |
| WebGPU inside the Android WebView | A2.4 note, A4.3 full check | Dec 17, 19 | The APK uses the Basic tier; the web link keeps Lite |
| Bob lost in a real room | A2.2 and the 3 bob-lost clips | Dec 17 | Matte orange or green tape, plain wall, more light; the `bob_lost` rule tells the student what to change |
| Model hosting and licence | Humans set up the Hugging Face repo before B0.2. **Result Dec 16:** public at `sarvan-2187/airlab-models`, both licences in the README, CORS open | Dec 16 | Serve the model file from the same Vercel deploy if size limits allow; otherwise Basic only |
| Design and copy skills missing on a machine | Check at the start of A3.1, B2.2, B2.3, B3.4 | Each session | Run the install command from the skills table; if it fails, stop and tell the human, as `AGENTS.md` says |

Measured results go here as tests run:

- Camera fps in Chrome: 28 to 30 fps on Vercel (Dec 16); 30 fps, 8.7 ms a frame on a Galaxy A55 (Dec 17, demo)
- Camera fps in the APK: _not recorded_
- Lite tokens per second: 19.5 to 27 (Dec 16, OPPO); Full 19.9
- Voices present: `en_IN`, `hi_IN`, `te_IN`, `ta_IN`, all offline on the OPPO
- Tracking with the live curve on: 6.2 to 6.4 ms a frame on a vivo V29e (Dec 18, demo); OPPO not yet

## If we fall behind

Cut in this order, and write each cut in `docs/FINALE.md`:

1. Full AI tier.
2. Analysing a recorded video (already a stretch goal).
3. Lite tier polish: keep Lite only if it is stable, otherwise ship Basic.
4. Morpheus external check (B1.4).

Never cut: tracking, `analyseRun` with the five rules, the viva in four languages from the question bank, offline after the first visit, the web link.

## Skills per task

| Skill | Used in | Account A (Dec 16) | Account B |
| --- | --- | --- | --- |
| superpowers (brainstorming, writing-plans, executing-plans) | every task | installed | check |
| taste (`design-taste-frontend`) | A3.1 | installed | not needed |
| impeccable (includes critique and polish) | A3.2 to A3.5 | installed | not needed |
| antislop (core) | A3.2 to A3.5, B2.2, B2.3, B3.4 | installed | install |
| antislop-ui, antislop-layoutmobile, antislop-human | A3.2 to A3.5 | installed | not needed |
| antislop-copywriting | B2.2, B2.3, B3.4 | installed | install |
| humanizer | B2.2, B2.3, B3.4 | installed (plugin) | check |

Install commands (user level, for Claude Code). Each skill ran a security scan on install; read its skills.sh page once before first use, since skills run with full agent permissions.

```bash
npx skills add Leonxlnx/taste-skill -g -a claude-code -s design-taste-frontend -y
npx skills add pbakaus/impeccable -g -a claude-code -s impeccable -y
npx skills add miqdadbadjuber/anti-slop -g -a claude-code -s antislop antislop-ui antislop-layoutmobile antislop-human antislop-copywriting -y
```

Account B needs only: `npx skills add miqdadbadjuber/anti-slop -g -a claude-code -s antislop antislop-copywriting -y`
