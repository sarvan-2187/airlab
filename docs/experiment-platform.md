# The experiment platform

How to add an experiment to AirLab. Read this before Phase 5 of `docs/prompts/experiment-standard.md`. The process (research, design, plan, ship gate) is in that file; this one is the code you build against.

Landed Dec 19 (Prompt 0). Design: `docs/design/platform/spec.md`. Audit of what was pendulum-only: `docs/design/platform/audit.md`.

## In one minute

```bash
git checkout main && git pull && npm install
git checkout -b exp/<id>
npm run new-experiment <id>        # e.g. sonometer, viscosity
npm run dev -w apps/web -- --host  # open https://<lan-ip>:5173/?dev=1
```

The script creates your folders, already wired up. Your experiment shows as **Coming soon** on the Lab home for everyone, and opens for you with `?dev=1`. It builds and passes tests from the first minute, so you can merge to `main` at any point without breaking anything. It goes live only when you set `ready: true`, after the ship gate (experiment standard, section 8).

The ids are fixed in `apps/web/src/experiments/catalog.ts`: `pendulum`, `spring`, `sonometer`, `resonance-tube`, `viscosity`, `vernier`, `screw-gauge`, `ohms-law`, `tangent-galvanometer`, `emi`. The script refuses anything else, and refuses an id whose folders exist.

## What the script makes

| File | What it is | Replace |
| --- | --- | --- |
| `packages/physics/src/experiments/<id>/index.ts` | Result type, mistake ids, `analyse<Id>()` | The stub (mean of readings) with the board method, test first |
| `packages/physics/test/experiments/<id>/<id>.test.ts` | `it.todo` placeholders | Real tests: worked example from the lab manual, error propagation, each rule firing and not firing |
| `packages/content/src/experiments/<id>/index.ts` | Your string keys, `<id>T(key, lang)`, viva bank, `<id>VivaFor()`, agent hooks | Every `TODO` line; then hi, te, ta, kn (native review before `ready: true`) |
| `apps/web/src/experiments/<id>/def.ts` | Registers the experiment, `ready: false` | Only `ready`, at the ship gate |
| `apps/web/src/experiments/<id>/index.ts` | Exports `App` and `hooks` for the lazy chunk | Nothing |
| `apps/web/src/experiments/<id>/App.tsx` | Setup → Capture → Result → Viva → Record, with a readings table as the capture | The capture with your sensor; the screens to match your artifact |
| `apps/web/src/experiments/<id>/demo.ts` | Demo readings | The simulated apparatus and its "mistake on purpose" toggles |

Nothing outside your four folders changes. Do not edit `App.tsx`, `Setup.tsx`, `Live.tsx` or `Result.tsx` in `apps/web/src/screens/`, and never add `if (experiment === '<id>')` anywhere.

## How it fits together

```
Lab home (experiments/LabHome.tsx)
  └─ tap a card ─ built-in?  pendulum, spring → their own Setup, Live, Result (unchanged)
                └─ registered → ExperimentHost → lazy-loads your index.ts → <App lang dev run onExit onSettings />
```

- **Registration.** `registry.ts` finds every `experiments/*/def.ts` with `import.meta.glob`. Keep `def.ts` tiny: your real code loads in `load()`, in its own chunk, only when a student opens it.
- **Your App** gets `ExperimentAppProps`: `lang`, `dev`, `run` (a saved run when reopened from Runs), `onExit()` (back to the Lab), `onSettings()`. It owns its screens; use `useState` for the step, as the template does.
- **Runs.** Save each finished run with `saveExpRun()` from `state/expRuns.ts`. It is an `ExpRun<YourResult>`: `headline` is the line shown in Runs, `mainMistake` the first rule that fired, `result` your physics result. Runs of experiments that are not `ready` show only with `?dev=1`. The pendulum keeps its own store; do not touch it.
- **Errors.** If your chunk fails to load or throws, the host shows "This experiment did not open" with a way back to the Lab. Fix the cause; do not catch it yourself.

## Shared blocks

All in `apps/web/src/components/exp/` unless named. They use the same classes as the pendulum and spring screens, so a new experiment looks like the same app in light and dark. Every word passed in comes from your content folder.

**`ExpScreen`**: the frame of every screen: band, back button, title, step strip, demo notice, bottom dock.

