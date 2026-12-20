# Sonometer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (or superpowers:subagent-driven-development) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A student plucks a wire at five or more lengths, the phone measures each note, and AirLab shows that n × l is constant and names any mistake.

**Architecture:** Pure physics in `packages/physics`, pure sound analysis in `apps/web/src/sensors/pitch.ts`, a pure pluck catcher in the experiment folder. The microphone and the demo are two sources with the same shape feeding that one path. Screens use the platform's shared blocks.

**Tech Stack:** TypeScript strict, React 19, Web Audio, Vitest. No new dependency.

**Spec:** `docs/design/sonometer/spec.md`. Screens: the pictures in `docs/design/sonometer/`.

## Global Constraints

- Branch `exp/sonometer`; commits start `sonometer:`; no co-author line. Pull `main` before Task 2 and before any merge. Ask before merging or pushing.
- Work only in the four sonometer folders plus `apps/web/src/sensors/pitch.ts`. Task 8 alone touches shared blocks, and only after Sarvan agrees.
- `ready: false` until Task 10 passes. No `experiment === ...` in shared screens.
- SI units in physics (metres, kg, kg/m). Time from `AudioContext.currentTime`, never `Date.now()`.
- Sound is analysed in memory, never stored or sent.
- All copy in `packages/content`: plain Class 11 words, short sentences, no em dashes, numbers with units.
- Every limit is a named constant marked `// tune`.
- Touch targets 48 px. `npm run typecheck`, `npm run lint`, `npm test`, `npm run build -w apps/web` pass before each merge.

## Review Focus

- A loud knock or voice instead of a pluck: not counted, readings safe (test in Task 3).
- Plucking again while the last note still rings: counted as a new pluck, not merged (Task 3).
- The same length measured twice: both rows kept, counted as one length (Task 2).
- Two of six readings an octave high: both marked, the median still right (Task 2).
- Leaving the screen or locking the phone while listening: microphone closed, readings kept (Task 5).

---

### Task 1: Microphone test on the phone

Needs the vivo plugged in, a second phone with a tone app, and a guitar or steel string. Throwaway page, already passing on the laptop. If it fails, stop and tell the human.

**Files:** Modify `docs/design/sonometer/research.md` (results table only).

- [ ] **Step 1:** Serve the test page through `adb reverse` so the microphone works on `localhost`; the user taps Allow.
- [ ] **Step 2:** Play 220 Hz, then 440 Hz from the second phone. Expected: within 0.5 Hz, steady for 1 s.
- [ ] **Step 3:** Pluck a real string 5 times at two lengths. Record the note, the spread, clear blocks per pluck, the level above the room, and ms per block (pass: under 25 ms).
- [ ] **Step 4:** Set the spec's starting limits from these numbers, write them in `research.md`, remove the `adb` forwarding. Commit `sonometer: phone microphone test results`.

### Task 2: Scaffold and physics

**Files:** Run `npm run new-experiment sonometer`. Replace `packages/physics/src/experiments/sonometer/index.ts`; test `packages/physics/test/experiments/sonometer/sonometer.test.ts`.

**Interfaces, produces:**

```ts
type SonometerMistakeId = 'pitch_unclear' | 'too_few_lengths' | 'octave_jump' | 'outlier_length' | 'narrow_range' | 'tension_drift';
type SonometerMistake = ExpMistake<SonometerMistakeId> & { reading?: number };   // 0-based, for the three rules about one reading
type SonometerReading = { lengthM: number; plucksHz: number[]; tries: number };   // clear plucks only
type SonometerRow = { lengthM: number; nHz: number; spread: number; invL: number; nl: number; mark?: SonometerMistakeId };
type SonometerResult = {
  rows: SonometerRow[]; used: number; lengths: number;
  nl: number | null; nlSd: number | null;            // Hz m
  slope: number | null; interceptHz: number | null;  // slope: origin fit; interceptHz: the free fit
  missesOrigin: boolean;
  theoryNl: number | null; diffPercent: number | null; tensionN: number | null;
  mistakes: SonometerMistake[];
};
function analyseSonometer(readings: SonometerReading[], wire?: { massKg: number; massPerM: number }): SonometerResult;
```

Uses `LOCAL_G` from `packages/physics/src/twin.ts`.

