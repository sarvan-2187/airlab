# AirLab: Product Requirements Document

Version 1.0, Dec 17, 2026. Owner: Team WeLoveIQOO.
Source of truth for scope and physics: `CONTEXT.md`. This PRD restates it as requirements, adds acceptance criteria, and records the decisions taken on Dec 17 (no lab access, three Claude accounts).

---

## 1. Summary

AirLab turns a phone into a physics practical instructor. The student sets up a simple pendulum, the phone watches it through the camera, measures the period and g, finds the technique mistake, explains and corrects the result, and runs a short viva on that exact mistake. Everything runs on the phone, offline, with no server.

**Tagline:** Your phone watches, measures and teaches.
**Core idea:** AI sees, physics judges, AI teaches.

## 2. Problem

- One teacher supervises a full lab, so nobody watches each group's technique.
- When g comes out wrong, students cannot tell if the cause was technique, measurement or theory. Many copy a friend's value.
- The CBSE Class 11 practical is worth 30 marks, including the record and the viva.
- Help is mostly in English only.
- Existing apps (phyphox and similar) use the phone's own sensors as the instrument. None watch the student's apparatus, diagnose technique, correct the result and test understanding.

## 3. Users

| User | Need | Context |
| --- | --- | --- |
| Class 11 and 12 student (primary) | Know why the result is off and how to fix it; prepare for the viva | Crowded lab or at home; phone propped 1.5 m away |
| Teacher (secondary) | Show a class what good technique looks like | One phone on a projector, teacher-led demo |

Many schools ban phones in class, so the product story is teacher-led demos and home practicals.

## 4. Goals and non-goals

### Goals (prototype, Dec 20)

1. One experiment, the simple pendulum, done end to end on a phone.
2. Corrected g within a few percent of the local value for releases up to 45°.
3. The right main mistake named for most runs, with few false alarms on clean runs.
4. Viva in English, Hindi, Telugu and Tamil, spoken where a voice exists.
5. Works in airplane mode after the first visit. Web link plus Android APK.

### Non-goals (no debate)

Teacher dashboard, accounts, cloud sync, any backend, analytics, a second experiment, ArUco, hand tracking, PDF export. These go into `docs/FINALE.md`.

## 5. User flow

Setup → Calibrate → Live → Result → Viva → Practical record

| Step | What the student does | What the app does |
| --- | --- | --- |
| Setup | Types string length in metres, picks a language | Validates 0.2 to 3.0 m; remembers the language |
| Calibrate | Taps the pivot, then the bob | Samples the bob colour (HSV) at the tap |
| Live | Presses Start, releases the bob | Tracks at 320×240, 30 fps; stops at 10 swings or 30 s; keeps the screen awake |
| Result | Reads the numbers | Shows measured g, corrected g, main mistake card, explanation, AI chip |
| Viva | Answers 3-option questions | Picks questions for the main mistake, speaks them, gives feedback |
| Record | Fills the interpretation box | Shows aim, apparatus, observation table, result |

**Added Dec 17:** "Analyse a recorded video" (already a stretch goal in `CONTEXT.md` section 5) becomes a must-have, because the team has no lab access. The same tracker and physics run on a video file picked from the phone. See section 11.

## 6. Functional requirements

### 6.1 Camera and tracking (App track)

| ID | Requirement | Acceptance |
| --- | --- | --- |
| F1 | Back camera at 640×480, processed at 320×240 | Live screen shows the preview; `/camera-test` reports 28 to 30 fps |
| F2 | Frame time from `requestVideoFrameCallback` media time, never `Date.now()` | Code review; unit test on timestamps |
| F3 | Pivot tap and bob tap; bob colour sampled as HSV | Any tape colour works on a plain wall |
| F4 | HSV threshold, largest patch near the last position | Under 10 ms per frame on the OPPO K13 Turbo Pro |
| F5 | Frames with no bob get `found: false` | Tracker unit test on a synthetic frame |
| F6 | Run ends at 10 full swings or 30 s; tab hidden marks the run incomplete | Tested on the phone |
| F7 | Camera denied, no camera, camera in use: clear message and retry | Each state can be triggered |
| F8 | Analyse a recorded video file with the same tracker | Synthetic and dataset clips give the same result as `analysis/run_clips.py` within 0.5% for g |

