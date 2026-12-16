# AirLab prompts for Claude Code

Account A runs the App track (apps/web). Account B runs the Core track (packages/physics, packages/ai, packages/content, analysis). Run A0 and A1 tonight before Account B starts. After that, both accounts run their prompt for each day in parallel and merge to main at 14:00 and 22:00.

---

## Dec 16, tonight

### A0: Account A, planning (run first)

```
Read CONTEXT.md and AGENTS.md fully. Use the superpowers brainstorming skill, then its plan writing step.

The scope in CONTEXT.md section 5 is fixed: plan HOW to build it, not WHAT. Two Claude Code accounts work in parallel exactly as AGENTS.md "Two parallel tracks" defines: Account A owns apps/web, Account B owns packages/physics, packages/ai, packages/content and analysis. They meet only through packages/contracts and day-zero stubs.

Deadline Dec 20, 18:00 IST, code freeze 12:00. Now: Dec 16, 21:00. Test phone: OPPO K13 Turbo Pro, 12 GB, Chrome. No server.

Write docs/plan.md with two columns of tasks, Track A and Track B, by day (Dec 16 to 20). Each task fits one session, has a "done when" check, and never needs the other track to finish first. Mark the two daily merge points (14:00 and 22:00) and what each track must have merged by then. List risky unknowns with a test for each (camera fps in Chrome, Gemma load on the phone, Hindi, Telugu and Tamil voices, camera inside Capacitor) and a fallback. Include the design work with the taste skill, impeccable and the antislop skills, and the copy work with humanizer and antislop-copywriting.

New feature ideas go into docs/FINALE.md. Ask me if anything is unclear, then commit both files to main.
```

### A1: Account A, set up the repo (right after A0)

```
Read CONTEXT.md, AGENTS.md and docs/plan.md.

Create the monorepo exactly as AGENTS.md "Repo layout" shows, using npm workspaces:
1. Root package.json with workspaces and the root scripts (typecheck, test, lint), tsconfig.base.json (strict), .gitignore (node_modules, dist, analysis/clips, model files, .env, signing keys).
2. packages/contracts: run.ts, ai.ts, content.ts with the types from AGENTS.md word for word, plus mocks.ts with mockSamples() (a realistic 10-swing pendulum series at 30 fps), mockRunResult() (a 45 degree wide-release run) and mockExplainer.
3. packages/physics, packages/ai, packages/content: each with package.json, src/index.ts exporting the API from AGENTS.md "Package APIs" as stubs that return the mocks, and one passing test each. packages/ai also gets a playground/ Vite page with a "Load model" button and a "Speak" button that call the stubs.
4. apps/web: Vite + React + TypeScript with @vitejs/plugin-basic-ssl, importing the three packages through their index files, and one page /camera-test: back camera at 640x480 via getUserMedia, frames drawn to a 320x240 canvas with requestVideoFrameCallback, showing live fps, dropped frames and ms per frame.
5. Deploy apps/web to Vercel as a static site.

Done when: npm install, npm run typecheck and npm test pass from the root; /camera-test runs on my phone at about 30 fps; everything is committed to main. Give me the Vercel URL and tell Account B it can clone now. Then stop.
```

### B0: Account B, AI checks on the phone (after A1 is on main)

```
Read CONTEXT.md, AGENTS.md and docs/plan.md. You are Account B, the Core track. Work only in packages/ai and analysis.

Task: answer tonight's AI unknowns using packages/ai/playground on my phone (OPPO K13 Turbo Pro, 12 GB, Chrome over HTTPS).
1. Implement detectTier() for real: WebGPU check with navigator.gpu and requestAdapter(), navigator.deviceMemory, and a speed test of about 30 tokens. Cache the result.
2. In the playground, load Gemma 3 1B and Gemma 4 E2B (web builds) with @mediapipe/tasks-genai, from a URL I configure, and show: load time, time to first token, tokens per second, and whether the tab survived.
3. Add a prompt box so I can ask each model to explain a 45 degree pendulum release mistake in English, Hindi, Telugu and Tamil.
4. Implement speak() with speechSynthesis and list every available voice on the phone, with a test button for en-IN, hi-IN, te-IN and ta-IN.

Keep the stubs' signatures. Write the measured numbers into docs/ai-results.md. Commit on core/ai-playground and merge to main. Then stop.
```

