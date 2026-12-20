# Resonance Tube Implementation Plan

## Finish checklist, 20 December 2026

Branch `exp/resonance-tube-final`. Items are those of `docs/prompts/exp-finish-checklist.md`.

| # | Item | State | Where |
| --- | --- | --- | --- |
| 1 | 2D and 3D views | Done | `DemoRig.tsx`, `Rig3d.tsx`, `tube3d.ts`, `tube3d.test.ts`, `airOf` in `demo.ts` |
| 2 | Learn with the professor | Done | `resonance-tube` in `packages/content/src/experiments/guide/index.ts` |
| 3 | Step-by-step working | Done | `working.ts`, `working.test.ts` |
| 4 | Play the working | Done, 5 steps | `reel` in `working.ts` |
| 5 | Demo mode | Done | `demo.ts`, `DemoRig.tsx`: made-up sound through the real detector |
| 6 | Mistake rules | Done, 5 rules, a switch for each | `packages/physics/src/experiments/resonance-tube/index.ts` |
| 7 | Viva | Done, 13 questions, 5 languages | `packages/content/src/experiments/resonance-tube/` |
| 8 | Record and saved runs | Done | `Record.tsx`, `runs.ts` |
| 9 | Agent hooks | Done | `agent.ts` in content |
| 10 | Offline, loaded on demand | Works, but 39.8 KB gzipped, over the 30 KB aim | `def.ts`, `index.ts` |

**Live microphone path: not proven on a real tube yet.** On a vivo V29e the phone hears its own tone well above the room, but the loudest point has not been looked for in a real tube. The lengths are always read and typed by the student, and the demo works without a microphone.

Not done: a real tube, limits tuned on it (`// tune`), and native checks of hi, te, ta and kn. Made live on 20 December at Santhosh's request, before a real test.

Demo tested; not yet tried with real apparatus.

Checked in Chrome: demo by hand and filled in, every switch, both views, light and dark, 320 px wide, five languages, microphone refused, and offline from the production build. No console errors online. Offline, the shared professor picture `pose-1.webp` did not load; the demo still ran.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (or superpowers:subagent-driven-development) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A student finds two loud points in a water tube with the phone's tone and loudness meter, types the lengths, and gets the speed of sound and any mistake.

**Architecture:** Pure physics in `packages/physics`. In the app, a pure level detector and a pure peak tracker turn sound into states, and a pure reducer holds the four readings. The microphone and the demo feed the same detector. Screens use the platform's shared blocks, following `experiments/sonometer` and `experiments/ohms-law`.

**Tech Stack:** TypeScript strict, React 19, Web Audio, Vitest. No new dependency.

**Spec:** `docs/design/resonance-tube/spec.md`. Screens: the pictures in `docs/design/resonance-tube/`.

**Waits on:** the phone test (Phase 4). This plan assumes method A passes. If the human picks method B, Tasks 3, 4 and 5 are rewritten before any code.

## Global Constraints

- Branch `exp/resonance-tube`; commits start `resonance-tube:`; no co-author line. Ask before pushing or merging.
- Work only in the four `resonance-tube` folders, plus `README.md`, `docs/plan.md`, `docs/media/` and `labSections.test.ts` at the ship gate. No shared block changes. No `experiment === ...` in shared screens.
- `ready: false` until Task 8 passes.
- SI units in physics (metres, hertz, °C for temperature). Centimetres only in what is typed or shown.
- All copy in `packages/content`: plain Class 11 words, short sentences, no em dashes, numbers with units.
- Every limit is a named constant marked `// tune`. Time comes from `AudioContext.currentTime`, never `Date.now()`.
- Sound is analysed in memory, never stored or sent.
- Touch targets 48 px. `npm run typecheck`, `npm run lint`, `npm test`, `npm run build -w apps/web` pass before the pull request.

## Review Focus

- Phone locked or Back pressed while the tone plays: the tone and the microphone stop at once (Task 4).
- A door slam or a shout during the search: not marked as the loud point (Task 3).
- The student rests at the loud point for 20 s: the peak still counts (Task 3).
- The second length typed smaller than the first, or the same: asked to check, no negative speed on the Result (Tasks 1 and 4).
- Frequency changed in Setup after lengths were saved: the old lengths are not used with the new tone (Task 4).

---

### Task 1: Scaffold and physics

**Files:** Run `npm run new-experiment resonance-tube`. Replace `packages/physics/src/experiments/resonance-tube/index.ts`; test `packages/physics/test/experiments/resonance-tube/resonance-tube.test.ts`.