```tsx
<ExpScreen lang={lang} title={t('result.title')} step="result" onStep={setScreen} onBack={() => setScreen('setup')}
  demoNote={saved.demo ? labT('lab.demo') : undefined}
  dock={<button className="btn btn-primary" onClick={() => setScreen('viva')}>{t('result.toViva')}</button>}>
  …
</ExpScreen>
```

**`ResultHero`**: the big number. Format it yourself with the right significant figures.

```tsx
<ResultHero label="Frequency × length" value={fl.toFixed(1)} error={`± ${err.toFixed(1)}`} unit="Hz m"
  stats={[['f', `${f.toFixed(0)} Hz`], ['l', `${(l * 100).toFixed(1)} cm`]]} />
```

**`MistakeCard`**: the main mistake and what to do next time, with Read aloud. `null` means a clean run.

```tsx
<MistakeCard lang={lang} cleanText={say('clean')}
  mistake={main ? { title: say(`${main.id}.title` as SonometerKey), figure: `${main.value.toFixed(0)} Hz`, severity: main.severity, advice: say(`${main.id}.advice` as SonometerKey) } : null} />
```

**`WorkingSteps`**: the step-by-step working in the lab manual's order, open by default. Pass `onPlay` to show the Play the working button.

```tsx
<WorkingSteps steps={[{ label: 'Mean frequency', line: 'f = 256 Hz' }, …]} onPlay={() => setReel(true)} />
```

**`PlayWorking`** (`components/PlayWorking.tsx`): the professor reel. For a non-camera experiment, leave out `samples` and `pivot`: the swing replay scene is skipped. Give `poses` (one per step, 0 to 7, see experiment standard section 5), `steps`, `narration` and `meaning`.

**`VivaRunner`**: the viva, unchanged from the pendulum's. Wrap `questionsFor` in `useCallback`.

```tsx
<VivaRunner lang={lang} questionsFor={questionsFor} subtitle={main && say(`${main.id}.title`)} onDone={() => setScreen('record')} onBack={…} onStep={setScreen} />
```

**`RecordPage`**: the practical record in board order: aim, apparatus, formula, observations, working, result, precautions, sources of error, interpretation. Headings follow the student's language (`recordHeading()` in `@airlab/content`). Give it `key={run id}`. Put it inside an `ExpScreen` with step `record`.

```tsx
<RecordPage key={saved.id} lang={lang} note={saved.interpretation} hint={say('interpretationHint')}
  onNote={(text) => void saveExpInterpretation(saved.id, text)}
  content={{ aim, apparatus, formula, table: { head, rows }, working, result, precautions, errors }} />
```

**`ReadingsTable`** plus `readings.ts`: a table of typed readings with a sane range per column. A cell that does not read is outlined and says why; `completeRows()` gives you the rows where every cell read, as numbers. Comma decimals ("2,5") are accepted.

```tsx
const COLUMNS: ReadingColumn[] = [{ key: 'v', label: 'V', unit: 'V', min: 0, max: 12 }, { key: 'i', label: 'I', unit: 'A', min: 0, max: 3 }];
<ReadingsTable columns={COLUMNS} rows={rows} onChange={setRows} hint={(c) => `From ${c.min} to ${c.max} ${c.unit}`} addLabel={say('addRow')} />
```

**`ExpIcon`**: the line icon for each catalogue id, used on the Lab card and in Runs. Ask Sarvan for a change.

### Sensors (`apps/web/src/sensors/`)

- **`audioInput.ts`**: `openMic()` opens the microphone with echo cancellation, noise suppression and auto gain **off** (phones bend the signal otherwise), returning an `AnalyserNode` and `read(buffer)`. `levelDb()` gives loudness in dB full scale. Audio is analysed in memory only, never stored or sent.
- **`cameraFrames.ts`**: `startFrames(video, stream, onFrame)` draws each new video frame to 320×240 and calls you with `{ t, image }`. `t` is the frame's own media time from `requestVideoFrameCallback`, never `Date.now()`. It keeps the screen on and returns `stop()`. Get the stream from `openBackCamera()` in `camera/openBackCamera.ts`, or a demo canvas stream.
- **`tapPoints.ts`**: `tapToFrame()` turns a tap on the preview into frame pixels for `object-fit: contain` or `cover`, and returns `null` for a tap on a letterbox bar. `frameToScreen()` is the inverse, for drawing markers.

