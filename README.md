<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/airlab-logo-white.svg">
    <img src="docs/brand/airlab-logo.svg" alt="AirLab" height="56">
  </picture>
</p>

<p align="center">
  <b>Your phone watches, measures and teaches.</b><br>
  An on-device physics practical instructor for Class 11 and 12 students.
</p>

<p align="center">
  <a href="https://www.air-lab.xyz"><img alt="Open the web app" src="https://img.shields.io/badge/Open%20the%20app-air--lab.xyz-2748a7?style=for-the-badge"></a>
  <a href="https://github.com/sarvan-2187/airlab/releases/latest"><img alt="Download the Android APK" src="https://img.shields.io/badge/Android-APK-1d6b45?style=for-the-badge"></a>
  <a href="https://youtu.be/SaWF-CxCufc"><img alt="Watch the team video" src="https://img.shields.io/badge/Team%20video-YouTube-c4302b?style=for-the-badge"></a>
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
  <sub>AirLab's tracker on real laboratory footage from the IRIS dataset. Every figure is computed from this video.</sub>
</p>

## Contents

- [Overview](#overview)
- [Links](#links)
- [Getting started](#getting-started)
- [Product tour](#product-tour)
- [Experiments](#experiments)
- [Core features](#core-features)
- [How it works](#how-it-works)
- [Privacy and offline use](#privacy-and-offline-use)
- [Validation](#validation)
- [Tech stack](#tech-stack)
- [Local development](#local-development)
- [Building the Android APK](#building-the-android-apk)
- [Project structure](#project-structure)
- [Team](#team)
- [Credits](#credits)
- [License](#license)

## Overview

In a school physics laboratory, one teacher supervises an entire class. When a student measures g as 9.1 m/s² instead of 9.8 m/s², there is rarely time to explain why, and the student often copies a classmate's value instead. The CBSE practical examination carries 30 marks, and most of the learning happens when an experiment goes wrong.

AirLab closes that gap. **Tools such as phyphox turn the phone into an instrument; AirLab turns it into an examiner.** It observes the student's own experiment, identifies the mistake, corrects the result and assesses the student on it, in the student's own language.

## Links

| Resource | Link |
| --- | --- |
| Live demo | [www.air-lab.xyz](https://www.air-lab.xyz/) |
| Team video | [youtu.be/SaWF-CxCufc](https://youtu.be/SaWF-CxCufc) |
| Repository | [github.com/sarvan-2187/airlab](https://github.com/sarvan-2187/airlab) |
| Android APK | [Latest release](https://github.com/sarvan-2187/airlab/releases/latest) |

## Getting started

| Option | Steps |
| --- | --- |
| **Web app** | Open **[air-lab.xyz](https://www.air-lab.xyz)** in Chrome on an Android phone. It also runs in a desktop browser. |
| **Android app** | Download the APK from the [latest release](https://github.com/sarvan-2187/airlab/releases/latest), open it, and allow installation from your browser if Android asks. |
| **Demo mode** | On the Lab screen, choose an experiment and tap **No apparatus? Try the demo**. Every feature works with the simulated apparatus. |
| **Real pendulum** | Use about 1 m of thread, a bob wrapped in orange or green tape, and a plain wall behind it. Enter the length to the centre of the bob, tap **Find pivot and bob**, press **Start** and release the bob below 10°. |

After the first visit, the web app works in airplane mode. The camera and microphone are used only while an experiment is running.

## Product tour

The clips below show the current release, recorded on an Android phone in dark mode and shown at increased speed. Select a clip to view it at full size.

### Onboarding and the Lab home

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/onboarding.gif" width="280" alt="Onboarding">
      <br>
      <b>Onboarding</b>
      <br>
      <sub>The student selects a language and meets their professor, chooses a theme and a level of detail, and sets the spoken coach, swing click and vibration.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/lab-home.gif" width="280" alt="Lab home">
      <br>
      <b>Lab home</b>
      <br>
      <sub>The nine available experiments appear first, followed by every Class 11 and 12 practical in the order of the NCERT kit manual. Navigation uses three tabs: Lab, Runs and Graph.</sub>
    </td>
  </tr>
</table>

### A complete practical: the simple pendulum

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/pendulum-live.gif" width="280" alt="Running the experiment with Lab Coach">
      <br>
      <b>Running the experiment with Lab Coach</b>
      <br>
      <sub>The bob is released at 30° to demonstrate a mistake. AirLab locates the pivot and bob, tracks at 30 frames per second, and the professor requests a repeat below 10°. The rejected trial remains in the history.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/result-working.gif" width="280" alt="Result and Play the working">
      <br>
      <b>Result and Play the working</b>
      <br>
      <sub>The corrected value of g with its uncertainty and every step of the calculation, followed by a narrated reel that uses the run's own figures.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/ideal-pendulum.gif" width="280" alt="Comparison with an ideal pendulum">
      <br>
      <b>Comparison with an ideal pendulum</b>
      <br>
      <sub>The student's bob is replayed beside an ideal pendulum of the same length. With a wide release, the real bob falls progressively behind.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/viva-record.gif" width="280" alt="Viva and practical record">
      <br>
      <b>Viva and practical record</b>
      <br>
      <sub>The viva opens with the student's own mistake and explains every answer. The record is completed automatically with the aim, apparatus, readings, working and result.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/graph.gif" width="280" alt="Graph tab">
      <br>
      <b>Graph tab</b>
      <br>
      <sub>An L–T² graph from the student's runs at three or more lengths, or T² against mass for the spring. A worked example is available before any runs exist.</sub>
    </td>
    <td width="50%"></td>
  </tr>
</table>

### Further experiments

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/sonometer.gif" width="280" alt="Sonometer">
      <br>
      <b>Sonometer</b>
      <br>
      <sub>The microphone replaces the tuning fork. A deliberate overtone is flagged and excluded from the mean.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/resonance-viscosity.gif" width="280" alt="Resonance tube and viscosity">
      <br>
      <b>Resonance tube and viscosity</b>
      <br>
      <sub>The phone plays a tone and detects each resonance; a ball then falls through glycerine while the camera measures its terminal velocity.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/ohms-law.gif" width="280" alt="Ohm&#x27;s law">
      <br>
      <b>Ohm's law</b>
      <br>
      <sub>The student enters V and I from the meters. The graph updates as readings arrive, and a reading off the line is flagged while the circuit is still connected.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/tangent-galvanometer.gif" width="280" alt="Tangent galvanometer">
      <br>
      <b>Tangent galvanometer</b>
      <br>
      <sub>The camera follows the compass needle to determine the Earth's horizontal magnetic field, with expected values for 17 Indian cities.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/instruments.gif" width="280" alt="Vernier calipers and screw gauge">
      <br>
      <b>Vernier calipers and screw gauge</b>
      <br>
      <sub>Students practise on a drawn or 3D instrument. Check my answer verifies the least count, each scale reading and the sign of the zero error.</sub>
    </td>
    <td width="50%"></td>
  </tr>
</table>

### Assistance, languages and offline use

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/ask-airlab.gif" width="280" alt="Ask AirLab">
      <br>
      <b>Ask AirLab</b>
      <br>
      <sub>Questions such as "Why is my g low?" are answered from the student's own run, in their language, offline and without a language model.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/language.gif" width="280" alt="Language selection">
      <br>
      <b>Language selection</b>
      <br>
      <sub>Changing the language updates all spoken content: the viva, the coach, Play the working and the practical record. Each professor has a distinct voice.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/ai-levels.gif" width="280" alt="AI level">
      <br>
      <b>AI level</b>
      <br>
      <sub>Basic requires no download. Lite and Full are one-time downloads that only rephrase explanations; every figure comes from the physics engine.</sub>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="docs/media/tour/offline.gif" width="280" alt="Offline operation">
      <br>
      <b>Offline operation</b>
      <br>
      <sub>With airplane mode enabled, every demo continues to work. There is no server and no login, and camera frames never leave the phone.</sub>
    </td>
  </tr>
</table>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/professors-dark.png">
  <img src="docs/media/professors-light.png" alt="The same step of Play the working, Measured g, in five languages, each with its own professor: Prof. Ira in English, Prof. Arjun in Hindi, Prof. Lasya in Telugu, Prof. Kathir in Tamil and Prof. Nila in Kannada, with the subtitle in that language">
</picture>

<p align="center"><sub>Each language has its own professor: Ira (English), Arjun (Hindi), Lasya (Telugu), Kathir (Tamil) and Nila (Kannada). All figures come from the student's run; the artwork never contains a number.</sub></p>

## Experiments

Nine practicals are available on the Lab home. "Demo tested" indicates that an experiment has been verified in demo mode and on recorded or synthetic data, but not yet with physical laboratory apparatus.

| Experiment | Class | Result | Input | Status |
| --- | --- | --- | --- | --- |
| Simple pendulum | 11 | g, with large-angle correction | Camera tracks the bob | Validated on real laboratory footage (IRIS) |
| Spring constant | 11 | k, including the spring's own mass | Camera tracks the mass | Validated on synthetic clips |
| Vernier calipers | 11 | Length, with zero error | Practice instrument, then the student's readings | Ready |
| Screw gauge | 11 | Wire diameter and sheet thickness, with zero error | Practice instrument, then the student's readings | Ready |
| Viscosity (falling ball) | 11 | Coefficient of viscosity η | Camera tracks a coloured ball | Demo tested |
| Sonometer | 11 | Frequency and the constant n × ℓ | Microphone detects each pluck | Demo tested; detected 20 of 20 recorded plucks within 0.6 Hz on a vivo V29e |
| Resonance tube | 11 | Speed of sound and end correction | Phone plays a tone and detects resonance | Demo tested |
| Ohm's law and resistivity | 12 | Resistance and resistivity | Student enters V and I readings | Demo tested; data entry verified on a phone |
| Tangent galvanometer | 12 | Earth's horizontal magnetic field B_H | Camera tracks the needle, or angles are entered | Demo tested; not yet verified on a physical compass |

<details>
<summary><b>Simple pendulum and spring</b></summary>

<br>

| | Simple pendulum | Spring |
| --- | --- | --- |
| Measures | g, from the period and the string length | k, from the period and the mass |
| Correction | Exact large-angle correction (AGM) | Includes the spring's own mass |
| Detected mistakes | Bob lost, too few swings, out of plane, wide release, suspect length | Bob lost, too few cycles, too fast, sideways motion |
| Graph | L–T²: g from the slope, the length of the seconds pendulum, and a check on the entered lengths | T²–m: k from the slope |

**Setup**

- The student selects the experiment and sets the length or mass.
- AirLab locates the pivot and the bob in the first frames, and a single tap on **Find pivot and bob** confirms them. Both can also be marked by hand.
- Any tape colour works, because the bob's colour is sampled where it is found.
- Pre-start checks cover lighting, bob detection, background, phone stability and release angle. They advise but never block **Start**.
- The angle arc turns red above 10°, and the spoken coach asks the student to lower the release angle.

**During the swing**

- Live tracking at 30 frames per second, timed by each camera frame, with the screen kept awake.
- A live swing curve covering the last 8 seconds, with the ±10° band.
- A tracking indicator that turns green, amber or red with detection quality. If the bob is lost, a banner appears and the curve shows a gap rather than an estimate.
- An audible and haptic tick for every full swing. Recording stops automatically after 10 swings or 30 seconds.
- An optional pushed-release check, disabled by default in Settings.

</details>

<details>
<summary><b>Sonometer</b></summary>

<br>

- **The microphone replaces the tuning fork.** The student plucks the wire at five or six lengths; AirLab measures each frequency and checks that n × ℓ remains constant.
- **Suitable for home use** with a steel guitar string, two pencils, a box and a full water bottle.
- **Detected mistakes:** unclear pitch, too few lengths, overtones, misread lengths, lengths too close together, and changing tension.
- **Theory comparison:** given the hanging mass and the wire's linear density, AirLab computes ½√(T/m).
- **Audio stays on the device.** Sound is analysed in memory and is never stored or transmitted.

</details>

<details>
<summary><b>Resonance tube</b></summary>

<br>

- **The phone replaces the tuning fork.** It plays a single tone over the tube, follows its loudness, and marks each resonance as the water level changes. A physical tuning fork can also be used.
- **Results:** the speed of sound from two resonance lengths, with its uncertainty, compared with the expected value at room temperature, together with the end correction.
- **Detected mistakes:** a faint tone, a single resonance only, a skipped resonance, a misread length, and an inconsistent speed.

</details>

<details>
<summary><b>Ohm's law and resistivity</b></summary>

<br>

- **The student reads the meters and enters V and I.** AirLab plots V against I as readings arrive and checks each one.
- **Results:** resistance from the slope, resistance per unit length, and resistivity with its uncertainty, compared with the standard value for nichrome, constantan, manganin or copper.
- **Immediate feedback:** a reading far from the line is flagged while the circuit is still connected.
- **Detected mistakes:** too few readings, currents too close together, a misread value, a line that misses the origin, a heated wire, and resistivity far from the standard value.

</details>

<details>
<summary><b>Tangent galvanometer, viscosity, vernier calipers and screw gauge</b></summary>

<br>

- **Tangent galvanometer:** the reduction factor K, the field in μT, the graph of I against tan θ, and the expected field for 17 Indian cities. Detected mistakes include a poorly visible needle, a coil outside the magnetic meridian, angles outside 30° to 60°, a shifted zero, too few currents, and a field far from the expected value.
- **Viscosity:** the coefficient of viscosity with its spread over three drops, the distance-time graph with the terminal-velocity region marked, and reference values for glycerine and castor oil. Detected mistakes include a lost ball, timing too close to the surface, a fall too fast for Stokes' law, a jar that is too narrow, too few drops, and inconsistent readings.
- **Vernier calipers:** practice on a drawn or 3D instrument with a sphere and a cylinder, followed by a check of the student's own readings, mean, viva and practical record.
- **Screw gauge:** the same two modes, with a 3D gauge for a wire and a sheet, and haptic feedback from the ratchet.

</details>

## Core features

- **Lab Coach.** The professor for the student's language guides the entire practical. After each trial, the coach states its decision, for example "I am asking you to repeat trial 1", together with the figure behind it. A rejected trial remains in the trial history; accepted trials are entered in the observation table automatically.
- **Verified results.** The corrected result with its uncertainty, the principal mistake with its supporting figure, and guidance for the next attempt.
- **Step-by-step working.** Every step of the calculation uses the run's own figures. **Play the working** presents it as a short narrated reel.
- **Viva.** Questions begin with the student's own mistakes. Each has three options, an explanation after every answer, and spoken audio.
- **Practical record.** Aim, apparatus, observation table, working, result, precautions and an interpretation section, ready to print or save as PDF.
- **Ask AirLab.** Typed or spoken questions such as "Why is my g low?" are answered from the run's own data.
- **Five languages.** The viva, narration, practical record and Ask AirLab follow the student's chosen language: English, Hindi, Telugu, Tamil or Kannada. The interface itself is in English.

<details>
<summary><b>Lab Coach in detail</b></summary>

<br>

To try it, choose **Pendulum**, then **Try the demo**, set **Release angle** to **30°** and tap **Start demo**. Lab Coach is active in every practical.

A **trial** is a single attempt. A **reading** is a trial that counts towards the result.

| Action | Behaviour |
| --- | --- |
| `judge_trial` | After every attempt, the physics engine checks the motion, computes the result and identifies mistakes. |
| `ask_redo` | **Repeat this trial** explains the first problem and how to correct it. The rejected trial remains in **Trial history**. |
| `log_reading` | An accepted trial is entered in the observation table automatically. |
| `ask_reading` | **Take another reading** returns the student to the experiment. |
| `start_viva` | **Start the viva** opens questions on the session's mistakes, followed by general questions. |

After three accepted readings, AirLab computes the relative standard error of the mean. At 1% or below it recommends the viva; above 1% it requests another reading. The session ends after the sixth trial, and **Do it my way** lets the student end it earlier.

The other seven practicals build a single table of readings. Each time the student reviews the result, the engine applies its mistake rules and the coach selects one step: repeat a reading, check the setup, add a reading, or start the viva.

| Experiment | Repeats a reading for | Checks the setup for | Requests more readings when | Proceeds when |
| --- | --- | --- | --- | --- |
| Sonometer | Unclear pitch, octave jump, length off the line | Tension drift | Fewer than 5 lengths, narrow range | Error in nℓ ≤ 2% |
| Resonance tube | Tone not detected, wrong resonance | Unusual end correction, v far from reference | One resonance only, fewer than 4 lengths | Error in v ≤ 2% |
| Viscosity | Ball lost by the tracker | Terminal velocity not reached, fall too fast, jar too narrow | Fewer than 3 balls, inconsistent balls | Error in η ≤ 5% |
| Vernier calipers | Zero error sign, least count, main scale, vernier division, missing zero correction | Not applicable | Fewer than 3 readings | Spread within one least count |
| Screw gauge | Zero error sign, least count, pitch scale, circular scale, missing zero correction | Not applicable | Fewer than 3 readings | Spread within one least count |
| Ohm's law | Reading off the line | Wire heating, line misses the origin, resistivity far from reference | Fewer than 5 readings, narrow range | Error in R ≤ 3% |
| Tangent galvanometer | Needle lost, angle outside 30° to 60° | Coil outside the meridian, zero drift, B_H far from reference | Fewer than 3 readings | Error in K ≤ 3% |

**The role of AI.** The coach uses offline rules and labels its decisions **Rules**. The physics engine always judges each trial and computes the result. The optional on-device model may only select an action the engine permits and phrase the advice; AirLab validates every reply and falls back to the rule if anything fails.

Source: [decision rules](packages/physics/src/labCoach.ts) · [session and viva](apps/web/src/labCoach/session.ts) · [model checks](packages/ai/src/agent/labCoach.ts) · [test plan](docs/plans/lab-coach.md)

</details>

<details>
<summary><b>Worked calculation</b></summary>

<br>

The result screen shows every step of the calculation with the run's own figures:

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

**Play the working** replays the camera's track of the bob, then presents each step with a subtitle while the phone reads it aloud. The narration is generated from the run's figures, so no value can be invented.

</details>

<details>
<summary><b>Ask AirLab in detail</b></summary>

<br>

- **Answers come from the laboratory rules, not a language model.** A rule-based router maps each question to one of eight intents, and the answer is assembled from the run's figures and the experiment's reference material. It behaves identically on every phone and works offline.
- **Answers follow the student's language,** and **Read aloud** speaks them.
- **Actions with Undo.** Requests such as "Start the demo" or "Open the viva" open the relevant screen immediately. Ask AirLab never starts the camera, deletes a run or changes a result.
- **Voice questions.** The microphone button records up to 8 seconds and transcribes it on the device with Whisper tiny (about 50 MB, downloaded once with the student's consent). Audio never leaves the phone.

</details>

## How it works

```mermaid
flowchart LR
    subgraph sees ["AI observes"]
        direction TB
        A["Camera, 30 fps"] --> B["Track the bob by colour"] --> C["Angle in every frame"]
    end
    subgraph judges ["Physics judges"]
        direction TB
        D["Period and g"] --> E["Large-angle correction"] --> F["Mistake rules"]
    end
    subgraph teaches ["AI teaches"]
        direction TB
        G["Explanation with the student's figures"] --> H["Viva in 5 languages"] --> I["Practical record"]
    end
    sees --> judges --> teaches
```

```text
g_measured  = 4π² L / T²
g_corrected = g_measured / AGM(1, cos(θ₀/2))²     exact large-angle correction
```

**The language model never makes decisions.** Every figure and every mistake comes from `packages/physics`. The model only rephrases the explanation, and every AI feature has a written fallback.

### Mistake rules for the simple pendulum

Rules are evaluated in order. The first rule that applies becomes the principal mistake, and both the explanation and the viva address it.

| Order | Rule | Condition |
| --- | --- | --- |
| 1 | `bob_lost` | The bob is missing in more than 10% of frames |
| 2 | `too_few` | Fewer than 5 full swings |
| 3 | `out_of_plane` | The bob moves in a circle, or the phone is not square to the swing |
| 4 | `wide_release` | Released above 10° |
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

A short speed test on the device selects the tier; a model must reach about 8 tokens per second. AirLab asks for consent before any download, and the Basic tier requires none. On the OPPO K13 Turbo Pro, both Gemma models run at about 20 tokens per second ([details](docs/ai-results.md)).

## Privacy and offline use

- **No server, no login and no analytics.** AirLab is delivered as static files.
- **Camera frames and microphone audio never leave the phone.** They are processed in memory and are never stored or transmitted.
- **Runs are stored on the device** in the browser's local storage.
- **Offline after the first visit.** A service worker caches the application. AI models are optional, one-time downloads that require the student's consent.

## Validation

| Source | Measure | Result |
| --- | --- | --- |
| **Real laboratory footage** (IRIS, 80 runs) | Tracking | ≤ 0.1% of frames lost |
| | Angle correction | Raw g drifts 4.4% as the swing decays; corrected g drifts 1.1% |
| | Mistake detection | Every 45° release flagged as `wide_release` |
| **Synthetic clips** (20, known answers) | Principal mistake | Correct in 17 of 20 |
| **Synthetic spring runs** (20 springs, k from 8 to 30 N/m) | Spring constant k | Within 0.04% (median; worst case 0.12%) including the spring's mass, against 4.7% when it is ignored |
| **Phone** (Galaxy A55) | Tracking speed | 30 fps at 8.7 ms per frame |
| **Code** | Automated tests | More than 1,000 tests across physics, rules, every experiment, AI fallbacks and all five languages |

Further detail: [IRIS report](analysis/iris/report.md) · [synthetic results](analysis/README.md)

## Tech stack

| Layer | Technology |
| --- | --- |
| Application | React 19, TypeScript, Vite |
| Offline and installation | Progressive web app (vite-plugin-pwa, Workbox service worker) |
| Android | Capacitor 6, with a native plugin for Android text to speech |
| Tracking | Colour-based tracking in TypeScript; MediaPipe hand landmarks for the optional pushed-release check |
| Physics and rules | TypeScript in `packages/physics`, tested with Vitest |
| On-device AI | Gemma 3 and Gemma 4 web builds through MediaPipe LLM Inference on WebGPU; Whisper tiny through Transformers.js for voice questions |
| Reference analysis | Python 3.11 in `analysis/` |
| Hosting | Vercel, static files only |

## Local development

**Prerequisites:** Node.js 20.19 or later (22 recommended), npm and Git.

```bash
git clone https://github.com/sarvan-2187/airlab.git
cd airlab
npm ci                      # install every workspace from the lockfile
npm run typecheck           # type-check every package
npm run lint                # run ESLint
npm test                    # run Vitest in every package
npm run dev -w apps/web     # start the dev server at https://localhost:5173
```

The development server uses HTTPS with a self-signed certificate, because the camera and WebGPU require a secure context. Accept the browser warning once by choosing **Advanced**, then **Proceed**.

**Testing on a phone:** run `npm run dev -w apps/web -- --host` and open the printed `https://<computer-ip>:5173` address on a phone connected to the same network.

**Production build:**

```bash
npm run build -w apps/web       # output in apps/web/dist
npm run preview -w apps/web     # serve the build at https://localhost:4173
```

> [!NOTE]
> On Windows, run npm from PowerShell with an upper-case drive letter in the path, for example `S:\airlab`. Under Git Bash, Vitest loads twice and fails.

<details>
<summary><b>Python reference analysis</b></summary>

<br>

Requires Python 3.11.

```bash
cd analysis
pip install -r requirements.txt
python make_synthetic.py --mistakes && python run_clips.py
python iris/check.py && python iris/demo_gif.py     # requires the IRIS clips; see docs/datasets.md
```

</details>

## Building the Android APK

**Prerequisites:** JDK 21 (Gradle 8.2 does not support newer versions) and the Android SDK with platform 35 and build tools. Set `ANDROID_HOME`, or add `sdk.dir=<path>` to `apps/web/android/local.properties`.

```bash
npm run build -w apps/web
cd apps/web
npx cap sync android
cd android
./gradlew assembleDebug      # debug build: app/build/outputs/apk/debug/app-debug.apk
./gradlew assembleRelease    # unsigned release: app/build/outputs/apk/release/app-release-unsigned.apk
```

Android does not install unsigned packages, so sign the release build with your own key:

```bash
zipalign -p -f 4 app-release-unsigned.apk aligned.apk
apksigner sign --ks <your-keystore.jks> --ks-key-alias <alias> --out airlab.apk aligned.apk
apksigner verify --print-certs airlab.apk
```

> [!WARNING]
> Never commit a keystore, its passwords or an APK. Every future update must be signed with the same key.

## Project structure

```text
airlab/
├── apps/
│   └── web/                 React PWA and Android app (Capacitor)
│       ├── src/             screens, experiments, camera, tracking, Lab Coach
│       ├── public/          icons, professor artwork, link preview image
│       └── android/         Android project and native speech plugin
├── packages/
│   ├── physics/             period, g, corrections, fits, mistake and coach rules
│   ├── ai/                  device tiers, on-device models, speech, voice questions
│   ├── content/             all student-facing text, viva in five languages
│   └── contracts/           types shared between packages
├── analysis/                Python reference, synthetic clips, IRIS dataset checks
├── docs/                    product plan, design, brand, media, prompts
└── scripts/                 new-experiment scaffold
```

```mermaid
flowchart TB
    web["apps/web: React PWA and Android app"]
    physics["packages/physics: period, g, correction, rules"]
    ai["packages/ai: tiers, Gemma, speech"]
    content["packages/content: text and viva in 5 languages"]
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

Further reading: product scope in [CONTEXT.md](CONTEXT.md), team and agent workflow in [AGENTS.md](AGENTS.md), and the experiment platform in [docs/experiment-platform.md](docs/experiment-platform.md).

## Team

**WeLoveIQOO**, iQOO Builders Cup 2026, Smart Education track.

- **Sarvan Kumar** ([@sarvan-2187](https://github.com/sarvan-2187))
- **Santhosh A**
- **Rohith Subramanian Nithyadevi**

## Credits

- **IRIS dataset:** Khanbayov, Barhdadi, Serpedin and Kurban, ECCV 2026 ([Hugging Face](https://huggingface.co/datasets/rasulkhanbayov/IRIS), [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)). The animation at the top is cropped from `Pendulum/pendulum_45/01.mp4` with AirLab's overlay added, for non-commercial use.
- **Language models:** unmodified Google web builds, mirrored at [sarvan-2187/airlab-models](https://huggingface.co/sarvan-2187/airlab-models). Gemma 3 1B and Gemma 3 270M are provided under the [Gemma Terms of Use](https://ai.google.dev/gemma/terms); Gemma 4 E2B under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0).
- **Speech recognition:** [onnx-community/whisper-tiny](https://huggingface.co/onnx-community/whisper-tiny) (OpenAI Whisper, MIT), run with [Transformers.js](https://github.com/huggingface/transformers.js) (Apache 2.0).
- **Hand tracking:** Google's MediaPipe hand landmark model, under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0).
- **Professor artwork:** generated with OpenAI image generation on 19 December 2026 from the prompts in [docs/prompts-professor-assets.md](docs/prompts-professor-assets.md).

## License

AirLab's source code is released under the [MIT License](LICENSE), © 2026 Team WeLoveIQOO. Third-party models, data and artwork remain under their own licenses, listed under [Credits](#credits). The IRIS footage in the opening animation is licensed for non-commercial use only.