**Interfaces, produces:**

```ts
type TubeMistakeId = 'tone_not_heard' | 'one_resonance' | 'wrong_harmonic' | 'end_correction_odd' | 'v_off';
type TubeMistake = ExpMistake<TubeMistakeId> & { skipped?: 'first' | 'second' };   // for wrong_harmonic
type TubeMark = { lengthM: number; riseDb: number | null };                        // null: no marked peak
type TubeSetup = { hz: number; tempC: number; diameterM: number };
type TubeRun = { first: TubeMark[]; second: TubeMark[] };
type TubeResult = {
  l1: number | null; l2: number | null; v: number | null; vErr: number | null; rough: boolean;
  expectedV: number; diffPercent: number | null; endM: number | null; expectedEndM: number;
  mistakes: TubeMistake[];
};
function speedAt(tempC: number): number;                                           // 331 + 0.6 t
function expectedLengths(s: TubeSetup): [number, number, number];                  // metres: first, second, third
function analyseTube(run: TubeRun, s: TubeSetup): TubeResult;
```

- [ ] **Step 1: Write failing tests.** Setup 512 Hz, 30 °C, 0.04 m. First 0.157 and 0.159, second 0.500 and 0.502, rises 15 and 9 dB.
  - "worked example, NCERT Class XI Experiment 16 formula": `v ≈ 351.2`, `expectedV === 349`, `diffPercent ≈ 0.64`, `endM ≈ 0.0135`, `vErr ≈ 1.45`, `rough === false`, no mistakes.
  - "expectedLengths" → `≈ [0.158, 0.499, 0.840]`.
  - "only the first": `v ≈ 348.2` (4 × 512 × 0.170), `rough`, `endM === null`, main mistake `one_resonance`.
  - "second 0.842" → `wrong_harmonic`, `skipped: 'second'`, value ≈ 5.33. "0.501 and 0.842" → `skipped: 'first'`, value ≈ 1.68.
  - "first read 3 cm long" → main mistake `end_correction_odd`, value ≈ −3.15 (cm).
  - "480 typed for a 512 Hz tone" → `v_off`, value ≈ −5.6.
  - "a rise of 4 dB" → `tone_not_heard`, value 4, first in order even when another rule fires. "rises all null" does not fire it.
  - "no false alarm": 500 runs from a fixed seed over the eight tones, widths 2.5 to 5 cm, 20 to 38 °C, each length off by up to 2 mm → no mistakes in any.
  - "no marks, or second not longer than first": `v === null`, no throw, no `NaN` in any field.
- [ ] **Step 2:** `npm test -w packages/physics -- resonance-tube`. Expected: FAIL.
- [ ] **Step 3:** Implement to the spec. When l₂ ≤ l₁, `v` is null and `wrong_harmonic` with `skipped: 'first'` is reported.
- [ ] **Step 4:** Same command. Expected: PASS. Then `npm run typecheck`.
- [ ] **Step 5:** Commit `resonance-tube: physics and five mistake rules with tests`.

### Task 2: English words, viva and agent hooks

**Files:** Replace `packages/content/src/experiments/resonance-tube/index.ts`; create `en.ts`, `local.ts`, `viva.en.ts`, `agent.ts`; test `packages/content/test/resonance-tube.test.ts`.

**Interfaces, produces:** `tubeT(key, lang?, values?)`, `TubeKey`, `TubeLocalKey`, `TUBE_LOCAL_KEYS`, `TUBE_RULES`, `tubeVivaFor(mistake: string, lang): VivaQuestion[]`, `tubeAgent: AgentHooks<TubeResult>`. Same split as the sonometer: `ui` English only, `local` translated.

- [ ] **Step 1: Write failing tests:** 13 questions, 3 for `none` and 2 for each rule, three different options each; every rule has `.title` and `.advice`, and `wrong_harmonic` has advice for both forms; no em dash; agent `facts` carry v, expected v, l₁, l₂ and e with units; `nextSteps` returns the main mistake's advice; at least 4 `theory` cards; every `apparatus` item has a home swap.
- [ ] **Step 2:** `npm test -w packages/content -- resonance-tube`. Expected: FAIL.
- [ ] **Step 3:** Write the copy from the approved screens, using humanizer and antislop-copywriting. Every S-3 viva topic appears at least once. Node at the water, antinode just above the mouth. Explain resonance and end correction at first use.
- [ ] **Step 4:** Expected: PASS. Commit `resonance-tube: English copy, viva and agent hooks`.