- **`tracking/needle.ts`**: the needle reader, for a compass seen from above or a meter needle seen from the front. Pure, under 10 ms a frame.

  ```ts
  const reader = createNeedleReader(FRAME_W, FRAME_H);
  reader.pick(frame, pivot, tip);            // the two taps; false if the tip has no colour to follow
  const tip = reader.read(frame);            // a point on the needle, or null
  const deg = angleFrom(pivot, tip, zeroDeg); // clockwise positive, -180 to 180. zeroDeg = angleFrom(pivot, zeroTip, 0)
  settled(samples);                          // { deg, spread } once it has stayed within 0.5° for 1 s, else null
  peak(samples, fromS, toS);                 // the largest swing either way, with its sign and time
  fitPivot(tips, pivot);                     // the true pivot, from tips seen over at least 50° of turning
  ```

  Keep the tip points, not only the angles: a thumb misses the pivot by a few pixels, which is a few degrees on a compass. After the needle has swung both ways, `fitPivot` finds the pivot and every reading can be worked out again. On synthetic frames with taps 2 px out, readings were within 1.2° (median 0.2° to 0.6°) after the fit and up to 8° without it. In dim light it can be 3° out, so check the light first.
  `startNeedleFrames(video, stream, zoom, onFrame)` gives square frames from the middle of the camera picture. Do not use `startFrames` for angles: it squeezes an upright phone's picture and bends them. Not yet tried on a real compass.

## Copy and languages

- Your keys live in your content folder, typed like `SpringKey` in `packages/content/src/spring.ts`. No contract change per experiment.
- The UI stays in English (CONTEXT.md section 10). The viva, spoken lines and the practical record follow the student's language: English, Hindi, Telugu, Tamil, Kannada. Mark untranslated or unchecked lines `NEEDS NATIVE REVIEW`.
- Generic words you can reuse: `t('result.title')`, `t('result.toViva')`, `t('record.title')`, `labT('lab.again')`, `labT('lab.demo')`, `recordT('record.aim', lang)` and the other record keys, `recordHeading('formula' | 'working' | 'precautions' | 'errors', lang)`.
- Copy rules: plain words a Class 11 student understands, short sentences, no em dashes, numbers with units.

## Agent hooks

Every experiment exports `AgentHooks<YourResult>` (`packages/contracts/src/experiment.ts`) from its content folder. The chat and lab agent (Prompt 1) read these; the language model never invents a number.

| Hook | Returns | Rule |
| --- | --- | --- |
| `facts(result, lang)` | `Fact[]`: key, label, value, unit, digits | Values copied from the physics result, never computed here |
| `nextSteps(result, lang)` | What to do next: the main mistake's advice, or the next reading | From your rule advice keys |
| `theory(lang)` | Short cards: why the formula works, why each precaution | From the lab manual |
| `apparatus(lang)` | Items, each with a home swap | Matches the Setup checklist |

Examples: `packages/content/src/experiments/pendulum/agent.ts` and `spring/agent.ts`.

## Contracts added on Dec 19

Agreed by both humans before the merge.

- `packages/contracts/src/experiment.ts`: `ExperimentId`, `ExpMistake<Id>`, `ExpRun<R>`, `Fact`, `NextStep`, `TheoryCard`, `ApparatusItem`, `AgentHooks<R>`.
- `VivaQuestion.mistake` is now `string`, so each experiment's mistake ids fit. Pendulum questions are unchanged.

## Where things are

| What | Path |
| --- | --- |
| Catalogue (the ten ids, class, sensor) | `apps/web/src/experiments/catalog.ts` |
| Registry, `?dev=1` | `apps/web/src/experiments/registry.ts` |
| Host for registered experiments | `apps/web/src/experiments/ExperimentHost.tsx` |
| Lab home | `apps/web/src/experiments/LabHome.tsx`, styles in `apps/web/src/exp.css` |
| Lab copy and record headings | `packages/content/src/lab.ts` |
| Run store for new experiments | `apps/web/src/state/expRuns.ts` (IndexedDB store `expRuns`) |
| Scaffold | `scripts/new-experiment.mjs` |

Not moved yet: the pendulum and spring still use their own Setup, Live and Result screens (`builtin` in their `def.ts`). Moving them onto the platform is parked in `docs/FINALE.md`.