### 6.2 Physics (Core track, `packages/physics`)

```
g_measured  = 4π² L / T²
g_corrected = g_measured / AGM(1, cos(θ₀ / 2))²
```

| ID | Requirement | Acceptance |
| --- | --- | --- |
| P1 | Period from interpolated zero crossings of θ, averaged over full swings | Synthetic sine test |
| P2 | Release angle θ₀ for the rule: largest abs θ in the first two half-swings | Unit test |
| P3 | θ₀ for the correction: mean of each cycle's peak angle | Unit test |
| P4 | AGM with five iterations | AGM² at 5°, 10°, 45°, 60° = 0.999, 0.996, 0.925, 0.868 |
| P5 | `analyseRun(samples, cal)` returns a full `RunResult` | Under 200 ms on a 30 s series |
| P6 | Matches the Python reference | Within 0.5% for g, exact for the main mistake, on every fixture |

### 6.3 Mistake rules

Run in order; the first that fires is the main mistake.

| Rule | Fires when | Student hears |
| --- | --- | --- |
| `bob_lost` | Over 10% of frames with no bob | Use brighter light and a plain wall |
| `too_few` | Fewer than 5 full cycles | Let it swing 10 full swings |
| `out_of_plane` | Pivot-to-bob distance varies over 5% | The bob is circling, or the phone is not square |
| `wide_release` | Release over 10° (strong over 20°) | Your release explains X% of the low g; release below 10° |
| `length_suspect` | Corrected g outside 9.4 to 10.2 m/s² with no other mistake | Measure to the centre of the bob |

Only the 5% and 10% thresholds may be tuned, on labelled clips. Formulas are never tuned.

**Known issue (Dec 17):** the synthetic 10° clip measures 10.01° and fires `wide_release` (see `analysis/results.csv`). A student told to "release at 10°" will be flagged. Decide on Dec 19 tuning: either the rule fires above a margin (for example 11°), or the copy says "release below 8°". Record the decision in `docs/plan.md`.

### 6.4 AI (Core track, `packages/ai`)

| Tier | Picked when | Model | Output |
| --- | --- | --- | --- |
| Full | WebGPU, `deviceMemory` 8, speed test passes | Gemma 4 E2B (about 2 GB) | Live explanation and viva wording |
| Lite | WebGPU, Full not picked or failed | Gemma 3 1B | English rewrite of the template |
| Basic | No WebGPU | None | Templates and question bank |

| ID | Requirement | Acceptance |
| --- | --- | --- |
| AI1 | The model never decides causes, numbers or corrections | Prompt gives it the finished template sentence; it only rewrites |
| AI2 | `explain()` always resolves; 8 s timeout, then template text | Tests with the model missing, failing and timing out |
| AI3 | Ask before any 2 GB download | Confirmation dialog |
| AI4 | Tier drops one level on failure and remembers it | Test with loader mocked to fail |
| AI5 | `speak()` returns false when no voice; text shown | Tested with a missing voice |

Measured Dec 16 on the OPPO (`docs/ai-results.md`): Lite 19.5 to 27 tok/s but poor wording on its own; Full 19.9 tok/s with correct English. All four Indian voices present offline.

### 6.5 Content (`packages/content`)

- Every `StringKey` has English copy. No hard-coded strings in `apps/web`.
- Explanation templates for each rule, with number slots, no empty slots.
- Viva bank: at least 5 questions for `wide_release`, 2 for every other rule and for `none`, in en, hi, te, ta. Three options, one correct, one-line reason.
- Hindi, Telugu, Tamil reviewed by native speakers before release.
- Copy rules: plain words for Class 11, short sentences, no em dashes, no hype, numbers with units.

### 6.6 Practical record and storage

- Record screen: aim, apparatus, observation table (L, T, θ₀, measured g, corrected g), result, empty interpretation box.
- Runs and records saved in IndexedDB. Past runs listed.

## 7. Non-functional requirements