- [ ] **Step 1: Write failing tests.** `K = 110.6`; `at(cm, k = K)` gives a reading of three equal plucks at `k / (cm / 100)`; `MIX = [50, 30, 60, 40, 25, 45]`.
  - "fits NCERT Exp 15, n l constant": `MIX.map(at)` → `nl ≈ 110.6`, `nlSd ≈ 0`, `slope ≈ 110.6`, `missesOrigin === false`, `mistakes` is `[]`.
  - "theory": `{ massKg: 2, massPerM: 0.0004 }` → `theoryNl ≈ 110.57`, `tensionN ≈ 19.56`.
  - "spread": plucks 100, 101, 102 → `nHz === 101`, `spread ≈ 0.0198`, no `pitch_unclear`; plucks 100, 101, 103 fires it.
  - "one clear pluck fires pitch_unclear and is left out": `used === 5`.
  - "five rows at four lengths fires too_few_lengths with value 4".
  - "octave_jump for 2, 3 and 0.5 times": each marks that row, `nl` stays 110.6, plucks unchanged in `rows`.
  - "two of six an octave high: both marked".
  - "8 cm too long on one reading fires outlier_length, not octave_jump".
  - "30 to 45 cm fires narrow_range with value 1.5; 25 to 45 does not".
  - "1% slip a reading fires tension_drift; every length 2 cm long does not, and sets missesOrigin".
  - "rule order": one unclear, one octave, four lengths → ids `pitch_unclear, too_few_lengths, octave_jump`.
  - "no readings": `nl === null`, only `too_few_lengths`, no throw.
- [ ] **Step 2:** `npm test -w packages/physics -- sonometer`. Expected: FAIL.
- [ ] **Step 3:** Implement to the spec's table. The median for rules 3 and 4 uses rows not marked by rule 1.
- [ ] **Step 4:** Same command. Expected: PASS. Then `npm run typecheck`.
- [ ] **Step 5:** Commit `sonometer: physics and six mistake rules with tests`.

### Task 3: Pitch detector and pluck catcher

**Files:** Create `apps/web/src/sensors/pitch.ts`, `pitch.test.ts`; `apps/web/src/experiments/sonometer/pluck.ts`, `synth.ts`, `pluck.test.ts`.

**Interfaces, produces:**

```ts
// sensors/pitch.ts, shared with the resonance tube
type Pitch = { hz: number; clarity: number };        // hz 0 and clarity 0 when nothing is found
function pitch(x: Float32Array, sampleRate: number, opts?: { minHz?: number; maxHz?: number }): Pitch;
// sonometer/synth.ts
function pluckSound(hz: number, sampleRate: number, seconds?: number, rnd?: () => number): Float32Array<ArrayBuffer>;  // Karplus-Strong
// sonometer/pluck.ts
type PluckEvent = { kind: 'start' } | { kind: 'clear'; hz: number } | { kind: 'unclear' };
function createPluckCatcher(roomDb: number): { push(tS: number, db: number, p: Pitch): PluckEvent | null };
```

- [ ] **Step 1: Write failing tests.** Random numbers come from a fixed seed.
  - `pitch`: sines at 100, 220, 440 and 600 Hz at 44100 and 48000 Hz within 0.05 Hz, clarity over 0.95; `pluckSound` at the same notes within 0.5 Hz, also with noise 20 dB below; silence gives `{ hz: 0, clarity: 0 }`; white noise has clarity under 0.85; a 220 Hz note with a stronger 440 Hz overtone still reads 220.
  - Catcher, fed 4096-sample blocks every 1/30 s from a made-up recording: one pluck gives `start` then `clear` within 0.5 Hz; a second pluck 0.7 s later, while the first rings, gives a second `start`; a 30 ms noise burst gives `start` then `unclear`; room noise alone gives nothing; noise 3 dB below the note gives `unclear` or a value within 2%, never an octave.
- [ ] **Step 2:** `npm test -w apps/web -- pitch pluck`. Expected: FAIL.
- [ ] **Step 3:** Implement. Port the tested YIN and Karplus-Strong from the test page, keeping the fix that searches for the deepest dip up to 1.25 times the first lag.
- [ ] **Step 4:** Expected: PASS, with one `pitch` call under 10 ms on the laptop.
- [ ] **Step 5:** Commit `sonometer: pitch detection with tests`.

### Task 4: Words in English

**Files:** Replace `packages/content/src/experiments/sonometer/index.ts`; create `en.ts`, `viva.en.ts`, `agent.ts` there; test `packages/content/test/sonometer.test.ts`.

