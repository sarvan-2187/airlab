# AirLab: project context

AirLab turns a phone into a physics practical instructor. The student sets up a real experiment, the phone watches it through the camera, explains why the result is off, corrects it, and runs a viva on the exact mistake the student made. Everything runs on the phone, offline, with no server.

Tagline: **Your phone watches, measures and teaches.**
Core idea: **AI sees, physics judges, AI teaches.**

---

## 1. Event and deadlines

| Item | Detail |
| --- | --- |
| Event | iQOO Builders Cup 2026, Round 2 (prototype round) |
| Track | Smart Education |
| Team | WeLoveIQOO |
| Prototype round | Dec 16 to Dec 20, 2026 |
| Portal deadline | Dec 20, 23:59 IST |
| Our internal deadline | Dec 20, 18:00 IST (code freeze 12:00) |
| Top 15 announced | Dec 22 |
| Grand finale | Dec 26 to 27, Bengaluru |
| Support | USD 50 AI credits per team, one mentor |

Five links are submitted from the portal by the team lead:

1. **Prototype:** live web link (Vercel) plus the same app as a signed APK on a GitHub Release
2. **Demo video:** 2 to 3 minutes
3. **Team video:** 60 to 120 seconds
4. **Code repository:** public GitHub repo
5. **Pitch deck**

---

## 2. Problem

- In Indian schools, one teacher usually supervises a full lab during physics practicals, so nobody watches each group's technique.
- When a result comes out wrong, students don't know whether the cause was technique, measurement or the theory. Many copy a "correct" value from a friend.
- Practicals carry real marks: the CBSE Class 11 physics practical is worth 30 marks, including the practical record and the viva.
- Help is usually in English only.

Existing apps (for example phyphox) turn the phone into a measuring instrument using its own sensors. None of them watch the student's real apparatus, diagnose technique, correct the result and test understanding.

**Positioning line:** phyphox turns the phone into the instrument. AirLab turns the phone into the examiner.

## 3. Users

- **Primary:** Class 11 and 12 science students, especially in crowded or under-equipped labs, and students doing practicals at home.
- **Secondary:** teachers who cannot watch every group; one phone on a projector can run a class demo.
- Many schools ban phones in class, so the story is teacher-led demos and home practicals, not "every student's phone in class".

---

## 4. The learning loop

Observe → Detect → Explain → Correct → Reattempt → Assess

| Step | Who does it | Pendulum example |
| --- | --- | --- |
| Observe | On-device vision | Camera tracks the bob |
| Detect | Physics rules | Finds a 45° release |
| Explain | Physics model | The angle accounts for the low g |
| Correct | Physics model | Shows corrected g, about 9.8 m/s² |
| Reattempt | Student | Swings again below 10° |
| Assess | On-device LLM and question bank | Viva on why the period grew |

**The language model never decides what went wrong.** Detection, explanation and correction come from physics, so the AI cannot invent a cause.

---

## 5. Prototype scope (frozen for Dec 20)

One experiment, the simple pendulum, done properly end to end.

| Feature | Prototype (Dec 20) | Finale (Dec 22 to 25, only if shortlisted) |
| --- | --- | --- |
| Web link that runs on any phone, plus an Android APK | Yes | Yes |
| Works offline after the first visit | Yes | Yes |
| Live bob tracking with the phone camera | Yes | Yes |
| Pivot set by one tap on screen | Yes | ArUco marker finds it |
| String length | Typed in by the student | Measured from the ArUco marker |
| Period, g, large-angle correction | Yes | Yes |
| Mistake rules | Wide release, out of plane, too few swings, length suspect, bob lost | Add pushed release |
| Viva | Question bank in English, Hindi, Telugu, Tamil; LLM personalises | More questions |
| Spoken output | Browser speech: English plus Hindi, Telugu or Tamil | All four |
| Practical record | Screen built from the student's run | Export as PDF |
| Coach before release (added Dec 17) | Angle arc turns red above 10°, and the phone says "bring it lower" in the student's language | Yes |
| Before and after card (added Dec 17) | First run and retry side by side, with "You fixed it" only when the rules agree | Yes |
| L–T² graph (added Dec 17) | 3 or more lengths: g from the slope, second's pendulum length, length check from the intercept | Yes |
| Live angle curve and working (added Dec 17) | The curve draws during the swing; T and g are worked out step by step in the record | Yes |
| On-device AI tiers | Lite and Basic; Full if stable | Full on the iQOO 16 |
| Analyse a recorded video | Stretch goal | Yes |
| Hand tracking (pushed release) | No | Yes |
| Second experiment | No | Spring oscillation (reuses the bob tracker); speed of sound or free fall later |

