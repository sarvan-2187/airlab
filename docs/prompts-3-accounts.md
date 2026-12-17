# Prompts for three Claude accounts (Dec 17 to Dec 20)

> **Start here:** [Dec 17 additions](#dec-17-additions-run-these-now) holds the current prompts for A, B and C. The earlier prompts stay for the record; the Order table there says which are still needed, and A-3 to A-5 are replaced by A-6 and A-7.

The team now has three Claude Code accounts. Track B is split in two, so the bottleneck (physics, copy, viva) gets two accounts.

| Account | Track | Owns | Branch prefix | Where to run |
| --- | --- | --- | --- | --- |
| **A** | App | `apps/web/` | `app/` | Laptop on the same Wi-Fi as the OPPO phone (needs the phone for camera tests) |
| **B** | Physics and data | `packages/physics/`, `analysis/` | `core/` | Any laptop with Python 3 and about 10 GB free disk (datasets), or Claude Code on the web |
| **C** | AI and content | `packages/ai/`, `packages/content/` | `content/` | Any laptop; the phone only for the AI playground checks |

Shared files (`packages/contracts`, root config, `docs/plan.md`) still change only by agreement.

## How to run each session

1. `git checkout main && git pull`
2. `git checkout -b <prefix>/<task>`
3. Open Claude Code in the repo root and paste the prompt.
4. When done: `npm run typecheck && npm test && npm run build -w apps/web`
5. Merge to `main` (PR or direct merge), then tell the other two accounts to pull.
6. Whoever merges second after a dependency change runs `npm install` and commits `package-lock.json`.

Merge points: 14:00 and 22:00 every day; Dec 20 code freeze at 12:00.

## Order of work

| When | Account A | Account B | Account C |
| --- | --- | --- | --- |
| Dec 17 now | A-1 Video-file input | **B-1 Real `analyseRun`** | **C-1 English copy and templates** |
| Dec 17 night | A-2 Wire real packages | B-2 IRIS and synthetic mistake clips | C-2 Viva bank, four languages |
| Dec 18 | A-3 APK and offline checks | B-3 Fixtures and app parity | C-3 Explainer Basic and Lite |
| Dec 19 | A-4 Ten runs (homemade or recorded) | B-4 Tune, metrics, pitch line | C-4 Full tier decision, native fixes, README |
| Dec 20 | A-5 Release | B-5 Release check | C-5 Release check |

B-1 and C-1 are the most urgent: until they land, the app shows only mock numbers.

---

## Account A (App)

### A-1: Analyse a recorded video

```
Read CONTEXT.md, AGENTS.md, docs/PRD.md, docs/status-dec17.md and docs/datasets.md.
You are Account A, the App track. Work only in apps/web/.

We have no lab and no pendulum yet, so "Analyse a recorded video" (a stretch goal in
CONTEXT.md section 5) is now a must-have. Build it:
1. On the Live screen add a "Use a video" option next to the camera. The student picks
   an .mp4 from the phone. Play it in a <video> element and feed frames to the SAME
   tracker and the same 320x240 canvas, timed by requestVideoFrameCallback media time.
   Letterbox non-4:3 video to fit 320x240 (16:9 becomes 320x180), as analysis/README.md says.
2. Calibration works the same way: pause on the first frame, tap pivot, tap bob.
3. Recording stops at 10 swings or 30 s of video time; the result goes through analyseRun
   like a live run.
4. Add string keys only via an agreed contracts change; until then reuse existing keys
   or ask the human.
5. Test: a unit test that a synthetic clip (analysis/make_synthetic.py output) gives the
   same samples as the live path; then try it on the phone over HTTPS.
Use the impeccable and antislop skills for the UI. Do not change packages/.
```

### A-2: Wire the real packages

```
Read AGENTS.md and docs/status-dec17.md. Pull main: analyseRun is now real (B-1) and
content has real English copy (C-1). Check every screen with real data:
Setup -> Live (or video) -> Result -> Viva -> Record. Fix anything that assumed mock
values (empty mistakes list, too_few with 0 cycles, NaN g, very long copy). Run the fake
camera (?fake=1) and a synthetic clip through the video path. Take phone screenshots into
docs/screens/. Tick A3.4, A3.5 and A4.1 in docs/plan.md only if their "Done when" passes.
```

### A-3: APK and offline

```
Read AGENTS.md. Do A2.4 and A4.3 from docs/plan.md: build the Capacitor APK, install on
the OPPO, check camera fps and whether WebGPU exists in the WebView, and run one full run
(video input is fine). Then A4.2's check: second visit in airplane mode, past runs listed,
cached load under 2 s. Record every number in the risks table of docs/plan.md and in
docs/ai-results.md for the APK tier.
```

### A-4: Ten runs and the worst fix

```
Ten runs on the phone: homemade pendulum if the team has built one, otherwise IRIS and
synthetic clips through the video input. Log each in docs/runs-dec19.md with source
(live / IRIS / synthetic), L, T, theta0, g measured, g corrected, main mistake. Fix the
single worst failure. Deploy to Vercel from main.
```

### A-5: Release (Dec 20)

```
Do A5.1 in docs/plan.md: final Vercel deploy and a signed release APK on a GitHub Release
with install steps. Test both on a phone that never had the app, including a second visit
in airplane mode. Never commit signing keys.
```

---

## Account B (Physics and data)

### B-1: Real analyseRun (most urgent)

```
Read CONTEXT.md sections 6 to 8, AGENTS.md, docs/PRD.md section 6.2 and 6.3, and
analysis/run_clips.py. You are Account B. Work only in packages/physics/ and analysis/.

Replace the analyseRun stub with real code, test first, same signature:
1. period.ts: angle series theta = atan2(x - pivotX, y - pivotY) from found samples;
   zero crossings interpolated between frames; period T averaged over full swings.
2. Release angle for the rule = largest |theta| in the first two half-swings.
   theta0 for the correction = mean of each cycle's peak angle.
3. correction.ts: AGM(1, cos(theta0/2)) with five iterations; g_measured = 4 pi^2 L / T^2;
   g_corrected = g_measured / AGM^2; biasPercent = (1 - AGM^2) * 100.
4. rules.ts in order bob_lost, too_few, out_of_plane, wide_release, length_suspect,
   thresholds exactly as CONTEXT.md section 8 and run_clips.py.
5. Tests: AGM^2 at 5, 10, 45, 60 deg (0.999, 0.996, 0.925, 0.868), period of a synthetic
   sine, interpolation, each rule firing and not firing, rule order, NaN-safe output when
   there are no swings, and analyseRun under 200 ms on 900 samples.
6. Export the three synthetic runs from run_clips.py as JSON fixtures into
   packages/physics/test/fixtures/ and test: g within 0.5% of Python, same main mistake.
SI units inside, degrees only in RunResult fields named Deg. No DOM. Tick B1.1 to B1.3 in
docs/plan.md when their checks pass. Merge to main as soon as it is green and tell A and C.
```

### B-2: IRIS footage and synthetic mistake clips

```
Read docs/datasets.md and analysis/README.md. Work only in analysis/.
1. Download only IRIS Pendulum/pendulum_20 and pendulum_45 plus parameters.json into
   analysis/clips/iris (git-ignored). Check the licence on the dataset card first; stop if
   it is no longer CC BY-NC or similar.
2. Write calibration JSON for each clip (pivot and bob in the 320x180 analysis frame,
   lengthM 0.50) and cut 30 s windows (early = wide release, late = small angle).
   Add rows to labels.csv with notes "iris".
3. Extend make_synthetic.py for too_few, out_of_plane (ellipse and squashed axis),
   bob_lost (dim, noise, orange distractors), clean 5 and 8 deg at 0.5 and 1.0 m, with
   noise and blur. Label each in labels.csv with notes "synthetic".
4. Run run_clips.py; report metrics separately for iris and synthetic. Never mix them.
Do not tune any threshold yet.
```

### B-3: Fixtures and app parity

```
Export IRIS and synthetic runs as fixtures into packages/physics/test/fixtures/ and make
the TypeScript match Python within 0.5% for g and exactly for the main mistake on every
fixture. Where they differ, find out which side is wrong; never change a formula to make
a number fit. Ask Account A for one JSON from the app's "Save samples" on a video-input
run of a synthetic clip and add it as a fixture too.
```

### B-4: Tune, metrics, pitch line (Dec 19)

```
Do B3.1 and B3.2 in docs/plan.md. Only the 5% and 10% thresholds may change, never a
formula. Settle the 10 deg false alarm (the clean synthetic 10.01 deg clip fires
wide_release): pick a margin or change the advice copy with Account C, and write the
decision in docs/plan.md. Write analysis/metrics.md: corrected and uncorrected g error,
mistake match rate, false alarms on clean clips, each split by source (homemade / IRIS /
synthetic), and the pitch line with real numbers and the source named.
```

### B-5: Release check (Dec 20, before 12:00)

```
Run analysis tests and all physics tests on main. Confirm metrics.md numbers match the
README. Nothing new.
```

---

## Account C (AI and content)

### C-1: English copy and explanation templates (most urgent)

```
Read CONTEXT.md, AGENTS.md (copy rules), docs/PRD.md section 6.5, and
packages/contracts/src/content.ts for the StringKey union. You are Account C. Work only in
packages/content/ and packages/ai/. Use the humanizer and antislop-copywriting skills; if
they are not installed, stop and tell the human.
1. en.ts with every StringKey. Plain words for Class 11, short sentences, no em dashes,
   no hype, numbers with units.
2. t(key, lang) returns English for every lang (UI stays English for the prototype).
3. explanationTemplate(result, lang) with a template per main mistake and for 'none',
   filled only from RunResult numbers: e.g. "Your 45° release explains a 7.5% low g."
4. Tests: every StringKey exists in en; every template renders with mockRunResult() and
   each MistakeId with no empty slot, no "NaN", no "undefined".
Merge to main as soon as green and tell Account A.
```

### C-2: Viva bank in four languages

```
Do B2.3 in docs/plan.md. viva.ts: at least 5 questions for wide_release, 2 for each other
MistakeId and 2 for 'none', in en, hi, te, ta. Three options, one correct, one-line
reason, about the physics of that mistake (for example why a wide release makes the
period longer). Write English first with humanizer and antislop-copywriting, then hi.ts,
te.ts, ta.ts with "NEEDS NATIVE REVIEW" at the top. vivaFor returns them; test that every
MistakeId has questions in all four languages and the counts hold.
```

### C-3: Explainer Basic and Lite

```
Do B2.1 in docs/plan.md. Read docs/ai-results.md: Gemma 3 1B gets the physics wrong on
its own, so the Lite prompt gives it the finished template sentence and the numbers and
asks only for a plainer rewrite in English, at most two sentences, no new numbers.
Reject any output that contains a number not in the template; fall back to the template.
8 s timeout, explain() never throws. Tests: model missing, load failing, timeout, a
"bad number" output, and detectTier() returning basic with WebGPU mocked away. Try it in
the playground on the phone (npm run playground -w packages/ai -- --host).
```

### C-4: Full tier decision, native fixes, README (Dec 19)

```
Do B3.3 and B3.4 in docs/plan.md. Test Gemma 4 E2B in Hindi, Telugu and Tamil in the
playground; turn Full on only if it reads well and stays stable; write the decision in
docs/ai-results.md. Apply the native reviewers' changes and remove the review banner from
reviewed files. Write the README with humanizer and antislop-copywriting: what it is, live
link, APK install, how it works, metrics from analysis/metrics.md with sources, dataset
credits (IRIS, Morpheus), privacy (no server).
```

### C-5: Release check (Dec 20, before 12:00)

```
Run content and ai tests on main. Open the live link in an incognito window and check
every screen in all four viva languages for overflow and missing text. Fix only what
breaks the demo.
```

---

## Dec 17 additions (run these now)

Four features join the prototype: the coach, the before and after card, the L–T² graph, and the live curve with the working. Requirements are in `docs/PRD.md` section 6.7.

**Account A has about 5% of its usage left.** So B and C also build the screens this time, and A's work is mostly a person holding a phone. A pastes a prompt only if something fails.

### Before anyone starts

These docs must be on `main` first, because the prompts read them. Then all three run `git checkout main`, `git pull` and `npm install`, make a branch, and start together. Nobody waits for another account.

### Order

| When | Account A (5% left) | Account B | Account C |
| --- | --- | --- | --- |
| Dec 17 night | Phone checklist, by hand | **B-6** L–T² fit | **C-6** Coach before release |
| Dec 18 morning | A-6 only if a check failed | **B-7** Graph screen | **C-7** Before and after card |
| Dec 18 evening | Nothing: save the usage | **B-8** Show the working | **C-8** Live angle curve |
| Dec 19 | Checklist again on `main` after 14:00, then a trial signed APK, both by hand | B-4 metrics, on real clips if filmed | C-4 native fixes; update the README that exists |
| Dec 20, before 12:00 | Nothing | B-5 Release check | C-5 Release check |
| Dec 20, after 12:00 | Final signed APK by hand; **A-7** only if it fails | Nothing: code is frozen | Nothing: code is frozen |

### Who edits which file

Nobody edits a file on another account's list. That is what keeps the three parallel.

| Account | Files |
| --- | --- |
| **A** | `apps/web/src/tracking/`, `apps/web/src/camera/`, `apps/web/android/` |
| **B** | `packages/physics/`, `analysis/`, `packages/content/src/working.ts` (new). In `apps/web/src/`: `App.tsx`, `state/db.ts`, `screens/Setup.tsx`, `screens/Record.tsx`, and new files `screens/LengthGraph.tsx`, `components/LtChart.tsx`, `state/graphRuns.ts`, `graph.css` |
| **C** | `packages/ai/`, the rest of `packages/content/`. In `apps/web/src/`: `screens/Live.tsx`, `screens/Result.tsx`, and new files in `live/`, `components/BeforeAfter.tsx`, `components/AngleCurve.tsx`, `coach.css` |
| **Nobody** | `apps/web/src/ui.css` and `index.css`. New styles go in your own CSS file, using the variables already in `ui.css` |

Tests sit beside the file they test and belong to the same account.

Three files are shared. Each account has a fixed place in them, so Git merges them by itself:

| File | B adds right below | C adds right below |
| --- | --- | --- |
| `packages/contracts/src/content.ts` and `packages/content/src/en.ts` | `'app.tagline'` | `'gauge.tooWide'` |
| `packages/content/src/index.ts` | the `vivaFor` export | the `spokenFeedback` export |

In `docs/plan.md`, tick only the boxes under your own account's heading.

### Account A

#### Phone checklist (a person, no Claude)

Open the live link on the phone and write pass or fail beside each line:

1. The camera opens, the pivot and bob taps work, and 10 swings are counted.
2. A wide release, then Swing again below 10°, gives two results.
3. Tamil, Telugu and Hindi viva questions are read aloud.
4. Airplane mode, second visit: the app opens and runs the demo.
5. From Dec 19: the arc turns red and the coach speaks, the before and after card shows, the curve draws, and a graph appears from three lengths.

Failures in `tracking/`, `camera/` or the APK go to A-6. Send every other failure to the account that owns the file.

#### A-6: Fix one failure (only if a check failed)

Use a smaller model if you can, such as Haiku or Sonnet, in a new session.

```
Account A, very little usage left. Fix exactly one problem and stop.
Problem: [paste the failing checklist line and what you saw on the phone]
Look only in apps/web/src/tracking, apps/web/src/camera or apps/web/android. Open at most
three files. No skills, no subagents, no browser, no refactoring, no docs. Add one small
test if the code is testable, then run only: npm test -w apps/web
If the cause is outside those folders, do not fix it: tell me the file and the reason in
two lines. Do not commit, merge or push. Answer in five lines or fewer.
```

#### A-7: Release build (Dec 20, after the 12:00 freeze)

The project has no signing setup, so `assembleRelease` in `README.md` makes an unsigned APK that phones refuse to install. Make a signed one by hand, and try it once on Dec 19 so Dec 20 holds no surprise:

1. Run `npm run build -w apps/web`, then `npx cap sync android` inside `apps/web`.
2. Open `apps/web/android` in Android Studio, then Build, Generate Signed App Bundle or APK, APK.
3. Create a key once, outside the repo. Keep the file and its password safe, and use the same key on Dec 20: a phone will not update an app signed with a different key.
4. Choose `release`, install the APK on a phone, and upload it to a GitHub Release.

Paste this only if a step fails.

```
Account A, very little usage left. The release build failed. Fix only that and stop.
Command and last 30 lines of the error: [paste]
Change only files in apps/web/android. Never print, move or commit a signing key or its
password. No skills, no subagents, no docs. Do not commit, merge or push. Tell me the one
command to run next.
```

### Account B

#### B-6: L–T² fit

```
Read AGENTS.md, docs/PRD.md section 6.7 and packages/physics/src/index.ts. You are
Account B. Work only in packages/physics/ and analysis/. Write each test first.

Build the physics for the L–T² graph. Export from packages/physics/src/index.ts:

  type LengthReading = { lengthM: number; periodS: number; agmSquared: number };
  type LengthGraph = {
    points: { lengthM: number; t2: number }[];   // t2 in s^2, corrected to a small swing
    slope: number; interceptM: number;           // L = slope * T^2 + intercept
    interceptErrorM: number; g: number; gError: number;
    secondsLengthM: number;                      // the line's L at T^2 = 4 s^2
    spanM: number;                               // longest minus shortest length
    lengthCheck: 'ok' | 'too_short' | 'too_long' | 'cannot_tell';
  };
  function fitLengthGraph(readings: LengthReading[]): LengthGraph | null;

1. t2 = periodS^2 * agmSquared. Average the readings taken at the same length (to 1 mm).
   Return null with fewer than 3 different lengths.
2. Least-squares line with L as y and T^2 as x. g = 4 pi^2 * slope.
3. With 3 points the scatter alone is a poor error estimate. Work the errors out from the
   known ones (2 mm on each length, 2 ms on each period) and use the larger of that and
   the scatter. Name both constants and say why in a comment.
4. lengthCheck: below -1 cm is too_short, above +1 cm is too_long, and only when the
   intercept is also over twice its error and spanM is at least 0.40. If the span is under
   0.40, or the error is too big to see 1 cm, return cannot_tell. Otherwise ok.
5. Tests: exact points give g within 0.5% and secondsLengthM = g / pi^2; typed lengths
   2.5 cm short give too_short and the same g; 45 degree runs at three lengths agree with
   5 degree runs; repeated lengths; 2 lengths give null; both sides of each limit in 4.
6. analysis/lt2.py repeats the precision simulation in PRD section 6.7 for your function's
   rules and writes analysis/lt2.md, labelled as simulated. Report how often a correct set
   of lengths is wrongly called too_short or too_long. If that is over 5%, tell me.
Do not change analyseRun, the rules or any threshold. Run npm run typecheck and npm test.
Tick B-6 in docs/plan.md if its check passes. Do not commit, merge or push: stop and tell
me what changed. Never credit Claude in a commit message you suggest.
```

#### B-7: Graph screen

```
Read AGENTS.md, docs/design.md, docs/PRD.md section 6.7 and the "Dec 17 additions" file
table in docs/prompts-3-accounts.md. You are Account B. Edit only the files on B's list.
fitLengthGraph from B-6 is in packages/physics. Use the impeccable and antislop skills for
the screen, and humanizer and antislop-copywriting for the words.

1. state/db.ts: add listRuns(), newest first. Keep the database version.
2. state/graphRuns.ts: which runs count, as a tested pure function. Real runs only
   (settings.demo is not set), at least 5 swings, main mistake not bob_lost, too_few or
   out_of_plane. wide_release stays because T is corrected. length_suspect stays because
   the graph is how we check it.
3. screens/LengthGraph.tsx: a list of those runs with a checkbox, length, T and date, with
   today's runs ticked. Above it the chart: T^2 in s^2 across, L in m up, axes from 0, the
   points, the fitted line, and a mark at T^2 = 4 s^2. Plain SVG in components/LtChart.tsx,
   no chart library, readable at 360 px, in light and dark.
4. Under the chart: g from the slope with its error, the length of a second's pendulum, and
   one line for lengthCheck. For cannot_tell, say why and suggest lengths from 0.40 to
   1.00 m.
5. With fewer than 3 lengths, say how many more are needed and offer "Show an example": four
   computed points, with a notice that they are simulated. Never save them.
6. Open it from the Lab screen with one button in Setup.tsx, and add the screen to App.tsx
   with a back button. Do not add a tab.
7. New keys start with 'graph.', go in the place the table gives B, and need English copy.
8. Styles in graph.css, using the variables in ui.css. Touch targets 48 px. The chart needs
   a text summary for screen readers, and the page must print on one sheet.
Check at 360 px wide with 0, 2 and 4 saved lengths. Run npm run typecheck, npm run lint,
npm test and npm run build -w apps/web. Tick B-7 only after the phone check. Do not commit,
merge or push: stop and tell me what changed and what I should try on the phone.
```

#### B-8: Show the working

```
Read AGENTS.md (copy rules), docs/PRD.md section 6.7 and the "Dec 17 additions" file table
in docs/prompts-3-accounts.md. You are Account B. Edit only the files on B's list. Use
humanizer and antislop-copywriting for the words.

1. packages/content/src/working.ts: workingSteps(result: RunResult, lengthM: number):
   { label: string; line: string }[]. Export it from index.ts in B's place. Steps: total
   time for the swings, T, T^2, g = 4 pi^2 L / T^2 with the numbers put in, the angle
   correction, corrected g. Every number comes from RunResult and lengthM. No new physics.
2. Print enough digits that a student redoing it by hand from the printed figures gets the
   same g within 0.01 m/s^2. Test exactly that for a 45 degree run, an 8 degree run and a
   0.50 m run. With 0 cycles return an empty list.
3. Record.tsx: a "Working" section between Observations and Result, hidden when the list is
   empty. Include it in print and in Share. Keep the simulated-run notice as it is.
4. New keys start with 'working.' and go in the place the table gives B.
Check at 360 px wide and in print preview. Run npm run typecheck, npm run lint, npm test and
npm run build -w apps/web. Tick B-8 if its check passes. Do not commit, merge or push: stop
and tell me what changed.
```

### Account C

#### C-6: Coach before release

```
Read AGENTS.md, docs/design.md, docs/PRD.md section 6.7 and the "Dec 17 additions" file
table in docs/prompts-3-accounts.md. You are Account C. Edit only the files on C's list.
Live.tsx already shows the held angle, a dashed 10 degree guide and the gauge.* text. Build
on that; do not replace it. Use impeccable and antislop for the screen, humanizer and
antislop-copywriting for the words.

1. Arc: while the phase is "ready" and the bob is found, draw an arc at the pivot from
   vertical to the string. Green up to WIDE_RELEASE_DEG from @airlab/physics, red above it.
   Any angle over the limit is red in the stat as well. The words must say it too.
2. live/coach.ts: a pure function that takes the angle, whether the bob is found, and the
   time, and says when to speak. Over the limit for 0.7 s: "lower". Back under it for 0.7 s
   after a warning: "ready", once. At least 4 s between lines, at most three warnings. Reset
   when the pivot and bob are set again. Time comes from the video frames, never Date.now().
   Test each of these, plus an angle that flickers around 10 degrees.
3. packages/content/src/coach.ts: coachLine('lower' | 'ready', lang) in en, hi, te, ta. A
   few words each, spoken style. Put "NEEDS NATIVE REVIEW" at the top. Test that all exist.
4. packages/ai: add stopSpeaking(). Call it when Start is pressed and when the screen
   closes, so the voice never runs into the swing.
5. Speak with speak(coachLine(...), lang) and show the same line on screen in the student's
   language. If speak returns false, the text is enough. The frame loop never waits for it.
6. Styles in coach.css. New keys start with 'coach.' and go in the place the table gives C.
Check the demo at 45 and 8 degrees at 360 px wide: the demo opens in 3D, so check 2D too.
Run npm run typecheck, npm run lint, npm test and npm run build -w apps/web. Tick C-6 only
after it is heard on the phone. Do not commit, merge or push: stop and tell me what changed
and what to try on the phone. Never credit Claude in a commit message you suggest.
```

#### C-7: Before and after card

```
Read AGENTS.md, docs/design.md, docs/PRD.md section 6.7 and the "Dec 17 additions" file
table in docs/prompts-3-accounts.md. You are Account C. Edit only the files on C's list.
Result.tsx already has a small Compare table, shown after Swing again. Replace it. Use
impeccable and antislop for the card, humanizer and antislop-copywriting for the words.

1. components/BeforeAfter.tsx, at the top of Result when there is a run before this one:
   two halves side by side, "Last run" and "This run", each with measured g large and the
   release angle under it. Measured g, because that is the number technique changes.
   Corrected g stays in the main card below.
2. A tested pure function picks the headline from the two RunResults only:
   - fixed: the last run had a mistake and this one has none. "You fixed it."
   - still: the same main mistake again. Name it and give the next step.
   - other: a different mistake now. Name it.
   - clean: both runs had no mistakes.
   If either run has 0 cycles, show no numbers for it and never say fixed.
3. Never say "better" because g moved closer to 9.78. Only the mistake rules decide.
4. At most one short entrance, off under prefers-reduced-motion. No confetti.
5. Change the compare.* copy where it is, and add new keys in C's place. A key nothing uses
   any more is deleted from both files.
Check the demo: wide, then Swing again, at 360 px in light and dark. Also check a retry that
is still wide. Run npm run typecheck, npm run lint, npm test and npm run build -w apps/web.
Tick C-7 if its check passes. Do not commit, merge or push: stop and tell me what changed.
```

#### C-8: Live angle curve

```
Read AGENTS.md, docs/design.md, docs/PRD.md section 6.7 and the "Dec 17 additions" file
table in docs/prompts-3-accounts.md. You are Account C. Edit only the files on C's list.

1. components/AngleCurve.tsx: a small canvas that draws angle against time for the last 6
   seconds while recording, with a zero line and the angle in degrees at the side. Leave a
   gap where the bob was not found.
2. Draw it from the existing frame loop in Live.tsx, not from React state. Keep only the
   last 6 seconds. Time is the video's media time.
3. While recording, it takes the place of the "ms / fps" note in the bottom card. That note
   is for developers: show it only in dev builds. The card must not change height when
   recording starts, and nothing may overlap at 360x640.
4. The canvas is decoration for screen readers: aria-hidden. The numbers beside it stay.
5. Test the part that maps samples to points.
Measure ms per frame with and without the curve and tell me both numbers. If the phone goes
over 10 ms a frame, draw every second frame. Run npm run typecheck, npm run lint, npm test
and npm run build -w apps/web. Tick C-8 only after the phone check. Do not commit, merge or
push: stop and tell me what changed.
```

### If time runs out

Cut in this order: C-8, B-8, then the length check in B-7. Never cut C-6 or C-7. Anything not on `main` by Dec 19, 14:00 stays off it.

---

## Finale (only if shortlisted, not before Dec 20, 18:00)

Order: pushed release, spring oscillation, printed marker, Kannada viva. Account A's limit may have reset by then. If not, B and C keep the file lists above.

**First, one small contracts change by C, merged before the others start.** Paste it only once both tracks have agreed to the change.

```
Read AGENTS.md and docs/PRD.md section 14. The team has agreed to this contracts change.
Add 'pushed_release' to MistakeId and 'kn' to Lang in packages/contracts. Fix every type
error that follows with real copy: en, hi, te and ta text for the new mistake, marked for
native review, and for 'kn' fall back to English until F-C1 lands. The app must not offer
Kannada yet. Change no rule. All checks green. Do not commit: stop and tell me.
```

Then these run side by side:

#### F-B1: Pushed release (Account B)

```
Read AGENTS.md and docs/PRD.md section 14. Work only in packages/physics/ and analysis/.
Find out whether a push can be seen from the bob's path alone, before anyone adds hand
tracking. A bob let go from rest should not swing higher on the far side than where it was
held; a pushed one should. Check that the samples still hold the moment before release.
Use labelled clips we film: 10 clean releases and 10 pushed ones. Report how many it gets
right and how many clean ones it flags, then propose one threshold and its place in the rule
order. Add the rule only if it flags at most 1 of the 10 clean clips. If it fails, write down
why, and only then plan hand tracking on the phone. Do not commit: stop and tell me.
```

#### F-B2: Spring oscillation (Account B, after F-B1)

```
Read AGENTS.md and docs/PRD.md section 14. Work only in packages/physics/ and analysis/.
Add analyseSpring(samples, massKg): the period from the bob's up and down movement about its
resting height, then k = 4 pi^2 m / T^2. Reuse period.ts. Say in a comment what ignoring the
spring's own mass does to k. Checks: bob lost, too few swings, sideways swing. Test first, on
computed samples. Do not touch analyseRun. Do not commit: stop and tell me.
```

#### F-C1: Kannada viva and voice (Account C)

```
Read AGENTS.md (copy rules) and docs/PRD.md section 14. Work only in packages/content/ and
packages/ai/. Add kn.ts with the full viva bank, the spoken feedback and the coach lines, and
kn-IN in speech.ts. Put "NEEDS NATIVE REVIEW" at the top: a Kannada speaker must check it
before any student or judge sees it. Extend the four-language tests to five. List for me the
places in apps/web that must offer Kannada. Do not commit: stop and tell me.
```

#### F-A1: Printed marker (Account A, or C if A has no usage left)

```
Read AGENTS.md and docs/PRD.md section 14. Work only in apps/web/src/tracking/ and a new
apps/web/src/marker/. Find one printed ArUco marker of known size, fixed beside the pivot,
once before the run and never during it. It gives the pivot and the scale, so the length is
measured to the bob's centre. Show the measured length and let the student change it. If no
marker is found, tapping and typing work as they do now. First compare writing a small
detector with adding a library: size, licence, offline use. Tell me before adding one. Report
the length error on 10 photos with a tape measure beside them. Do not commit: stop and tell me.
```

---

## Humans, today

1. **Build a homemade pendulum** (`docs/datasets.md`, first section). It removes the biggest risk.
2. Ask the mentor open question 5 in `docs/PRD.md`: is a demo on recorded footage acceptable?
3. Line up Hindi, Telugu and Tamil reviewers for C-2 tonight.
