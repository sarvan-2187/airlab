# Ohm's Law Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (or superpowers:subagent-driven-development) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A student types voltmeter and ammeter readings, sees the V–I graph draw itself, and gets the wire's resistance, resistivity and any mistake.

**Architecture:** Pure physics in `packages/physics`, a pure reducer for the typed table, and a pure simulated circuit for the demo. Typing and demo feed the same table and the same analysis. Screens use the platform's shared blocks, following `experiments/sonometer`.

**Tech Stack:** TypeScript strict, React 19, Vitest. No new dependency.

**Spec:** `docs/design/ohms-law/spec.md`. Screens: the pictures in `docs/design/ohms-law/`.

## Global Constraints

- Branch `exp/ohms-law`; commits start `ohms-law:`; no co-author line. Ask before merging or pushing.
- Work only in the four `ohms-law` folders, plus `README.md`, `docs/plan.md`, `docs/FINALE.md`, `docs/media/` and two lines of `labSections.test.ts` at the ship gate. No shared block changes. No `experiment === ...` in shared screens.
- `ready: false` until Task 8 passes.
- SI units in physics (volts, amperes, metres). Millimetres, centimetres and milliamperes only in what is typed or shown.
- All copy in `packages/content`: plain Class 12 words, short sentences, no em dashes, numbers with units. Never say the phone watches or reads the meters.
- Every limit is a named constant marked `// tune`.
- Touch targets 48 px. `npm run typecheck`, `npm run lint`, `npm test`, `npm run build -w apps/web` pass before the pull request.

## Review Focus

- Numbers with a comma ("0,34") or typed in mA: read correctly, or asked about, never 1000 times wrong (Tasks 2 and 3).
- The same V and I typed twice, or every current the same: no crash, no infinite slope (Task 1).
- Page reloaded or phone locked halfway: typed readings are still there (Task 3).
- A wrong reading and a zero error together: both named, the slope still right (Task 1).
- Wire details changed after readings were taken: the result uses the new ones, and is not saved twice (Task 6).

---

### Task 1: Scaffold and physics

**Files:** Run `npm run new-experiment ohms-law`. Replace `packages/physics/src/experiments/ohms-law/index.ts`; test `packages/physics/test/experiments/ohms-law/ohms-law.test.ts`.

**Interfaces, produces:**

```ts
type OhmsMistakeId = 'too_few' | 'narrow_range' | 'outlier' | 'not_through_origin' | 'heating' | 'rho_suspect';
type OhmsMistake = ExpMistake<OhmsMistakeId> & { reading?: number };          // 0-based, for outlier
type Material = 'nichrome' | 'constantan' | 'manganin' | 'copper' | 'unknown';
const BOOK_RHO: Record<Exclude<Material, 'unknown'>, number>;                 // ohm m, 20 C
type OhmsReading = { v: number; i: number };                                  // volts, amperes
type LeastCounts = { v: number; i: number };                                  // volts, amperes
type OhmsWire = { lengthM: number; diameterM: number; material: Material };
type OhmsRow = OhmsReading & { ratio: number; odd: boolean };
type OhmsResult = {
  rows: OhmsRow[]; used: number;
  ohms: number | null; ohmsErr: number | null; offsetV: number | null;
  ohmsPerM: number | null; areaM2: number; rho: number | null; rhoErr: number | null;
  bookRho: number | null; diffPercent: number | null;
  mistakes: OhmsMistake[];
};
function analyseOhms(readings: OhmsReading[], wire: OhmsWire, lc: LeastCounts): OhmsResult;
function oddReadings(readings: OhmsReading[], lc: LeastCounts): number[];      // also used live
function expectedOhms(wire: OhmsWire): number | null;                          // null for 'unknown'
```