### Task 3: Level detector and peak tracker

**Files:** Create in `apps/web/src/experiments/resonance-tube/`: `level.ts`, `level.test.ts`, `peak.ts`, `peak.test.ts`, `model.ts`, `model.test.ts`.

**Interfaces, produces:**

```ts
function toneDb(x: Float32Array, hz: number, sampleRate: number): number;          // full-scale sine = 0 dB
type Search = { state: 'quiet' | 'louder' | 'past' | 'at'; now: number; best: number | null; away: number | null; riseDb: number | null };
function toneGain(gain: number, db: number): number;                              // next gain, aiming for -32 dB, 0.005 to 1
function tracker(): { add(t: number, db: number): Search; reset(): void };         // t in seconds, audio clock
function tubeLevel(hz: number, lengthM: number, s: { tempC: number; diameterM: number }): number;  // dB over the direct tone, phone 1 cm above
```

`model.ts` is the calculation in the spike's `sim.mjs`, kept to the one phone position. The demo and these tests use it.

- [ ] **Step 1: Write failing tests:**
  - `toneDb`: half-scale 512 Hz sine at 44100 and 48000 → −6.0 ± 0.1; a 700 Hz sine of the same size reads at least 60 dB lower at 512.
  - `toneGain`: gain 0.9 reading -14 dB → `≈ 0.113`; never above 1 or below 0.005; `-Infinity` gives 1.
  - `tubeLevel`: 512 Hz, 4 cm, 30 °C peaks within 1 mm of 15.8 cm and 49.9 cm, at 19 ± 1 and 13.5 ± 1 dB.
  - `tracker`, fed `tubeLevel` plus seeded noise: moving past 15.8 cm gives `louder` then `past`; coming back gives `at` within 2 mm of the peak; `riseDb` over 6.
  - "rests at the peak 20 s": still `at`, `riseDb` still over 6.
  - "a 0.1 s bang of +25 dB away from resonance": `best` is not set by it.
  - "no tube, ±1 dB of noise": never `past` or `at`.
- [ ] **Step 2:** `npm test -w apps/web -- resonance-tube`. Expected: FAIL. Implement. A bang is dropped by taking the middle of the last 9 levels before the mean. Expected: PASS.
- [ ] **Step 3:** Commit `resonance-tube: tone level and peak tracking`.

### Task 4: Setup and capture

**Files:** Create `tube.ts`, `tube.test.ts`, `source.ts`, `useTone.ts`, `Setup.tsx`, `Capture.tsx`, `Meter.tsx`, `Tube.tsx`, `Fork.tsx`, `Problem.tsx`, `Stepper.tsx`, `resonance-tube.css`; modify `App.tsx`.

**Interfaces, produces:**

```ts
type SetupText = { hz: string; tempC: string; diameterCm: string; from: 'phone' | 'fork' };
function readSetup(s: SetupText): { ok: true; setup: TubeSetup } | { ok: false; bad: Array<keyof SetupText> };
type Step = 0 | 1 | 2 | 3;                                                         // first falling, first rising, second falling, second rising
type Readings = { marks: (TubeMark | null)[]; step: Step | 'done' };               // marks has 4 places
type Action = { type: 'save'; mark: TubeMark } | { type: 'redo'; step: Step } | { type: 'finish' } | { type: 'clear' };
function readings(r: Readings, a: Action): Readings;
function runOf(r: Readings): TubeRun;
type Source = Mic & { tone(hz: number): void; quiet(): void };
function useTone(demo: boolean, hz: number, from: 'phone' | 'fork'): { phase: Phase; search: Search | null; trace: number[]; start(): void; stop(): void; again(): void };
```

Ranges: frequency 200 to 1000 Hz, temperature 0 to 50 °C, width 1 to 10 cm, length 1 to 200 cm.

- [ ] **Step 1: Write failing tests:** the screens' values read as 512, 30, 0.04; "341,3" reads as 341.3; 5 Hz and an empty width are refused and named; four saves walk the steps and end at `done`; `redo` returns to one step and keeps the others; `finish` after step 0 or 1 gives a run with no second; a changed frequency clears the marks, a changed temperature does not.
- [ ] **Step 2:** Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3:** Build the screens to match `screens-app-*.webp` and the fork, offline and problem screens, light and dark. The fork screen uses `pitch` from `sensors/pitch.ts`. A second length shorter than the first asks "Is this the second loud point?" before saving.
- [ ] **Step 4:** Drive it in headless Chrome with a made-up sound file: tone on, mark, save four lengths, hide the page while the tone plays, refuse the microphone. No console errors. Commit `resonance-tube: setup and capture screens`.

