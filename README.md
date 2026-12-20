<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/airlab-logo-white.svg">
    <img src="docs/brand/airlab-logo.svg" alt="AirLab" height="56">
  </picture>
</p>

<p align="center">
  <b>Your phone watches, measures and teaches.</b><br>
  A physics practical instructor that runs fully on the phone.
</p>

<p align="center">
  <a href="https://www.air-lab.xyz"><img alt="Open the web app" src="https://img.shields.io/badge/Open%20the%20app-air--lab.xyz-2748a7?style=for-the-badge"></a>
  <a href="https://github.com/sarvan-2187/airlab/releases/latest"><img alt="Download the Android APK" src="https://img.shields.io/badge/Android-APK-1d6b45?style=for-the-badge"></a>
</p>

<p align="center">
  <img alt="9 NCERT practicals" src="https://img.shields.io/badge/NCERT%20practicals-9-555">
  <img alt="Works offline" src="https://img.shields.io/badge/works-offline-555">
  <img alt="No server" src="https://img.shields.io/badge/server-none-555">
  <img alt="On-device AI" src="https://img.shields.io/badge/AI-on%20device-555">
  <img alt="Languages: en, hi, te, ta, kn" src="https://img.shields.io/badge/languages-en%20%7C%20hi%20%7C%20te%20%7C%20ta%20%7C%20kn-555">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-555"></a>
</p>

<p align="center">
  <img src="docs/media/airlab-iris-45.gif" width="300" alt="AirLab tracking a real pendulum released at about 49 degrees, counting ten swings, then showing measured g 8.88 and corrected g 9.34 with the main mistake: wide release">
  <br>
  <sub>AirLab's tracker on real lab footage (IRIS dataset). Every number is computed from this video.</sub>
</p>

## Contents

