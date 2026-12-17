# Prompts for three Claude accounts (Dec 17 to Dec 20)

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

## Humans, today

1. **Build a homemade pendulum** (`docs/datasets.md`, first section). It removes the biggest risk.
2. Ask the mentor open question 5 in `docs/PRD.md`: is a demo on recorded footage acceptable?
3. Line up Hindi, Telugu and Tamil reviewers for C-2 tonight.