The four rows marked "added Dec 17" joined the prototype that day. Requirements are in `docs/PRD.md` section 6.7, prompts in `docs/prompts-3-accounts.md`. Nothing else joins the prototype column.

**Dec 19, mentor direction.** The mentor asked us to grow AirLab from 2 to about 10 experiments (list and owners in `docs/prompts/experiment-standard.md`), with demo mode and the professor reel for each, plus agentic features and a chat panel. The experiment platform landed the same day (`docs/experiment-platform.md`): every experiment registers itself and shows as Coming soon until it passes the ship gate. Only experiments that pass the gate join the prototype; the rest stay Coming soon at the freeze.

**Out of scope, no debate:** teacher dashboard, accounts, cloud sync, any backend server, analytics.

**Rule for new ideas:** anything not in the prototype column goes into `docs/FINALE.md`. It is not built before Dec 20.

---

## 6. How one run works

1. **Setup.** The student opens the link (or the APK), types the string length in metres, picks a language (English, Hindi, Telugu or Tamil), and props the phone about 1.5 m away, facing the swing square-on.
2. **Calibrate.** On the live preview the student taps the pivot, then taps the bob once. The app samples the bob's colour (HSV) at that tap, so any tape colour works.
3. **Track.** The browser streams the back camera at 30 fps. Each frame is drawn onto a 320×240 canvas. The app keeps pixels near the sampled colour and takes the centre of the largest patch near the last position as the bob.
4. **Angle series.** For each frame: the frame's own timestamp, the angle from vertical, θ = atan2(x − pivotX, y − pivotY), and the pixel distance from pivot to bob.
5. **Record.** The student presses Start and releases the bob. The app records until 10 full swings or 30 seconds, whichever comes first, with the screen kept awake.
6. **Analyse.** Zero crossings of θ, interpolated between frames, give the period T averaged over full swings. The release angle θ₀ is the largest |θ| in the first two half-swings.
7. **Physics.** Measured g, the large-angle correction factor, corrected g.
8. **Rules.** Five checks turn the numbers into a list of mistakes, each with its own figure.
9. **Explain.** A template fills in the numbers ("Your 45° release explains a 7.5% low g"). The on-device LLM (if available) rewrites it in plain language. If it is slow or missing, the template text is shown as it is.
10. **Viva.** The app picks a question for the main mistake from the question bank in the chosen language, speaks it, and shows three answer options.
11. **Record.** A practical record screen: aim, apparatus, observation table (L, T, θ₀, measured g, corrected g), result, and an empty interpretation box the student fills in.

Time every frame with `requestVideoFrameCallback` media time, never `Date.now()`.

---

## 7. Physics

All physics is deterministic, pure and unit-tested.

```
g_measured  = 4π² L / T²
g_corrected = g_measured / AGM(1, cos(θ₀ / 2))²
```

AGM loop: start with a = 1, b = cos(θ₀/2); repeat a, b = (a + b)/2, √(ab) five times.

Reference values (ideal pendulum, true g = 9.81 m/s², small-angle formula):

| Release angle | g from the small-angle formula (m/s²) | AGM² |
| --- | --- | --- |
| 5° | 9.80 | 0.999 |
| 10° | 9.77 | 0.996 |
| 15° | 9.73 | 0.991 |
| 30° | 9.48 | 0.966 |
| 45° | 9.07 | 0.925 |
| 60° | 8.52 | 0.868 |

