# The experiment standard

Every experiment prompt in `santhosh-prompt.md`, `rohith-prompt.md` and `sarvan-prompt.md` points here. The prompt gives the experiment's details; this file gives the process every experiment follows to be designed, planned, built, checked and shipped in AirLab. Where a prompt and this file disagree on process, this file wins, with one exception: a prompt may run its spike earlier. If this file and `CONTEXT.md` disagree, ask the human.

Background (Dec 19 mentor call): the mentor liked AirLab and asked us to grow it from 2 to about 10 experiments, plus agentic features and a chat panel. Keep each experiment simple and true to the Class 11 and 12 lab manuals (CBSE and the state boards). Every experiment gets demo mode and the professor reel.

---

## 1. The ten experiments

| # | Id | Experiment | Class | Where it is taught (verify in Phase 1) | What the phone does | Owner | Order |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `pendulum` | Simple pendulum: g, L–T² | 11 | CBSE XI, all state boards | Camera tracks the bob | built | done |
| 2 | `spring` | Spring–mass: k, T²–m | 11 | NCERT XI (oscillations) | Camera tracks the mass | built | done |
| 3 | `sonometer` | Frequency and length of a stretched wire | 11 | CBSE XI; state boards | Mic measures the string's frequency | Santhosh | S-1 |
| 4 | `ohms-law` | Resistance and resistivity of a wire with a rheostat (V–I graph) | 12 | CBSE XII; state boards | Checks the readings and the graph; drawn circuit in demo | Santhosh | S-2 |
| 5 | `resonance-tube` | Speed of sound by two resonance positions | 11 | CBSE XI; state boards | Speaker plays the tone, mic finds the loudest point | Santhosh | S-3 |
| 6 | `viscosity` | Viscosity by terminal velocity (Stokes' law) | 11 | CBSE XI; state boards | Camera tracks the falling bead | Rohith | R-1 |
| 7 | `tangent-galvanometer` | Earth's horizontal magnetic field B_H | 12 | AP and Telangana Intermediate; NCERT XII (magnetism) | Camera reads the compass needle | Rohith | R-2 |
| 8 | `emi` | Electromagnetic induction: Faraday and Lenz | 12 | NCERT XII ch. 6 activity | Camera reads the galvanometer needle | Rohith | R-3 |
| 9 | `vernier` | Vernier calipers | 11 | CBSE XI; all state boards | Drawn instrument to practise on, plus checks on real readings | Sarvan | last |
| 10 | `screw-gauge` | Screw gauge | 11 | CBSE XI; all state boards | Drawn instrument to practise on, plus checks on real readings | Sarvan | last |

"Where it is taught" is our best knowledge, not checked. Phase 1 must confirm it from the current syllabus and lab manual, and say so in the plan.

**Swap list.** If a sensing spike (Phase 4) shows an experiment cannot work on a phone, swap it for one of these, with the human's OK:
- friction on a tilted board (the phone sits on the block, and its tilt sensor gives the angle at which the block starts to slide);
- metre bridge (typed balance lengths);
- diode V–I characteristics (typed readings).

---

## 2. The workflow (every experiment, no skipping)

Before each phase: `git checkout main && git pull`. Work on branch `exp/<id>`.

### Phase 1. Research the board version (30 to 45 min, no code)

1. Start with `docs/research/ncert-kit-manual.md` (Dec 19): the NCERT kit manual is now the reference AirLab follows, with its page numbers. Then find the experiment in the NCERT *Laboratory Manual: Physics* (Class XI or XII), the current CBSE practical syllabus, and at least one state board manual (AP or Telangana Intermediate, Tamil Nadu HSC, or Karnataka PUC). Use web search.
2. Write down, with sources:
   - the aim exactly as the manual words it;
   - apparatus;
   - the formula in the textbook's own form;
   - the observation table columns and units;
   - how the calculation is laid out;
   - how the result sentence is worded;
   - precautions;
   - sources of error;
   - the 10 most common viva questions.
3. Note what students find hard and which words a Class 11 student will not know.
4. Save it to `docs/design/<id>/research.md`.

### Phase 2. Design the screens (artifact)

Use the taste and impeccable skills, then antislop (core, ui, layoutmobile, human). Follow `docs/design.md`, the tokens in `apps/web/src/ui.css`, the glossy look, and pitch-black dark mode. Match the pendulum and spring screens: the student should feel it is the same app.

Make one artifact with every screen as a phone frame (390 × 844), each in light and dark:

1. **Lab card** for the experiment, in the grouped Lab home.
2. **Setup:**
   - apparatus checklist, with a home alternative for each item;
   - typed inputs, with units and sanity ranges;
   - how to place the phone (a small drawing);
   - the language.
3. **Capture.** The live sensor view:
   - camera with overlay, or a mic level meter and spectrum, or the readings table;
   - live readings;
   - coach lines before and during the run;
   - the stop rule;
   - the lost-signal state.
4. **Result:**
   - the hero number with its unit, and its uncertainty where it means something;
   - the % difference from the standard value;
   - the mistake card;
   - the step-by-step working, laid out the way the lab manual does it;
   - the graph, if the board method uses one.
5. **Play the working**, the professor reel. List each scene: step title, the line on screen, what the professor says, and which pose (see section 5).
6. **Viva:** one question for the main mistake.
7. **Practical record**, as the board formats it.
8. **Demo mode:** the simulated apparatus, its sliders, and the "make a mistake on purpose" toggles.
9. **Empty, error and permission states:**
   - no camera or mic permission;
   - no sensor;
   - too dark or too noisy;
   - offline.

Use the claude-artifacts tools (read their guide first) so the human can open the screens on the phone. If your session has no artifact tool, write one self-contained HTML file to `docs/design/<id>/screens.html` and send it.

**GATE A. STOP.** Post the artifact link and a 6-line summary. Do not continue until the human replies "screens approved". Make any changes they ask for first.

### Phase 3. Brainstorm, then plan

1. Run **superpowers:brainstorming** on the approved screens and the research. Settle:
   - the inputs;
   - the analysis method;
   - the mistake rules and their starting thresholds;
   - the demo model;
   - the spike;
   - the risks.

   Save the agreed design to `docs/design/<id>/spec.md`.
2. Run **superpowers:writing-plans** to turn it into `docs/plans/<id>.md`. Write small, test-first steps, each with its files, its test, and how to check it.

**GATE B. STOP.** Post the plan's task list. Do not write code until the human replies "plan approved".

If a superpowers skill is not installed in your session, stop and tell the human (AGENTS.md rule).

### Phase 4. Spike the risky part (1 to 2 hours, before any screen code)

The spike can run any time after Phase 1, alongside the screens or the brainstorm, and must finish before Phase 5. If the prompt calls the sensing risky, finish it before Gate B, so the plan is built on numbers. Prove the sensing works on the OPPO phone over HTTPS, as the prompt describes: mic pitch, loudness peak, small bead tracking, or needle angle. Write a throwaway page or a test with recorded media.

Report the numbers (accuracy, frames found, ms per frame). If it fails, stop and tell the human, with the swap-list option.

### Phase 5. Build

Run **superpowers:executing-plans** (or subagent-driven-development), with **test-driven-development** for all physics.

- One task at a time.
- Commit after each green step.
- Merge to `main` when green, with the experiment still hidden (`ready: false`). Merging early avoids big conflicts.

### Phase 6. Verify and ship

Run **superpowers:verification-before-completion**, then the ship gate (section 8). Set `ready: true` only when every item passes.

Then:
- update the README Features section;
- add screenshots (light and dark) to `docs/media/`;
- tick `docs/plan.md`;
- tell the other two accounts to pull.

---

## 3. Where the code goes

The experiment platform (Sarvan, Prompt 0) turns AirLab into a registry: each experiment is a folder that registers itself. Read `docs/experiment-platform.md` before Phase 5; it is the API you build against. **Never add `if (experiment === '<id>')` branches to `App.tsx`, `Setup.tsx`, `Live.tsx` or `Result.tsx`.** If the platform is not on `main` when you reach Phase 5, finish Phases 1 to 4, then pull and wait.

| What | Path | Owner |
| --- | --- | --- |
| Physics, pure TS, SI units, no DOM | `packages/physics/src/experiments/<id>/` | experiment owner |
| Physics tests | `packages/physics/test/experiments/<id>/` | experiment owner |
| Copy, working, narration, viva, record, theory cards | `packages/content/src/experiments/<id>/` | experiment owner |
| Screens, sensor code, demo, registration | `apps/web/src/experiments/<id>/` | experiment owner |
| Design and plan | `docs/design/<id>/`, `docs/plans/<id>.md` | experiment owner |
| Shared blocks: result hero, mistake card, working, reel, viva, record, readings table, audio input, needle reader | `apps/web/src/components/`, `apps/web/src/sensors/`, `apps/web/src/tracking/` | platform (Sarvan), needle reader (Rohith) |
| Contracts | `packages/contracts/` | all three agree first |

Each experiment keeps its own string keys in its content folder, the way `packages/content/src/spring.ts` does with `SpringKey`, so no contract change is needed per experiment. A change to a shared block needs a message to its owner first. A one-line fix is fine if the commit message names the file and its owner.

---

## 4. What every experiment must have

1. **Lab card:** title, class (11 or 12), sensor icon (camera, mic or readings), one-line aim, a "Demo" badge.
2. **Setup:**
   - apparatus list, with home alternatives;
   - inputs with units, defaults and sanity ranges (a red hint outside the range);
   - how to place the phone;
   - the first-time tips.
3. **Capture:**
   - timing from the sensor's own clock: `requestVideoFrameCallback` media time for the camera, `AudioContext.currentTime` for the mic, never `Date.now()`;
   - live readings;
   - coach lines (spoken if the coach-voice switch is on);
   - an automatic stop rule;
   - the screen kept awake.
4. **Analysis:** pure functions in `packages/physics`, under 200 ms, unit-tested. It returns one result object with every number the screens show.
5. **Mistake rules:**
   - 3 to 6 rules, run in a fixed order; the first that fires is the main mistake;
   - each has a figure (the number behind it) and a fix line ("Do X next time");
   - thresholds are starting values, marked `// tune` in code, with the reason in a comment.
6. **Result:**
   - the hero number and its unit;
   - the board-style result sentence;
   - the % difference from the standard value;
   - the mistake card;
   - the working, in the lab manual's layout;
   - a graph where the board method plots one;
   - "Swing again" (or "Measure again"), Viva, Record.
7. **Professor reel:** "Play the working" with 4 to 7 steps. Each step has a title, a line (the formula with this run's numbers), a spoken line in all 5 languages, and a pose (section 5).
8. **Viva:**
   - at least 3 questions for "no mistake" and 2 for each rule, in en, hi, te, ta and kn;
   - each has three options, one correct, and a one-line reason.

   Files not checked by a native speaker start with `// NEEDS NATIVE REVIEW`.
9. **Practical record:**
   - aim, apparatus, theory and formula, observation table, calculation, result, precautions, sources of error, an empty interpretation box;
   - Print or PDF;
   - in the chosen language, like the pendulum's.
10. **Demo mode** (required):
    - a simulated apparatus that feeds the **same** analysis path as the real sensor: synthetic frames for camera experiments (the way `apps/web/src/camera/demoPendulum.ts` and `demoSpring.ts` do), synthetic audio through the same analyser for mic experiments, simulated meter readings for readings experiments;
    - a slider for the key variable;
    - a toggle per mistake rule that makes it happen on purpose.

    This is what the demo video and the tests use.
11. **Runs:** saved on the device (IndexedDB), listed in the Runs tab, exportable as JSON.
12. **Agent hooks**, for Sarvan's chat and agent:
    - `facts(result)`: the key numbers, with names and units;
    - `nextSteps(result)`: what to do next, from the rules, never from a model;
    - `theory`: short cards, each 2 to 4 sentences (what it is, formula, why each precaution, common mistakes);
    - `apparatus`: the list, with home alternatives.
13. **Offline and private:** no new network calls, no server, no analytics. The experiment's code loads lazily (its own chunk).

---

## 5. The professor reel for every experiment

The five professors (Ira en, Arjun hi, Lasya te, Kathir ta, Nila kn) present every experiment. There is **no new art**: reuse the 8 poses in `apps/web/public/professors/<lang>/`. Each step picks one:

| Pose | Shows | Good for |
| --- | --- | --- |
| 1 | Waving beside a blank glass board | the opening, the replay of the run |
| 2 | Holding a stopwatch or prop, timing | readings over time, counting |
| 3 | Pointing up | a definition, the formula |
| 4 | Framing a square with both hands | squaring a number, an area |
| 5 | Writing a glowing stroke on a board | substituting numbers |
| 6 | Tilting a hand, a little concerned | a correction, a mistake |
| 7 | Arms folded, proud | the final result |
| 8 | Seated, leaning in | what it means |

The narration uses Class 11 words only. Numbers are read as the student would say them ("nine point seven eight metres per second squared"). Every number comes from the run. The professor never says a number the physics did not produce.

---

## 6. Keep it at board level (the mentor's rule)

- Show the formula and the working the way the lab manual does. If our method is more exact than the board's (like the pendulum's AGM correction), keep it, but say it in plain words ("wide swings take a little longer, so we correct for that"). Put the full maths in Detailed view under "Going further".
- Use the manual's symbols and units, and its significant figures (usually 2 to 3 for results).
- Graphs: label both axes with units, choose the scale the way the manual says, start from the origin when the law says it passes through it.
- Words a Class 11 student knows; short sentences; no em dashes; no hype; numbers with units (AGENTS.md copy rules). All copy lives in `packages/content`. UI in English; viva, narration, coach lines and the record in all five languages.

---

## 7. Tests

- Each formula against a hand-worked example from the lab manual (cite the page in the test name).
- Analysis on synthetic data with a known answer: a noiseless case, and a case with realistic noise (within the stated accuracy).
- Each mistake rule firing and not firing; the rule order; the main mistake.
- Demo round trip: the demo's simulated input through the real analysis gives the value the demo was set to (within tolerance).
- Content: every key exists in `en`; viva for every rule in all five languages; every reel step has narration in all five languages.
- One Playwright end-to-end run in demo mode: Lab → Setup → Capture → Result → Play the working → Viva → Record, in light and dark, with no console errors. Save the screenshots to `docs/media/<id>-*.png`.

---

## 8. Ship gate (all must pass before `ready: true`)

1. `npm run typecheck`, `npm run lint`, `npm test`, `npm run build -w apps/web` pass.
2. The demo run end to end, light and dark, no console errors.
3. The sensor path was tried on the OPPO phone (or another Android phone) at least once over HTTPS. If it was not tried with real apparatus, the README section says "Demo tested; not yet tried with real apparatus".
4. All five languages present for viva, narration, coach and record (unreviewed files marked).
5. The main bundle grows by less than 30 KB gzipped. The experiment loads in its own chunk and works in airplane mode after one visit.
6. The README section, screenshots, and the `docs/plan.md` tick are done.

Anything that does not pass stays `ready: false`. It is merged but hidden, so `main` always builds and the prototype never shows a half-built experiment. Developers can see hidden experiments with `?dev=1`.

---

## 9. Git and team rules

- Branch `exp/<id>`. Commit messages start with the id: `sonometer: pitch detection with tests`.
- Pull `main` before every phase. Merge to `main` when green, at least at 14:00 and 22:00.
- Whoever merges second after a dependency change runs `npm install` and commits `package-lock.json`. Add dependencies in your own workspace only, with the reason in the commit message, and prefer the platform (Web Audio, Canvas, IndexedDB).
- Never commit videos, audio recordings, model files, `.env` files or signing keys.
- New ideas that are not in your prompt go to `docs/FINALE.md` with one line of why. Do not build them.
- Product question not answered here or in `CONTEXT.md`: ask the human; don't guess.