- [Why AirLab](#why-airlab)
- [Try it in one minute](#try-it-in-one-minute)
- [Tour of the app](#tour-of-the-app)
- [Experiments](#experiments)
- [What every practical gets](#what-every-practical-gets)
- [How it works](#how-it-works)
- [Privacy and offline use](#privacy-and-offline-use)
- [Does it work?](#does-it-work)
- [Tech stack](#tech-stack)
- [Run it locally](#run-it-locally)
- [Build the Android APK](#build-the-android-apk)
- [Project structure](#project-structure)
- [Team](#team)
- [Credits](#credits)
- [License](#license)

## Why AirLab

One teacher watches a whole physics lab. When a student's g comes out at 9.1 instead of 9.8, nobody tells them why, so many copy a friend's value. The CBSE practical is worth 30 marks.

**phyphox turns the phone into the instrument. AirLab turns it into the examiner.** It watches the student's own experiment, finds the mistake, corrects the result and tests them on it, in their language.

## Try it in one minute

| Way | Steps |
| --- | --- |
| **In the browser** | Open **[air-lab.xyz](https://www.air-lab.xyz)** in Chrome on an Android phone. It also opens on a laptop. |
| **As an Android app** | Download the APK from the [latest release](https://github.com/sarvan-2187/airlab/releases/latest), open it, and allow installs from your browser if Android asks. |
| **With no apparatus** | On the Lab screen, pick an experiment and tap **No apparatus? Try the demo**. Every feature works on the simulated experiment. |
| **With a real pendulum** | About 1 m of thread, a bob wrapped in orange or green tape, and a plain wall behind it. Type the length to the centre of the bob, tap **Find pivot and bob**, press **Start** and let go below 10°. |

After the first visit the web app works in airplane mode. The camera and microphone are only used while an experiment runs.

## Tour of the app

Every clip below is the current app, recorded on an Android phone in dark mode and sped up. Click a clip to open it full size.

### 1. Getting started

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/onboarding.gif" width="280" alt="First open">
      <br>
      <b>First open</b>
      <br>
      <sub>Pick your language and meet your professor, choose System, Light or Dark and Simple or Detailed, then set the spoken coach, the swing click and vibration.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/lab-home.gif" width="280" alt="The Lab home">
      <br>
      <b>The Lab home</b>
      <br>
      <sub>The 9 ready experiments first, then every Class 11 and 12 practical in the NCERT kit manual's order. Three tabs: Lab, Runs and Graph.</sub>
    </td>
  </tr>
</table>

### 2. A full practical: the pendulum

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/pendulum-live.gif" width="280" alt="Run it with Lab Coach">
      <br>
      <b>Run it with Lab Coach</b>
      <br>
      <sub>Released at 30° on purpose. AirLab finds the pivot and bob and tracks 30 times a second, then Prof asks for a redo below 10°. The bad trial stays in the history.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/result-working.gif" width="280" alt="Result and Play the working">
      <br>
      <b>Result and Play the working</b>
      <br>
      <sub>Corrected g with its uncertainty, every step of the sum, then a reel where Prof reads each step aloud with the run's own numbers.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/ideal-pendulum.gif" width="280" alt="You and the ideal pendulum">
      <br>
      <b>You and the ideal pendulum</b>
      <br>
      <sub>Your bob beside a perfect pendulum of the same length. On a wide swing, yours falls behind.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/viva-record.gif" width="280" alt="Viva and practical record">
      <br>
      <b>Viva and practical record</b>
      <br>
      <sub>The viva starts with your own mistake, with a reason after every answer. The record fills itself: aim, apparatus, readings, working and result.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/graph.gif" width="280" alt="The Graph tab">
      <br>
      <b>The Graph tab</b>
      <br>
      <sub>L–T² from your own runs at 3 or more lengths, or T² against mass for the spring. No runs yet? Tap Show an example.</sub>
    </td>
    <td width="50%"></td>
  </tr>
</table>

### 3. More experiments

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/sonometer.gif" width="280" alt="Sonometer">
      <br>
      <b>Sonometer</b>
      <br>
      <sub>The phone listens instead of a tuning fork. An overtone made on purpose is marked red and left out of the mean.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/resonance-viscosity.gif" width="280" alt="Resonance tube and viscosity">
      <br>
      <b>Resonance tube and viscosity</b>
      <br>
      <sub>The phone plays a tone and hears the loud points. Then a ball falls through glycerine and the camera times its steady speed.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/ohms-law.gif" width="280" alt="Ohm&#x27;s law">
      <br>
      <b>Ohm's law</b>
      <br>
      <sub>Type V and I as you read the meters. The graph draws itself, and a reading off the line is flagged while the circuit is still connected.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/tangent-galvanometer.gif" width="280" alt="Tangent galvanometer">
      <br>
      <b>Tangent galvanometer</b>
      <br>
      <sub>The camera follows the compass needle and finds the Earth's horizontal field, with the expected value for 17 Indian cities.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/instruments.gif" width="280" alt="Vernier calipers and screw gauge">
      <br>
      <b>Vernier calipers and screw gauge</b>
      <br>
      <sub>Practise on a drawn or 3D instrument. Check my answer marks the least count, each scale and the zero error sign.</sub>
    </td>
    <td width="50%"></td>
  </tr>
</table>

### 4. Ask, languages and offline

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/ask-airlab.gif" width="280" alt="Ask AirLab">
      <br>
      <b>Ask AirLab</b>
      <br>
      <sub>Why is my g low? The answer is built from your own run, in your language, and works offline with no AI model.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/language.gif" width="280" alt="Your language">
      <br>
      <b>Your language</b>
      <br>
      <sub>Switch the language and everything spoken follows: the viva, the coach, Play the working and the record. Each professor has their own voice.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/ai-levels.gif" width="280" alt="AI level">
      <br>
      <b>AI level</b>
      <br>
      <sub>Basic needs no download. Lite and Full are one-time downloads that only reword the explanation; the physics engine gives every number.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/offline.gif" width="280" alt="Airplane mode">
      <br>
      <b>Airplane mode</b>
      <br>
      <sub>With airplane mode on, the demos still run. No server, no login, and camera frames never leave the phone.</sub>
    </td>
  </tr>
</table>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/professors-dark.png">
  <img src="docs/media/professors-light.png" alt="The same step of Play the working, Measured g, in five languages, each with its own professor: Prof. Ira in English, Prof. Arjun in Hindi, Prof. Lasya in Telugu, Prof. Kathir in Tamil and Prof. Nila in Kannada, with the subtitle in that language">
</picture>

<p align="center"><sub>One professor per language: Ira (English), Arjun (Hindi), Lasya (Telugu), Kathir (Tamil) and Nila (Kannada). The numbers come from the run; the art never holds a figure.</sub></p>

## Experiments

Nine practicals are ready on the Lab home. "Demo tested" means the experiment has been checked in demo mode and on recorded or synthetic data, but not yet with real lab apparatus.

| Experiment | Class | Finds | How the phone reads it | Status |
| --- | --- | --- | --- | --- |
| Simple pendulum | 11 | g, with the large-angle correction | Camera tracks the bob | Tested on real lab footage (IRIS) |
| Spring (mass on a spring) | 11 | spring constant k | Camera tracks the mass | Tested on synthetic clips |
| Vernier calipers | 11 | length, with zero error | Drawn or 3D calliper to practise, then your own readings | Ready |
| Screw gauge | 11 | wire diameter and sheet thickness, with zero error | Drawn or 3D gauge to practise, then your own readings | Ready |
| Viscosity (falling ball) | 11 | viscosity η | Camera tracks a coloured ball past a ruler | Demo tested |
| Sonometer | 11 | frequency and n × ℓ | Microphone hears each pluck | Demo tested; heard 20 of 20 played plucks within 0.6 Hz on a vivo V29e |
| Resonance tube | 11 | speed of sound and end correction | Phone plays a tone and listens for the loud point | Demo tested |
| Ohm's law and resistivity | 12 | resistance and resistivity | Student types the V and I readings | Demo tested; typing tried on a phone |
| Tangent galvanometer | 12 | Earth's horizontal field B_H | Camera follows the needle tip, or typed angles | Demo tested; not yet on a real compass |

<details>
<summary><b>Pendulum and spring in detail</b></summary>

<br>

| | Pendulum | Spring |
| --- | --- | --- |
| Measures | g, from the period and the string length | k, from the period and the mass |
| Correction | Exact large-angle correction (AGM) | The spring's own mass counted |
| Mistakes it names | Bob lost, too few swings, out of plane, wide release, length suspect | Bob lost, too few cycles, too fast, swinging sideways |
| Graph | L–T²: g from the slope, the second's pendulum length, a check on the typed lengths | T²–m: k from the slope |

**Setting up**

- Pick the experiment and set the length (or mass) with − and +.
- The app looks for the pivot and the bob in the first frames; one tap on **Find pivot and bob** accepts them. Or tap the pivot, then the bob, by hand.
- Any tape colour works: the bob's colour is sampled where it is found or tapped.
- Setup checks before Start: light, bob found, plain background, phone held steady and release angle. They only warn; Start always works.
- The angle arc turns red above 10° and the phone says "bring it lower" in the student's language.

**While it swings**

- Live tracking at 30 fps, timed by each camera frame, with the screen kept awake.
- A live swing curve of the last 8 seconds with the ±10° band.
- A tracking dot that is green, amber or red by how many recent frames found the bob. If the bob is lost, a red banner says so and the curve shows a gap instead of a guess.
- A tick (sound and buzz) for every full swing. It stops on its own after 10 swings or 30 seconds.
- An optional pushed-release check, off by default in Settings.

</details>

<details>
<summary><b>Sonometer</b></summary>

<br>

- **The phone listens instead of a tuning fork.** Pluck the wire at 5 or 6 lengths. The app finds each note from the microphone and checks that n × ℓ stays constant.
- **Works at home** with a steel guitar string, two pencils, a box and a full water bottle.
- **Mistakes it names:** pitch unclear, too few lengths, overtone, length misread, lengths too close together, tension changing.
- **Compare with theory:** give the hung mass and the wire's mass per metre, and it works out ½√(T/m).
- **The sound stays on the phone.** It is measured in memory and never saved or sent.

</details>

<details>
<summary><b>Resonance tube</b></summary>

<br>

- **The phone replaces the tuning fork.** It plays one tone over the tube, follows how loud that tone is, and marks the loud point as the water moves. A real fork works too.
- **Finds** the speed of sound from two loud points, with its uncertainty, next to the expected speed at the room's temperature, and the end correction.
- **Mistakes it names:** tone too faint, only one loud point, a loud point skipped, a length misread, a speed that does not match.

</details>

<details>
<summary><b>Ohm's law and resistivity</b></summary>

<br>

- **The student reads the meters and types V and I.** The app draws V against I as the readings come in and checks each one.
- **Finds** the resistance from the slope, the resistance per metre, and the resistivity with its uncertainty, next to the book value for nichrome, constantan, manganin or copper.
- **Catches a slip while the circuit is still connected:** a reading far from the line is marked at once.
- **Mistakes it names:** too few readings, currents too close together, one reading misread, a line that misses zero, a wire that warmed up, resistivity far from the book value.

</details>

<details>
<summary><b>Tangent galvanometer, viscosity, vernier calipers and screw gauge</b></summary>

<br>

- **Tangent galvanometer:** the reduction factor K, the field in μT, the graph of I against tan θ, and the expected field for 17 Indian cities. Mistakes it names: needle hard to see, coil not in the magnetic meridian, angle outside 30° to 60°, zero moved, too few currents, field far from the usual value.
- **Viscosity:** the viscosity with its spread over three drops, the distance and time graph with the steady part marked, and the table value for glycerine and castor oil. Mistakes it names: ball lost, timed too near the surface, fall too fast for Stokes' law, jar too narrow, too few drops, readings that vary.
- **Vernier calipers:** practise on a drawn calliper or a 3D one, with a sphere and a cylinder. Drag the jaw, read the zero error, then check your own readings: corrected readings, mean, viva and practical record.
- **Screw gauge:** the same two modes, with a 3D gauge for a wire and a sheet, and a buzz from the ratchet.

</details>

## What every practical gets

- **Lab Coach.** One guide, the professor for the student's language, runs the whole practical. After each trial the coach says what it decided ("I am asking you to repeat trial 1") with the figure behind it. A wide release is kept in the trial history and repeated; clean trials go straight into the observation table.
- **A result you can check.** The corrected result with its uncertainty, the main mistake with its own figure, and what to do next time.
- **Every number, worked out.** The whole sum, step by step, with the run's own figures. **Play the working** turns it into a short reel that the phone reads aloud.
- **Viva on the student's own mistake.** Three options and a reason after each answer, spoken aloud.
- **Practical record.** Aim, apparatus, observation table, working, result, precautions and an interpretation box. **Print or save as PDF.**
- **Ask AirLab.** Questions like "Why is my g low?" or "Open the viva", typed or spoken, answered from the run's own numbers.
- **Five languages.** The viva, the spoken working, the record and Ask AirLab follow the student's language: English, Hindi, Telugu, Tamil or Kannada. The rest of the app is in English.

<details>
<summary><b>Lab Coach in detail</b></summary>

<br>

To see it: choose **Pendulum → Try the demo**, set **Release angle** to **30°** and tap **Start demo**. Lab Coach runs in every practical; there is no switch to find.

A **trial** is one attempt. A **reading** is a trial that counts towards the result.

| Action | What the student sees |
| --- | --- |
| `judge_trial` | After every attempt, the physics engine checks the motion, calculates the result and finds mistakes. |
| `ask_redo` | **Repeat this trial** explains the first problem and how to fix it. The bad trial stays in **Trial history**. |
| `log_reading` | A clean trial goes straight into the observation table. |
| `ask_reading` | **Take another reading** returns to the experiment. |
| `start_viva` | **Start the viva** opens questions about mistakes from the whole session, then general questions. |

After three accepted readings, AirLab divides the standard error of the mean by the mean. At 1% or less it recommends the viva; above 1% it asks for another reading. The sixth trial ends the loop. **Do it my way** on a decision card leaves early.

The other seven practicals build one table of readings. Each time the student looks at the result, the engine runs its mistake rules and the coach picks one step: take a reading again, check the setup, add a reading, or start the viva.

| Experiment | Takes a reading again | Checks the setup | Asks for more | Moves on when |
| --- | --- | --- | --- | --- |
| Sonometer | unclear pitch, octave jump, length off the line | tension drifted | fewer than 5 lengths, narrow range | error of nl ≤ 2% |
| Resonance tube | tone not heard, wrong loud point | end correction odd, v far from book | only one loud point, fewer than 4 lengths | error of v ≤ 2% |
| Viscosity | ball lost by the tracker | not at steady speed, falling too fast, jar too narrow | fewer than 3 balls, balls disagree | error of η ≤ 5% |
| Vernier calipers | zero error sign, least count, main scale, vernier line, no zero correction | none | fewer than 3 readings | scatter within one least count |
| Screw gauge | zero error sign, least count, PSR, CSR, no zero correction | none | fewer than 3 readings | scatter within one least count |
| Ohm's law | reading off the line | wire heating, line misses the origin, resistivity far from book | fewer than 5 readings, narrow range | error of R ≤ 3% |
| Tangent galvanometer | needle lost, angle outside 30° to 60° | not in the meridian, zero drifted, B_H far from book | fewer than 3 readings | error of K ≤ 3% |

**What does AI decide?** The coach uses offline rules and shows **Rules** on the card. The engine always judges the trial and calculates the result. The optional on-device model may only pick an action the engine allows and word the advice; the app checks its reply and falls back to the rule if anything is wrong.

Code: [decision rules](packages/physics/src/labCoach.ts) · [session and viva](apps/web/src/labCoach/session.ts) · [model checks](packages/ai/src/agent/labCoach.ts) · [test plan](docs/plans/lab-coach.md)

</details>

<details>
<summary><b>The working, step by step</b></summary>

<br>

The result shows the whole sum with the run's own figures:

```text
1. Time for the full swings   10 × T = 20.846 s
2. Period                     T = 20.846 s ÷ 10 = 2.0846 s
3. Period squared             T² = 2.0846² = 4.3455 s²
4. Measured g                 g = 4π²L / T² = 4 × 9.8696 × 1.000 m ÷ 4.3455 s² = 9.085 m/s²
5. Angle correction           θ₀ = 43.5°, so θ₀/2 = 21.7°
                              cos(θ₀/2) = 0.9290
                              AGM(1, 0.9290) = 0.96416
                              AGM² = 0.96416² = 0.9296
6. Corrected g                g = 9.085 ÷ 0.9296 = 9.77 m/s²
7. Gap from 9.78 m/s²         |9.77 − 9.78| ÷ 9.78 × 100 = 0.1%
```

**Play the working** replays the camera's own track of the bob, then shows each step with a subtitle while the phone speaks it. The spoken lines are filled from the run's numbers, so nothing can be made up.

</details>

<details>
<summary><b>Ask AirLab</b></summary>

<br>

- **The lab rules answer, not a model.** A rule-based router matches the question to one of eight intents. The answer is built from the run's own numbers and the experiment's facts, so it works the same on every phone, offline.
- **It answers in the student's language** and Read aloud speaks it.
- **It can do things, with Undo.** "Start the demo" or "Open the viva" opens the screen at once. It never starts the camera, deletes a run or changes a result.
- **Ask by voice.** The microphone button records up to 8 s and turns it into text on the phone with Whisper tiny (about 50 MB, downloaded once after the student says yes). The audio never leaves the phone.

</details>

## How it works

```mermaid
flowchart LR
    subgraph sees ["AI sees"]
        direction TB
        A["Camera, 30 fps"] --> B["Track the bob by its colour"] --> C["Angle of every frame"]
    end
    subgraph judges ["Physics judges"]
        direction TB
        D["Period and g"] --> E["Large-angle correction"] --> F["Mistake rules"]
    end
    subgraph teaches ["AI teaches"]
        direction TB
        G["Explanation with the student's numbers"] --> H["Viva in 5 languages"] --> I["Practical record"]
    end
    sees --> judges --> teaches
```

```text
g_measured  = 4π² L / T²
g_corrected = g_measured / AGM(1, cos(θ₀/2))²     exact large-angle correction
```

**The language model never decides.** Every number and every mistake comes from `packages/physics`. The model only rewords the explanation, and every AI feature has a written fallback.

### Mistake rules (pendulum)

Checked in this order. The first one that fires is the main mistake, and the explanation and viva are about it.

| Order | Rule | Fires when |
| --- | --- | --- |
| 1 | `bob_lost` | the bob is missing in over 10% of frames |
| 2 | `too_few` | fewer than 5 full swings |
| 3 | `out_of_plane` | the bob circles or the phone is not square to the swing |
| 4 | `wide_release` | released above 10° |
| 5 | `length_suspect` | g falls outside 9.4 to 10.2 m/s² |

### On-device AI tiers

```mermaid
flowchart LR
    S(["First launch"]) --> GPU{"WebGPU?"}
    GPU -- no --> B["Basic: templates and question bank"]
    GPU -- yes --> M{"8 GB and fast enough?"}
    M -- yes --> FULL["Full: Gemma 4 E2B, 2 GB"]
    M -- no --> R{"6 GB or more?"}
    R -- yes --> LITE["Lite: Gemma 3 1B, 700 MB"]
    R -- "2 to 5 GB" --> MINI["Lite on Mini: Gemma 3 270M, 280 MB"]
    FULL -. "slow or fails" .-> LITE
    MINI -. "slow or fails" .-> B
    LITE -. "slow or fails" .-> B
```

A short speed test on the phone picks the tier; a model has to reach about 8 tokens a second. The app asks before any download, and Basic needs no download at all. On the OPPO K13 Turbo Pro both Gemma models run at about 20 tokens a second ([details](docs/ai-results.md)).

## Privacy and offline use

- **No server, no login, no analytics.** The app is static files.
- **Camera frames and microphone audio never leave the phone.** They are processed in memory and never saved or sent.
- **Runs stay on the phone,** in the browser's own storage.
- **Offline after the first visit.** The app shell is cached by a service worker. AI models are optional one-time downloads, made only after the student says yes.

## Does it work?

| Source | What we checked | Result |
| --- | --- | --- |
| **Real lab footage** (IRIS, 80 runs) | Tracking | ≤ 0.1% of frames lost |
| | Angle correction | Raw g drifts 4.4% as the swing dies down; corrected g drifts 1.1% |
| | Mistake detection | Every 45° take flagged `wide_release` |
| **Synthetic clips** (20, known answers) | Main mistake | Right on 17 of 20 |
| **Spring, synthetic** (20 springs, k 8 to 30 N/m) | Spring constant k | Within 0.04% (median, worst 0.12%) with the spring's own mass counted; 4.7% off if it is ignored |
| **Phone** (Galaxy A55) | Tracking speed | 30 fps, 8.7 ms a frame |
| **Code** | Automated tests | Over 1,000 across physics, rules, every experiment, AI fallbacks and all five languages |

Details: [IRIS report](analysis/iris/report.md) · [synthetic results](analysis/README.md)

## Tech stack

| Part | Built with |
| --- | --- |
| App | React 19, TypeScript, Vite |
| Offline and install | PWA (vite-plugin-pwa, Workbox service worker) |
| Android app | Capacitor 6, with a small native speech plugin for Android's text to speech |
| Tracking | Colour-based tracking in TypeScript on camera frames; MediaPipe hand landmarks for the optional pushed-release check |
| Physics and rules | Plain TypeScript in `packages/physics`, tested with Vitest |
| On-device AI | Gemma 3 and Gemma 4 web builds through MediaPipe LLM Inference (WebGPU); Whisper tiny through Transformers.js for voice questions |
| Reference analysis | Python 3.11 in `analysis/` |
| Hosting | Vercel, static files only |

## Run it locally

**You need** Node.js 20.19 or newer (22 recommended), npm, and Git.

```bash
git clone https://github.com/sarvan-2187/airlab.git
cd airlab
npm ci                      # installs every workspace from the lockfile
npm run typecheck           # TypeScript in every package
npm run lint                # ESLint
npm test                    # Vitest in every package
npm run dev -w apps/web     # dev server at https://localhost:5173
```

The dev server uses HTTPS with a self-signed certificate, because the camera and WebGPU need a secure page. Your browser will warn once; choose **Advanced → Proceed**.

**On your phone:** run `npm run dev -w apps/web -- --host`, then open the `https://<your-computer's-IP>:5173` link it prints, on a phone on the same Wi-Fi.

**Production build:**

```bash
npm run build -w apps/web       # writes apps/web/dist
npm run preview -w apps/web     # serves that build at https://localhost:4173
```

> [!NOTE]
> On Windows, run npm from PowerShell, with a capital drive letter in the path (for example `S:\airlab`). From Git Bash, Vitest loads twice and fails.

<details>
<summary><b>Python reference and dataset checks</b></summary>

<br>

Needs Python 3.11.

```bash
cd analysis
pip install -r requirements.txt
python make_synthetic.py --mistakes && python run_clips.py
python iris/check.py && python iris/demo_gif.py     # needs the IRIS clips, see docs/datasets.md
```

</details>

## Build the Android APK

**You need** JDK 21 (Gradle 8.2 does not run on newer JDKs) and the Android SDK with platform 35 and build tools. Set `ANDROID_HOME`, or put `sdk.dir=<path>` in `apps/web/android/local.properties`.

```bash
npm run build -w apps/web
cd apps/web
npx cap sync android
cd android
./gradlew assembleDebug      # test build: app/build/outputs/apk/debug/app-debug.apk
./gradlew assembleRelease    # unsigned release: app/build/outputs/apk/release/app-release-unsigned.apk
```

Phones refuse an unsigned APK, so sign the release build with your own key:

```bash
zipalign -p -f 4 app-release-unsigned.apk aligned.apk
apksigner sign --ks <your-keystore.jks> --ks-key-alias <alias> --out airlab.apk aligned.apk
apksigner verify --print-certs airlab.apk
```

> [!WARNING]
> Never commit a keystore, its passwords or an APK. Every later update must be signed with the same key.

## Project structure

```text
airlab/
├── apps/
│   └── web/                 React PWA and the Android app (Capacitor)
│       ├── src/             screens, experiments, camera, tracking, Lab Coach
│       ├── public/          icons, professor art, link preview image
│       └── android/         Android project and the native speech plugin
├── packages/
│   ├── physics/             period, g, corrections, fits, mistake rules, coach rules
│   ├── ai/                  device tiers, on-device models, speech, voice questions
│   ├── content/             every word the student sees, viva in five languages
│   └── contracts/           shared types between the packages
├── analysis/                Python reference, synthetic clips, IRIS dataset checks
├── docs/                    product plan, design, brand, media, prompts
└── scripts/                 new-experiment scaffold
```

```mermaid
flowchart TB
    web["apps/web: React PWA and Android app"]
    physics["packages/physics: period, g, correction, rules"]
    ai["packages/ai: tiers, Gemma, speech"]
    content["packages/content: copy and viva in 5 languages"]
    contracts["packages/contracts: shared types"]
    analysis["analysis: Python reference and dataset checks"]

    web --> physics
    web --> ai
    web --> content
    physics --> contracts
    ai --> contracts
    content --> contracts
    analysis -. "fixtures" .-> physics
```

More: product scope in [CONTEXT.md](CONTEXT.md), how the team and its agents work in [AGENTS.md](AGENTS.md), and the experiment platform in [docs/experiment-platform.md](docs/experiment-platform.md).

## Team

**WeLoveIQOO**, for the iQOO Builders Cup 2026, Smart Education track.

- **Sarvan Kumar** ([@sarvan-2187](https://github.com/sarvan-2187))
- **Santhosh A**
- **Rohith Subramanian Nithyadevi**

## Credits

- **IRIS dataset:** Khanbayov, Barhdadi, Serpedin and Kurban, ECCV 2026 ([Hugging Face](https://huggingface.co/datasets/rasulkhanbayov/IRIS), [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)). The GIF at the top is cropped from `Pendulum/pendulum_45/01.mp4` with AirLab's overlay added; non-commercial use.
- **Models:** unmodified Google web builds, mirrored at [sarvan-2187/airlab-models](https://huggingface.co/sarvan-2187/airlab-models). Gemma 3 1B and Gemma 3 270M under the [Gemma Terms of Use](https://ai.google.dev/gemma/terms); Gemma 4 E2B under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0).
- **Voice questions:** [onnx-community/whisper-tiny](https://huggingface.co/onnx-community/whisper-tiny) (OpenAI Whisper, MIT), run with [Transformers.js](https://github.com/huggingface/transformers.js) (Apache 2.0).
- **Hand tracking:** Google's MediaPipe hand landmark model, under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0).
- **Professor art:** generated with OpenAI image generation on 19 December 2026 from the prompts in [docs/prompts-professor-assets.md](docs/prompts-professor-assets.md).

## License

AirLab's code is released under the [MIT License](LICENSE), © 2026 Team WeLoveIQOO. Third-party models, data and art keep their own licenses, listed under [Credits](#credits). The IRIS footage in the GIF at the top is for non-commercial use only.