| Area | Requirement |
| --- | --- |
| Privacy | No server, API keys, telemetry or analytics. Camera frames never leave the phone |
| Network | Only to load the app and download the model once |
| Offline | Full run works in airplane mode after the first visit |
| Performance | Tracking under 10 ms per frame; 30 fps; `analyseRun` under 200 ms; cached load under 2 s; Lite first words under 3 s |
| Accessibility | Touch targets 48 px or more; text contrast 4.5:1 or more; live screen readable at 1.5 m |
| Platforms | Chrome on Android (web link on Vercel), Capacitor APK |
| Quality | TypeScript strict; `npm run typecheck`, `npm test`, `npm run build -w apps/web` pass on `main` |

## 8. Success metrics

Reported in the README and deck, only from real measurements:

1. **g accuracy:** median absolute error of corrected g against the reference g, shown next to the uncorrected error, on clean and wide-release clips.
2. **Mistake detection:** share of clips where the main mistake matches the label, plus false alarms on clean clips.
3. **External check:** corrected period spread on footage we did not film (Morpheus done; IRIS planned).

Pitch line template: "On [N] runs, corrected g landed within [X]% of the local value, and AirLab named the right mistake in [A] of [B] runs." Say which runs were real, dataset or synthetic. Never mix them into one number.

## 9. Architecture

npm workspaces monorepo. Packages export TypeScript source; Vite builds the app.

| Folder | Owner | Content |
| --- | --- | --- |
| `apps/web` | Account A (App) | React PWA, camera, tracking, screens, APK |
| `packages/physics`, `analysis/` | Account B (Physics) | Physics engine, rules, Python reference, datasets, metrics |
| `packages/ai`, `packages/content` | Account C (AI and content) | Tiers, explainer, voice, all copy, viva bank |
| `packages/contracts`, root, `docs/` | Shared, by agreement | Types, mocks, plans |

The tracks meet only through `packages/contracts` and the public `src/index.ts` of each package.

## 10. Milestones

| Date | Milestone |
| --- | --- |
| Dec 17 | Real `analyseRun` on `main`; English copy; video-file input started; datasets downloaded |
| Dec 18 | Explainer Basic and Lite; viva bank in four languages; app runs on recorded clips end to end |
| Dec 19 | Thresholds tuned; metrics and pitch line; APK tested; README |
| Dec 20, 12:00 | Code freeze, `v0.1.0` tag |
| Dec 20, 18:00 | Five links submitted (portal closes 23:59) |

## 11. Risks and decisions

| Risk | Impact | Decision |
| --- | --- | --- |
| **No lab access, no pendulum yet** (Dec 17) | The core claim "the phone watches your apparatus" cannot be shown live; the 26 labelled clips cannot be filmed | (1) Build a homemade pendulum anyway: thread or a phone charger cable, a padlock or a lemon in coloured tape, a door frame (`CONTEXT.md` section 13). It needs no lab and no Amazon order. (2) Make "Analyse a recorded video" work so dataset and synthetic clips run through the real app. (3) Use public datasets for accuracy (`docs/datasets.md`). (4) Generate synthetic mistake clips for rule tests. |
| Physics still a stub on Dec 17 | The app shows mock numbers; Result, Viva and Record are not real | Account B does B1.2 and B1.3 first, before anything else |
| Content still a stub | Screens show keys, viva is mock | Account C starts with English copy |
| Judges see only synthetic numbers | Weak credibility | Report dataset numbers (IRIS has a known 0.50 m length) and label every figure's source |
| Dataset licences | Cannot redistribute | Clips never committed; credit in README; IRIS is CC BY-NC 4.0, non-commercial use only |
| WebGPU missing in the Android WebView | APK has no model | APK runs Basic; web link keeps Lite |

## 12. Open questions (for the mentor)

1. Is a web link plus an APK acceptable as the prototype link?
2. Does the demo have to be filmed on an iQOO phone?
3. Is on-device AI weighted in Round 2 scoring?
4. Public repo, or private shared with evaluators?
5. **New:** is a demo on recorded and public-dataset footage acceptable if a live pendulum is not available?