---

## Dec 17

### A2: Account A, tracking and calibration

```
Read CONTEXT.md, AGENTS.md and docs/plan.md. You are Account A. Work only in apps/web.

Build the working core of a run, unstyled:
1. Setup screen: length in metres, language picker.
2. Live screen: tap the pivot, tap the bob to sample its HSV colour, then live tracking (HSV threshold and centroid of the largest patch near the last position, at 320x240), with a dot on the bob and a line to the pivot.
3. Start and Stop: collect Sample[] with requestVideoFrameCallback media time, keep the screen awake, stop after 10 swings or 30 seconds.
4. Pass the samples to analyseRun from @airlab/physics (still a stub) and show the RunResult raw on a Result screen.
5. A "Save samples as JSON" button, so Account B can test physics on real runs.

Meet the tracking budget in AGENTS.md (under 10 ms per frame). Done when a real pendulum is tracked on my phone with no lost bob in good light. Commit on app/tracking and merge to main by 22:00.
```

### B1: Account B, physics

```
Read CONTEXT.md, AGENTS.md and docs/plan.md. You are Account B. Work only in packages/physics and analysis.

Task 1, Python reference (analysis/run_clips.py): for each clip in analysis/clips/ with a per-clip JSON (pivot pixel position and bob HSV; define the format), track the bob at 320x240, compute the angle series, period from interpolated zero crossings, theta0 as the mean per-cycle peak, measured g, AGM-corrected g, and the five rules exactly as CONTEXT.md sections 7 and 8. Write results.csv (label vs detected main mistake), print the two metrics from CONTEXT.md section 14, and export fixtures to packages/physics/test/fixtures/. Before real clips exist, generate a synthetic pendulum video with OpenCV with known length, period and angle.

Task 2, TypeScript (packages/physics): replace the analyseRun stub with the real implementation, same signature. Pure functions. Vitest: AGM at 5, 10, 45, 60 degrees against the CONTEXT.md table, period from a synthetic sine, interpolation, each rule firing and not firing, rule order, fixtures matching Python within 0.5% for g.

Task 3, external check with Morpheus (analysis/morpheus/): first read the licence on https://huggingface.co/datasets/physics-from-video/morpheus-real-world and tell me if it allows this use; stop if it doesn't. Download only the holonomic (rigid rod) pendulum clips, keep them git-ignored, and write a per-clip calibration JSON for each. It is a rigid pendulum, so its length and g are unknown: do NOT check g. Check instead that (a) the tracker follows the bob with under 10% lost frames, (b) the measured release angle grows across clips in the same order as their starting angles, and (c) the corrected small-angle period, T multiplied by AGM(1, cos(theta0/2)), is nearly the same for every clip, because they are the same pendulum. Report the spread of the corrected period against the spread of the raw period in analysis/morpheus/report.md. If the dataset ships SAM2 trajectories, also report the pixel error between them and our tracker.

Also test analyseRun on any sample JSON Account A exports from the phone. Commit on core/physics, merge to main by 22:00, and show me the metrics.
```

---

## Dec 18

### A3: Account A, design and screens