- The bias grows gradually; there is no sudden cutoff at any angle.
- The swing shrinks over 10 cycles: use the average of each cycle's peak angle as θ₀ in the correction.
- Local reference g for Chennai: about 9.78 m/s².
- At L = 1.0 m, one full swing takes about 2.0 s; at 0.5 m, about 1.4 s.

## 8. Mistake rules

Run in this order. The first one that fires is the **main mistake** used for the explanation and the viva.

| Rule id | Signal | Fires when | What the student hears |
| --- | --- | --- | --- |
| `bob_lost` | Share of frames with no bob found | Over 10% | Use brighter light and a plain wall behind the bob |
| `too_few` | Complete cycles tracked | Fewer than 5 | Let it swing for 10 full swings before stopping |
| `out_of_plane` | (max − min) / mean of pivot-to-bob pixel distance | Over 5% + 0.4 × (1 − cos θ₀): 5% near vertical, 7.4% at 20° | The bob is circling, or the phone is not square to the swing |
| `wide_release` | Release angle θ₀ | Over 10° (strong above 20°) | Your release angle explains X% of the low g; release below 10° |
| `length_suspect` | Corrected g with no other mistake | Outside 9.4 to 10.2 m/s² | Measure the string to the centre of the bob |

The 5% and 10% thresholds are tuned on the labelled clips on Dec 19. The physics formulas are not tuned.

On Dec 17 the team agreed to let the `out_of_plane` limit grow with the swing: real in-plane swings in the IRIS footage spread up to 9.4% at 50°, which a flat 5% called out of plane on 16 of 80 runs.

---

## 9. On-device AI tiers

The app checks the phone's browser on first launch, runs a short speed test, and picks a tier. The choice is saved and shown as a chip (AI: Full, Lite or Basic). The student can switch it in settings.

| Tier | Picked when | Model | What the student gets |
| --- | --- | --- | --- |
| Full | WebGPU available, `navigator.deviceMemory` reports 8, speed test passes | Gemma 4 E2B, web build (about 2 GB) | Explanations and viva wording generated live, including Hindi, Telugu and Tamil if testing shows they read well |
| Lite | WebGPU available, Full not picked or failed to load | Gemma 3 1B, web build | Explanations rewritten in English; Hindi, Telugu and Tamil from the question bank |
| Basic | No WebGPU | None | Templates and the question bank; everything else unchanged |

- Check: `navigator.gpu` and `requestAdapter()`, `navigator.deviceMemory` (Chrome reports at most 8), then generate about 30 tokens.
- If slower than about 8 tokens per second, or the model fails to load, drop one tier and remember it.
- Ask before any 2 GB download.
- Runtime: MediaPipe LLM Inference for web (`@mediapipe/tasks-genai`) on WebGPU. It is in maintenance mode; LiteRT-LM's JavaScript API is the later migration path, not a prototype task.
- Model files are hosted in the team's own public Hugging Face repo, with the model's licence and terms included, downloaded once and cached in the browser.
- **Build order:** Lite and Basic by Dec 18, tier check on Dec 19, Full only if Lite is stable.

## 10. Languages and viva

- UI and explanations: English. Viva and spoken feedback: English, Hindi, Telugu, Tamil.
- The question bank is written and checked by a team member (a Telugu speaker checks Telugu, a Tamil speaker checks Tamil).
- At least 5 questions for `wide_release` and 2 for each other rule, in all four languages, each with three answer options and one correct.
- Speech: Web Speech API (`speechSynthesis`) with `hi-IN`, `te-IN` and `ta-IN` voices. If a voice is missing, show the text on screen.

---

## 11. Tech stack and constraints

| Layer | Choice |
| --- | --- |
| App | Vite, React, TypeScript (strict) |
| Camera | `getUserMedia`, back camera, 640×480, processed at 320×240 on a canvas |
| Frame timing | `requestVideoFrameCallback` |
| Tracking | Own HSV threshold and centroid; Web Worker only if the UI lags |
| Physics | TypeScript module with Vitest tests |
| Reference and tests | Python with OpenCV and NumPy in `analysis/` |
| Language model | `@mediapipe/tasks-genai`, WebGPU, tiered |
| Voice | Web Speech API |
| Offline | Service worker (`vite-plugin-pwa`), Screen Wake Lock |
| Storage | IndexedDB |
| Hosting | Vercel, static files, HTTPS |
| APK | Capacitor Android, same build |