### Task 5: Demo

**Files:** Replace `demo.ts`; create `demo.test.ts`, `DemoPanel.tsx`.

**Interfaces, produces:**

```ts
type DemoFaults = { past: boolean; misread: boolean; quiet: boolean; hot: boolean };
const DEMO_SETUP: SetupText;                                                       // 512 Hz, 30 C, 4.0 cm
function demoGain(lengthM: number, f: DemoFaults): number;                         // loudness of the tone into the detector
function demoRun(f: DemoFaults): TubeRun;                                          // "Fill in all 4"
```

- [ ] **Step 1: Write failing tests** through `toneDb`, `tracker` and `analyseTube`: a slow slide marks both points within 3 mm; no faults → v within 1% of 349 and no mistakes; `past` → `wrong_harmonic`; `misread` → `end_correction_odd`; `quiet` → `tone_not_heard`; `hot` → no mistake and v higher by about 6 m/s.
- [ ] **Step 2:** Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3:** Build the panel to match `screens-demo-states-*.webp`. The demo's source feeds an oscillator with the modelled loudness and noise into the same analyser; the student hears it softly. Commit `resonance-tube: demo tube through the same detector`.

### Task 6: Result, reel, viva, record and saved runs

**Files:** Create `Result.tsx`, `Record.tsx`, `working.ts`, `working.test.ts`, `runs.ts`, `runs.test.ts`; modify `App.tsx`.

**Interfaces, produces:** `working(r, s, lang): WorkingLine[]`; `reel(r, s, lang): { steps; narration; poses; meaning }` with poses `[1, 3, 4, 5, 7]`, 5 steps; `PlayWorking` adds the meaning scene with pose 8; `headline(r): string` as "v = 351 m/s"; `toInputs`, `fromInputs`; `otherTones(runs: ExpRun[], thisId: string, demo: boolean): ExpRun<TubeResult>[]` (at most 3, newest first, different tones, no rough runs, demo and real never mixed).

- [ ] **Step 1: Write failing tests:** `working` has the 6 lines on the screens, and the one-point form when `rough`; `reel` has equal numbers of steps, narration lines and poses in all five languages; saved inputs come back the same, damaged ones do not throw; `otherTones` follows its rule.
- [ ] **Step 2:** Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3:** Build Result to match `screens-result-*.webp`: hero, mistake card, the two tubes with their waves, working, lengths, "Your tones". "Find it again" reopens only the second steps. With `v === null` the hero shows "–". The diagram follows the record and prints with it.
- [ ] **Step 4:** Save with `saveExpRun`; reopening from Runs shows the same result and note; the same result is not saved twice. Commit `resonance-tube: result, reel, viva and record`.

### Task 7: Hindi, Telugu, Tamil, Kannada

**Files:** Create `hi.ts`, `te.ts`, `ta.ts`, `kn.ts` in the content folder, each starting `// NEEDS NATIVE REVIEW`.

- [ ] **Step 1: Extend the content test:** every `TubeLocalKey` present in all five languages; each `{name}` in English appears in each translation; 13 viva questions per language, three different options each; no em dash.
- [ ] **Step 2:** Expected: FAIL. Write them. Expected: PASS.
- [ ] **Step 3:** Commit `resonance-tube: four languages, not yet checked by native speakers`.

### Task 8: Verify and ship gate

- [ ] **Step 1:** One full demo run in headless Chrome, light and dark: Lab, Setup, Capture, Result, Reel, Viva, Record. No console errors. Save pictures to `docs/media/resonance-tube-*.png`.
- [ ] **Step 2:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build -w apps/web`. Own chunk; main bundle grows by under 30 KB gzipped; opens offline from the built app.
- [ ] **Step 3:** The real app on the phone with the real tube: both loud points, four lengths, a result. Write the numbers in `research.md`.
- [ ] **Step 4:** One fresh review of the whole branch; fix important findings.
- [ ] **Step 5:** README section, `docs/plan.md` tick, `ready: true`, `labSections.test.ts`. If Step 3 was not done with a real tube, the README says "Demo tested; not yet tried with real apparatus".
- [ ] **Step 6:** Ask before pushing and opening the pull request.