```
Read CONTEXT.md, AGENTS.md and docs/plan.md. You are Account A. Work only in apps/web and docs/design.md.

1. Direction: use the taste skill first. AirLab is a phone-first physics lab instructor for Class 11 and 12 students in India, used beside a real pendulum, propped at arm's length in mixed classroom light. It should feel calm, precise and trustworthy, like a good lab instrument, not a game or a startup site. Write docs/design.md: palette with contrast ratios, type scale, spacing, components, and the states each screen needs.
2. Build: use impeccable to design the five screens (Setup, Live, Result, Viva, Record). The Live screen matters most: preview, bob dot, pivot line, swing count and live period, readable from 1.5 m.
3. Check: apply antislop (core) while building, then antislop-ui, antislop-layoutmobile and antislop-human on every screen: contrast, 48 px targets, focus, and the loading, empty and error states (camera denied, bob not found, model not loaded, voice missing).
4. Polish: run impeccable's critique and polish, fix what it finds, and show me before and after screenshots from the phone.

All text comes from @airlab/content keys. Commit per screen on app/design and merge to main by 22:00.
```

### B2: Account B, AI tiers, voice and copy

```
Read CONTEXT.md, AGENTS.md, docs/plan.md and docs/ai-results.md. You are Account B. Work only in packages/ai and packages/content.

1. packages/ai: make createExplainer real for the Lite tier (Gemma 3 1B) and the Basic tier (templates), with the Full tier (Gemma 4 E2B) behind the tier check only if docs/ai-results.md shows it loads and runs at 8 or more tokens per second. Every explain() resolves within 8 seconds or returns the template text. The prompt gives the model the RunResult numbers and the template sentence and asks it only to rewrite it in plain words; it must not add causes or numbers. Ask before any 2 GB download.
2. packages/content: use the humanizer and antislop-copywriting skills to write all UI strings (en.ts), the explanation template for each mistake rule with number slots, and the viva bank (at least 5 questions for wide_release and 2 for each other rule, three options, one correct, a one-line reason). Then hi.ts, te.ts and ta.ts for viva and spoken feedback, with "NEEDS NATIVE REVIEW" at the top.

Audience: a Class 11 student. Plain words, short sentences, numbers with units, no hype, no em dashes. Same function signatures as the stubs. Commit on core/ai and core/content and merge to main by 22:00.
```

---

## Dec 19

### A4: Account A, integration and APK

```
Read CONTEXT.md, AGENTS.md and docs/plan.md. You are Account A. Work only in apps/web.

1. Use the real packages end to end: analyseRun, detectTier with the AI chip (Full, Lite or Basic) and a manual switch in settings, the explainer, speak, the Viva screen from vivaFor, and the Record screen from the RunResult.
2. Offline: vite-plugin-pwa service worker and manifest. Confirm a second visit works in airplane mode.
3. Save runs and records to IndexedDB.
4. Capacitor Android build: check the camera works inside the APK and report whether WebGPU and the model work there. If they don't, the APK uses the Basic tier.
5. Ten full runs on my phone; fix the single worst failure.

Commit on app/integration, merge to main, and deploy to Vercel.
```

### B3: Account B, accuracy and README

```
Read CONTEXT.md, AGENTS.md and docs/plan.md. You are Account B. Work only in packages/physics, analysis and README.md.

1. Run analysis/run_clips.py over all labelled clips. Tune only the 5% and 10% thresholds to reduce wrong main mistakes, never the formulas. Update the fixtures and tests.
2. Report both metrics from CONTEXT.md section 14 and fill the pitch line with the real numbers.
3. Write README.md with the humanizer and antislop-copywriting skills: pitch and demo GIF placeholder, problem, how it works, architecture, results table, try it (live link), install the APK, run locally, AI model setup, team, licence.

Commit on core/results and merge to main.
```

---

## Dec 20, morning

### Both accounts: release

```
Read CONTEXT.md, AGENTS.md and docs/plan.md. Code freeze is 12:00.
Account A: final Vercel deploy, signed release APK on a GitHub Release with install steps, and test both on a second phone that never had the app, including a second visit in airplane mode.
Account B: final metrics in README.md, screenshots and the demo GIF in the repo's docs/, make the repo public, and open the live link, the APK release and the README in an incognito window.
Fix only bugs that break the demo. Anything else goes into docs/FINALE.md.
```