**Hard constraints:**
- No backend server, no API keys, no analytics. Camera frames never leave the phone.
- The internet is used only to load the app and the model file the first time.
- The camera needs HTTPS (Vercel in production; a local HTTPS dev server on the LAN for phone testing).
- The app must work in airplane mode after the first visit.

## 12. Devices

| Phone | Chip | GPU | RAM | Role |
| --- | --- | --- | --- | --- |
| OPPO K13 Turbo Pro | Snapdragon 8s Gen 4 | Adreno 825 | 12 GB | Main test phone; Full-tier test device |
| iQOO 16 | Snapdragon 8 Elite Extreme Gen 6 | Adreno 850 | 12 or 16 GB | Likely finale phone; not available before Dec 20 |

## 13. Homemade pendulum

About 1 m of string; a compact bob (lemon, small ball, padlock) wrapped in matte orange or green tape; hung from a door frame or curtain rod in front of a plain wall; good light, no fan. Measure the length from the hanging point to the centre of the bob.

---

## 14. Testing and metrics

26 labelled clips, filmed on Dec 17 with the same phone at 30 fps:

| Group | Clips | How |
| --- | --- | --- |
| Clean | 8 | Release about 5° and 10°, lengths about 0.5 m and 1.0 m, two takes each |
| Wide release | 6 | About 20°, 30°, 45° at both lengths |
| Out of plane | 6 | Four with the bob circling, two with the phone turned about 30° |
| Too few swings | 3 | Stop the bob after 3 swings |
| Bob lost | 3 | Dim light or busy background |
| Length suspect | 4 | Reuse four clean clips with a length typed 10 cm too long |

`analysis/labels.csv` columns: `clip, length_m, release_deg, mistake, notes` (mistake is one of `none, wide_release, out_of_plane, too_few, bob_lost, length_suspect`).

Metrics reported in the README and deck:
1. **g accuracy:** median absolute error of corrected g against 9.78 m/s² on clean and wide-release clips, shown next to the uncorrected error.
2. **Mistake detection:** share of clips where the main mistake matches the label, plus false alarms on clean clips.

External check on footage we did not film: the Morpheus real-world physics videos (Hugging Face, physics-from-video/morpheus-real-world), rigid pendulum runs from different starting angles. Licence checked before use; clips never committed. Because it is a rigid pendulum with unknown length, it validates tracking, release-angle measurement and the large-angle correction (the corrected period should be the same for every clip of the same pendulum), not g itself.

Pitch line: "On [N] runs, corrected g landed within [X]% of the local value, and AirLab named the right mistake in [A] of [B] runs."

## 15. Demo (about 2:30)

1. Pendulum in a room, then the title: "Her g came out low. Nobody told her why."
2. Type the length, tap the pivot, tap the bob.
3. Release at about 45°: live overlay, swing count, low g, mistake card, corrected g.
4. Release below 10°: g close to the local value.
5. Viva spoken in Tamil, Telugu or Hindi: question, three options, tap, feedback.
6. Practical record from this run.
7. Airplane mode on, accuracy figure, end card: "Runs fully on the phone. Team WeLoveIQOO."

Use real numbers from the run, never the script's.

---

## 16. Glossary

- **Bob:** the weight at the end of the pendulum string.
- **Pivot:** the point the string hangs from.
- **Period (T):** time for one full swing, there and back.
- **Release angle (θ₀):** the angle from vertical when the bob is let go.
- **Viva:** short oral questions a teacher asks about the experiment.
- **Practical record:** the student's written record of an experiment (aim, apparatus, observations, result).
- **AGM:** arithmetic-geometric mean; gives the exact large-angle correction.

## 17. Open questions (ask the mentor)

1. Is a web link plus an APK acceptable as the prototype link?
2. Does the demo have to be filmed on an iQOO phone?
3. Is on-device AI weighted in Round 2 scoring?
4. Is a public repo required, or does a private repo shared with evaluators count?
5. What makes a prototype stand out in the top 15 review?