**Interfaces, produces:** `sonometerT(key, lang?)`, `SonometerKey`, `sonometerVivaFor(mistake: string, lang): VivaQuestion[]`, `sonometerAgent`, and

```ts
type SpokenKey = 'reel1' | 'reel2' | 'reel3' | 'reel4' | 'reel5' | 'meaning' | `coach.${'ready' | 'again' | 'next' | 'noisy'}`;
function sonometerSay(key: SpokenKey, lang: Lang, values?: Record<string, string>): string;   // fills {name}
```

Copy: take every line from the approved screens as it stands. Use the humanizer and antislop-copywriting skills.

- [ ] **Step 1: Write failing tests:** 15 questions in `en`, 3 for `none` and 2 for each of the 6 rules; every question has three different options; each rule has `.title` and `.advice`; no em dash in any string; agent `facts` carries n × l, its spread and the number of lengths, with units; `nextSteps` returns the main mistake's advice; `theory` has at least 4 cards.
- [ ] **Step 2:** `npm test -w packages/content -- sonometer`. Expected: FAIL.
- [ ] **Step 3:** Write the copy, the viva and the agent hooks. Every S-1 viva topic appears at least once.
- [ ] **Step 4:** Expected: PASS. Commit `sonometer: English copy, viva and agent hooks`.

### Task 5: Setup, Capture and the problem screens

**Files:** Create in `apps/web/src/experiments/sonometer/`: `source.ts`, `useListen.ts`, `Setup.tsx`, `Capture.tsx`, `Rig.tsx`, `Spectrum.tsx`, `Problem.tsx`, `session.ts`, `session.test.ts`, `sonometer.css`. Modify `App.tsx`.

**Interfaces, produces:**

```ts
// source.ts: Mic is the platform's type; the demo returns the same shape
type Source = Pick<Mic, 'context' | 'analyser' | 'sampleRate' | 'read' | 'close'> & { pluck?: (hz: number) => void };
function openSource(demo: boolean): Promise<Source>;
// session.ts: pure reducer
type Session = { lengthCm: string; plucks: number[]; tries: number; readings: SonometerReading[]; redo: number | null };
type Action = { type: 'length'; cm: string } | { type: 'pluck'; hz: number | null } | { type: 'redo'; index: number } | { type: 'remove'; index: number };
function session(s: Session, a: Action): Session;
function nextLengthCm(readings: SonometerReading[]): number;   // 50, 30, 60, 40, 25, 45: the first not yet taken
```

- [ ] **Step 1: Write failing tests** for `session`: three clear plucks close a reading and suggest the next length; five tries with one clear pluck close it with `plucksHz.length === 1`; five tries with none save nothing and keep the earlier readings; redo replaces that row in place; lengths 9.9 and 101 do not close a reading, "25,5" reads as 25.5.
- [ ] **Step 2:** `npm test -w apps/web -- session`. Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3:** `useListen` joins source, catcher and session: reads about 30 times a second, keeps the screen on with `keepScreenOn()`, and closes the source when the reading closes, after 20 s without a pluck, on `visibilitychange`, and on unmount. Coach lines speak only after the source is closed.
- [ ] **Step 4:** Build the screens to match `screens-app-*.webp` and the four problem screens, light and dark, using impeccable and the antislop skills. `NotAllowedError` shows the permission screen; `NotFoundError` shows the no-microphone screen.
- [ ] **Step 5:** Check in the browser with Chrome's fake microphone, then denied, then hidden mid-listen: readings kept, microphone light off, no console errors. Commit `sonometer: setup and listening screens`.

### Task 6: Demo

**Files:** Create `apps/web/src/experiments/sonometer/demo.ts`, `demo.test.ts`; modify `source.ts`, `Capture.tsx`.

**Interfaces, produces:**

```ts
type DemoFaults = { touched: boolean; misread: boolean; slipping: boolean; noisy: boolean };
const DEMO_K = 110.6;
function demoPluck(trueCm: number, reading: number, f: DemoFaults): { hz: number; typedCm: number; noise: number };
function demoReadings(f: DemoFaults, sampleRate: number): SonometerReading[];   // through pitch() and the catcher
```

`touched` and `misread` affect reading 2 only.