- [ ] **Step 1: Write failing tests.** `I = [0.10, 0.18, 0.26, 0.34, 0.42, 0.50]`, `V = [0.30, 0.55, 0.85, 1.05, 1.30, 1.55]`, constantan, 0.8 m, 0.4 mm, least counts 0.1 V and 0.02 A.
  - "worked example": `ohms ≈ 3.107`, `offsetV ≈ 0.001`, `ohmsErr ≈ 0.068`, `ohmsPerM ≈ 3.884`, `rho ≈ 4.88e-7`, `diffPercent ≈ -0.4`, no mistakes.
  - "3 readings fires too_few with value 3"; "0.30 to 0.50 A fires narrow_range with value 1.67; 0.25 to 0.50 does not".
  - "0.5 V too high on reading 3 fires outlier with `reading === 2`; `ohms` within 3% of 3.107; the row keeps its typed value".
  - "+0.3 V and −0.3 V on every reading fire not_through_origin and leave `ohms` unchanged; +0.1 V does not fire".
  - "copper 8 m × 0.2 mm, R rising 23% at the top fires heating and not not_through_origin".
  - "diameter 0.5 for 0.4 fires rho_suspect with value ≈ 56; 'unknown' never does, and `diffPercent === null`".
  - "a wrong reading and +0.3 V together: ids `outlier, not_through_origin`, `ohms` within 3%".
  - "no false alarm": 500 runs from a fixed seed, each reading rounded to half a division, for constantan and nichrome → no mistakes in any.
  - "no readings, one reading, or all currents equal": `ohms === null`, no throw, no `NaN` in any field.
  - "expectedOhms": copper 0.8 m × 0.4 mm → `≈ 0.107`.
- [ ] **Step 2:** `npm test -w packages/physics -- ohms-law`. Expected: FAIL.
- [ ] **Step 3:** Implement to the spec. The line used to find odd readings takes the median slope of all pairs and the median offset. Bending line: least squares of V = a I + b I³; heating needs a smaller sum of squares than V = R I + c. The least-count allowance for each half is `hypot(lv / 4 / mean V, li / 4 / mean I) / √n`; the limit is 5% plus twice the two halves combined.
- [ ] **Step 4:** Same command. Expected: PASS. Then `npm run typecheck`.
- [ ] **Step 5:** Commit `ohms-law: physics and six mistake rules with tests`.

### Task 2: English words, viva and agent hooks

**Files:** Replace `packages/content/src/experiments/ohms-law/index.ts`; create `en.ts`, `viva.en.ts`, `agent.ts`; test `packages/content/test/ohms-law.test.ts`.

**Interfaces, produces:** `ohmsT(key, lang?, values?)` filling `{name}`, `OhmsKey`, `OhmsLocalKey`, `OHMS_LOCAL_KEYS`, `OHMS_RULES`, `ohmsVivaFor(mistake: string, lang): VivaQuestion[]`, `ohmsAgent: AgentHooks<OhmsAgentResult>`. Same file split as the sonometer: `ui` is English only, `local` is translated.

- [ ] **Step 1: Write failing tests:** 15 questions, 3 for `none` and 2 for each of the 6 rules, three different options each; every rule has `.title` and `.advice`; no em dash; no string contains "watch", except the one that says AirLab does not watch the meters; agent `facts` carry ρ, R and R per metre with units; `nextSteps` returns the main mistake's advice; at least 4 `theory` cards; `apparatus` items have no home swap.
- [ ] **Step 2:** `npm test -w packages/content -- ohms-law`. Expected: FAIL.
- [ ] **Step 3:** Write the copy from the approved screens as it stands, using humanizer and antislop-copywriting. Every S-2 viva topic appears at least once. Explain rheostat, resistivity, least count and slope at first use.
- [ ] **Step 4:** Expected: PASS. Commit `ohms-law: English copy, viva and agent hooks`.

### Task 3: The readings table, then the typing test on the phone (Phase 4)

**Files:** Create in `apps/web/src/experiments/ohms-law/`: `table.ts`, `table.test.ts`, `Readings.tsx`, `Graph.tsx`, `ohms-law.css`.

**Interfaces, produces:**