- [ ] **Step 1: Write failing tests** through the real detector and `analyseSonometer`: no faults → n × l within 0.5% of 110.6 and no mistakes; `touched` → `octave_jump`; `misread` → `outlier_length`; `slipping` → `tension_drift`; `noisy` → `pitch_unclear`.
- [ ] **Step 2:** `npm test -w apps/web -- demo`. Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3:** Add the draggable bridge (pointer, and arrow keys 1 cm a press), the switches and "Fill in 6 readings". Delete the scaffold's typed demo. Listen once on speakers: the note falls in pitch as the bridge moves out.
- [ ] **Step 4:** Commit `sonometer: demo through the same detector`.

### Task 7: Result, graph, viva, record and saved runs

**Files:** Create `Graph.tsx`, `Result.tsx`, `Record.tsx`, `working.ts`, `working.test.ts` in the experiment's web folder; modify `App.tsx`.

**Interfaces, produces:** `working(r: SonometerResult, lang): { label: string; line: string }[]`; `reel(r, lang): { steps; narration; poses; meaning }` with poses `[1, 3, 2, 5, 7]` and the last scene seated (pose 8).

- [ ] **Step 1: Write failing tests:** with theory, `working` has the 6 lines on the screens; without it, 3 (formula, n × l for each reading, mean); `reel` has equal numbers of steps, narration lines and poses in all five languages; every number in a line matches the result to the shown digits.
- [ ] **Step 2:** `npm test -w apps/web -- working`. Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3:** Build Result to match `screens-result-*.webp`: hero, mistake card, graph with marked points, table, working, reel. "Redo reading N" returns to Capture on that row. Viva and Record use the shared blocks. With `nl === null` the hero shows "–" and the card says what to do.
- [ ] **Step 4:** Save with `saveExpRun` (`headline` as "n × l = 109.6 Hz m"); reopen from Runs shows the same result and note. A failed save still shows the run.
- [ ] **Step 5:** Commit `sonometer: result, graph, viva and record`.

### Task 8: Graph in the shared record and reel (only if Sarvan agrees)

**Files:** Modify `components/exp/RecordPage.tsx` (`RecordContent.graph?: ReactNode`), `components/PlayWorking.tsx` (`Step.figure?: ReactNode`), `packages/content/src/lab.ts` (`recordHeading('graph')` in five languages) and its test.

- [ ] **Step 1:** Add the heading to the content test. Expected: FAIL, then PASS once added.
- [ ] **Step 2:** Add the two optional props, pass the sonometer graph, and confirm the spring and pendulum records and reels look the same before and after.
- [ ] **Step 3:** Commit `sonometer: optional graph in the record and reel (RecordPage, PlayWorking: Sarvan)`. If there is no answer, use the spec's fallbacks and skip this task.

### Task 9: Hindi, Telugu, Tamil, Kannada

**Files:** Create `hi.ts`, `te.ts`, `ta.ts`, `kn.ts`, `viva.hi.ts`, `viva.te.ts`, `viva.ta.ts`, `viva.kn.ts` in the content folder, each starting `// NEEDS NATIVE REVIEW`.

- [ ] **Step 1: Extend the content test:** 15 viva questions per language with the same counts per rule and the same correct meaning order as `en`; every `SpokenKey`, every `.title` and `.advice`, and every record string present in all five; each `{name}` in `en` appears in each translation; no em dash.
- [ ] **Step 2:** Expected: FAIL. Write them. Expected: PASS.
- [ ] **Step 3:** Commit `sonometer: viva, voice and record in four more languages, not yet reviewed`.

### Task 10: Ship gate

**Files:** `README.md` (sonometer section), `docs/media/sonometer-*.png`, `docs/plan.md` (tick), `def.ts` (`ready`).

- [ ] **Step 1:** typecheck, lint, all tests and build pass. Main bundle grows by less than 30 KB gzipped against `main`; the sonometer is its own chunk.
- [ ] **Step 2:** Drive the demo in headless Chrome, light and dark: Lab, Setup, Capture, Result, Reel, Viva, Record, and each fault switch. No console errors, no sideways scroll at 360 px, contrast passes. Save the pictures.
- [ ] **Step 3:** Reload with the network off after one visit: the sonometer opens and runs.
- [ ] **Step 4:** On the phone: one full microphone run, and the demo. If no real wire was used, the README says "Demo tested; not yet tried with real apparatus".
- [ ] **Step 5:** Review the whole branch once with fresh eyes and fix what matters.
- [ ] **Step 6:** Pull `main`, rerun Step 1, and ask the user before merging. Set `ready: true` only if every step passed; otherwise merge it hidden.