```ts
type Unit = 'A' | 'mA';
type Row = { v: string; i: string };
type Table = { rows: Row[]; unit: Unit; removed: { at: number; row: Row } | null };
type Action = { type: 'edit'; at: number; col: 'v' | 'i'; text: string } | { type: 'add'; row?: Row }
  | { type: 'remove'; at: number } | { type: 'undo' } | { type: 'unit'; unit: Unit } | { type: 'clear' };
function table(t: Table, a: Action): Table;
function readingsOf(t: Table): { readings: OhmsReading[]; from: number[] };   // amperes; from[k] is the row of readings[k]
function looksLikeMilliamps(t: Table): boolean;
function saveDraft(t: Table): void; function loadDraft(): Table | null;        // sessionStorage, never throws
```

`Readings` props: `table`, `onAction`, `odd: number[]` (row numbers), `onNext(): void`.

- [ ] **Step 1: Write failing tests:** "0,34" reads as 0.34; 340 in mA gives 0.34 A; a half-filled row is left out and `from` still points at the right rows; remove then undo restores the same place; an edit after a removal clears `removed`; `unit` keeps the typed text; 100 in A gives `looksLikeMilliamps`, 0.34 does not; a damaged draft loads as `null`.
- [ ] **Step 2:** `npm test -w apps/web -- ohms-law`. Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3:** Build `Readings` and `Graph` to match `screens-app-*.webp`. Inputs use `inputMode="decimal"` and `enterKeyHint="next"`. The active row scrolls above the keyboard (`visualViewport`).
- [ ] **Step 4: Phone test with the user,** over USB. Read out six pairs from a card. Pass: under 40 s one-handed, the active row never hidden, Next works on that keyboard. Write the time in `research.md`. If it fails, stop, say what failed, and fix before Task 4.
- [ ] **Step 5:** Commit `ohms-law: readings table and phone typing test`.

### Task 4: Setup and the readings screen

**Files:** Create `setup.ts`, `setup.test.ts`, `Setup.tsx`, `Capture.tsx`, `Circuit.tsx`, `Problem.tsx`. Modify `App.tsx`.

**Interfaces, produces:**

```ts
type SetupText = { lengthCm: string; diameterMm: string; material: Material; unit: Unit; lcI: string; lcV: string };
type Run = { wire: OhmsWire; lc: LeastCounts };
function withUnit(s: SetupText, unit: Unit): SetupText;                       // converts lcI; Capture sends the table the same unit
function readSetup(s: SetupText): { ok: true; run: Run } | { ok: false; bad: Array<keyof SetupText> };
```

Ranges: length 1 to 2000 cm, diameter 0.05 to 5 mm, least counts above 0 and up to 1 V, 1 A or 1000 mA.

- [ ] **Step 1: Write failing tests** for `readSetup`: the screens' values give 0.8 m, 0.0004 m, 0.02 A, 0.1 V; mA least count 10 gives 0.01 A; `withUnit` turns 0.02 A into 20 mA and back; empty or zero diameter is refused and named.
- [ ] **Step 2:** Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3:** Build the screens, light and dark, with impeccable and the antislop skills. `expectedOhms` under 0.5 Ω shows the copper screen (Change the wire, Continue anyway). "See the result" opens from 3 complete rows. Coach lines as in the spec.
- [ ] **Step 4:** Drive it in headless Chrome: type six rows, remove, undo, reload, mA question, offline. No console errors. Commit `ohms-law: setup and readings screens`.

### Task 5: Demo

**Files:** Replace `demo.ts`; create `demo.test.ts`, `Meters.tsx`, `DemoPanel.tsx`.

**Interfaces, produces:**

```ts
type DemoFaults = { zero: boolean; misread: boolean; diameter: boolean; heating: boolean; few: boolean };
const DEMO_SETUP: SetupText;
function demoSetup(f: DemoFaults): SetupText;                                  // 0.50 mm typed, or the copper wire
function demoMeters(slider: number, f: DemoFaults): { v: number; i: number };  // slider 0 to 1, steady needles
function demoReading(slider: number, index: number, f: DemoFaults): Row;       // scatter from a fixed seed
function demoRun(f: DemoFaults): Row[];                                        // "Fill in 6 readings", 3 when few
```

- [ ] **Step 1: Write failing tests** through `readingsOf` and `analyseOhms`: no faults → ρ within 4% of 4.9 × 10⁻⁷ and no mistakes; each fault alone → its rule is `mistakes[0]`; needles never pass the end of their scales; slider kept between 0.6 and 0.9 → `narrow_range`.
- [ ] **Step 2:** Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3:** Build the panel to match `screens-demo-states-*.webp`. Changing a switch starts the table again and says so. Commit `ohms-law: demo circuit through the same table`.

### Task 6: Result, graph, viva, record and saved runs

**Files:** Create `Result.tsx`, `Record.tsx`, `working.ts`, `working.test.ts`, `runs.ts`, `runs.test.ts`; modify `App.tsx`, `Graph.tsx`.

**Interfaces, produces:** `working(r, wire, lang): WorkingLine[]`; `reel(r, wire, lang): { steps; narration; poses; meaning }` with poses `[1, 5, 3, 4, 5, 7]`; `sci(x: number, err?: number): { value: string; error?: string; power: string }`; `toInputs`, `fromInputs`; `otherWires(runs: ExpRun[], thisId: string, demo: boolean): ExpRun<OhmsResult>[]` (at most 3, newest first, demo and real never mixed).

- [ ] **Step 1: Write failing tests:** `sci(4.88e-7, 1.6e-7 / 10)` → `4.9`, `0.2`, `10⁻⁷`; copper uses 10⁻⁸; `working` has the 5 lines on the screens, 4 without a material; `reel` has equal numbers of steps, narration lines and poses in all five languages; saved inputs come back the same, damaged ones do not throw; `otherWires` follows its rule.
- [ ] **Step 2:** Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3:** Build Result to match `screens-result-*.webp`: hero, mistake card, graph with marked points and the missed zero, working, table, "Your wires". "Measure another wire" keeps the meters and clears the wire and readings. With `ohms === null` the hero shows "–". Viva and Record use the shared blocks; the circuit and graph follow the record and print with it.
- [ ] **Step 4:** Save with `saveExpRun` (`headline` as "ρ = 4.9 × 10⁻⁷ Ω m"); reopening from Runs shows the same result and note; the same result is not saved twice. Commit `ohms-law: result, graph, viva and record`.

### Task 7: Hindi, Telugu, Tamil, Kannada

**Files:** Create `hi.ts`, `te.ts`, `ta.ts`, `kn.ts` in the content folder, each starting `// NEEDS NATIVE REVIEW`.

- [ ] **Step 1: Extend the content test:** every `OhmsLocalKey` present in all five languages; each `{name}` in English appears in each translation; 15 viva questions per language, three different options each; no em dash.
- [ ] **Step 2:** Expected: FAIL. Write them. Expected: PASS.
- [ ] **Step 3:** Commit `ohms-law: viva, voice and record in four more languages, not yet reviewed`.

### Task 8: Ship gate

**Files:** `README.md`, `docs/media/ohms-law-light.png`, `docs/media/ohms-law-dark.png`, `docs/plan.md`, `docs/FINALE.md` (camera reads the meters), `def.ts`, `apps/web/src/experiments/labSections.test.ts`.

- [ ] **Step 1:** Merge the latest `main`. typecheck, lint, all tests and build pass. Main bundle grows by less than 30 KB gzipped; `ohms-law` is its own chunk.
- [ ] **Step 2:** Drive the built app in headless Chrome, light and dark: every screen, each demo switch, each language, then offline after one visit. No console errors. Check 320 px width and 200% text.
- [ ] **Step 3:** One fresh review of the whole branch against the spec and this file's Review Focus. Fix what matters, test first.
- [ ] **Step 4:** README section with what was and was not tried. Without real meters it says "Demo tested; not yet tried with real apparatus". Set `ready: true`, update the two expected lists. Commit, then ask before pushing and opening the pull request.
