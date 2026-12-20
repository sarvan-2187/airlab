<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/airlab-logo-white.svg">
    <img src="docs/brand/airlab-logo.svg" alt="AirLab" height="56">
  </picture>
</p>

<p align="center"><b>Your phone watches, measures and teaches.</b><br>
A physics practical instructor that runs fully on the phone.</p>

<p align="center">
  <a href="https://airlab-iqoo-nine.vercel.app"><img alt="Open the web app" src="https://img.shields.io/badge/Open%20the%20app-2748a7?style=for-the-badge"></a>
  <a href="https://github.com/sarvan-2187/airlab/releases/latest"><img alt="Download the APK" src="https://img.shields.io/badge/Android%20APK-1d6b45?style=for-the-badge"></a>
</p>

<p align="center">
  <img alt="Offline" src="https://img.shields.io/badge/works-offline-555">
  <img alt="No server" src="https://img.shields.io/badge/server-none-555">
  <img alt="Languages" src="https://img.shields.io/badge/languages-en%20%7C%20hi%20%7C%20te%20%7C%20ta%20%7C%20kn-555">
  <img alt="On-device AI" src="https://img.shields.io/badge/AI-on%20device-555">
</p>

<p align="center">
  <img src="docs/media/airlab-iris-45.gif" width="300" alt="AirLab tracking a real pendulum released at about 49 degrees, counting ten swings, then showing measured g 8.88 and corrected g 9.34 with the main mistake: wide release">
  <br><sub>AirLab's tracker on real lab footage (IRIS dataset). Every number is computed from this video.</sub>
</p>

<p align="center"><a href="#lab-coach">Watch Lab Coach guide a practical</a></p>

## Why

One teacher watches a whole physics lab. When a student's g comes out at 9.1 instead of 9.8, nobody tells them why, so many copy a friend's value. The CBSE practical is worth 30 marks.

**phyphox turns the phone into the instrument. AirLab turns it into the examiner.** It watches the student's own pendulum, finds the mistake, corrects the result and tests them on it, in their language.

## The app

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/screens-dark.png">
  <img src="docs/media/screens-light.png" alt="Six AirLab screens: the Lab home, live tracking with the swing curve drawing, the result with corrected g and a wide-release mistake, Play the working, the viva, the practical record">
</picture>

Lab → track the swing → corrected g with the main mistake → Play the working → viva on that mistake → practical record.

The **Lab** home follows the NCERT physics lab kit manual: the ready experiments first, then every Class 11 and Class 12 practical in the manual's order, then additional experiments the manual does not have. Each one has its own icon; the ones not built yet show as Coming soon. Three tabs: **Lab**, **Runs** (every run, newest first) and **Graph** (L–T² for the pendulum, T²–m for the spring). Inside a run, a **Result · Viva · Record** strip moves between the steps.

<table>
  <tr>
    <td align="center" width="50%"><img src="docs/media/app-tour.gif" width="270" alt="A demo run from start to finish: pick the demo on the Lab screen, the simulated pendulum swings in 3D, the result shows corrected g 9.77 and a wide-release mistake, the step-by-step working scrolls past, a viva question is answered, then the practical record"></td>
    <td align="center" width="50%"><img src="docs/media/play-working.gif" width="270" alt="Play the working as a 9:16 reel presented by Prof. Ira: she waves beside the student's own swing replay, then takes a new pose for each step of the sum, from the period to corrected g and the gap from 9.78 m/s², with a subtitle under each"></td>
  </tr>
  <tr>
    <td align="center"><sub>A demo run, from the Lab to the practical record.</sub></td>
    <td align="center"><sub><b>Play the working</b>: a 9:16 reel of the student's own run, presented by a professor who reads each step aloud.</sub></td>
  </tr>
</table>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/professors-dark.png">
  <img src="docs/media/professors-light.png" alt="The same step of Play the working, Measured g, in five languages, each with its own professor: Prof. Ira in English, Prof. Arjun in Hindi, Prof. Lasya in Telugu, Prof. Kathir in Tamil and Prof. Nila in Kannada, with the subtitle in that language">
</picture>

<p align="center"><sub>One professor per language: Ira (English), Arjun (Hindi), Lasya (Telugu), Kathir (Tamil) and Nila (Kannada). The numbers come from the run; the art never holds a figure.</sub></p>

## Features

Nine experiments are live on the Lab home: the **pendulum**, the **spring**, the **sonometer**, the **vernier calipers**, the **screw gauge**, **Ohm's law**, the **tangent galvanometer** (tested in demo mode and on drawn needle frames, not yet on a real compass), **viscosity** (tested in demo mode, not yet with a real jar) and the **resonance tube** (tested in demo mode, not yet with a real tube). Everything below runs on the phone with no server. Items marked *(not yet tried on a phone)* exist in the app but have only been checked in a desktop browser.

### Pendulum and spring

| | Pendulum | Spring |
| --- | --- | --- |
| Measures | g, from the period and the string length | k, from the period and the mass |
| Correction | Exact large-angle correction (AGM) | The spring's own mass counted |
| Mistakes it names | Bob lost, too few swings, out of plane, wide release, length suspect | Bob lost, too few cycles, too fast, swinging sideways |
| Graph | L–T²: g from the slope, the second's pendulum length, a check on the typed lengths | T²–m: k from the slope |

### Lab Coach

Why did four trials give only three rows in the record? The first swing started at 30°. AirLab kept the trial in the history, asked the student to release the bob below 10°, then used the three careful trials for the result. The first mistake came back as a viva question.

<p align="center">
  <img src="docs/media/lab-coach.gif" width="330" alt="Pendulum demo with coaching on. A 30° release prompts a retry. Three accepted readings lead to a viva about the wide release and a record with three rows.">
  <br><sub>Offline pendulum demo in a mobile browser layout. The waits between trials and some viva questions are cut for time.</sub>
</p>

**Try it on this branch.** Open the web preview or [run the app locally](#repository). Choose **Pendulum → Try the demo**, set **Release angle** to **30°** and tap **Start demo**. Confirm the pivot and bob, then tap **Start**. Lab Coach runs every practical: there is no switch to find. The v0.1.0 APK predates Lab Coach.

**Meet Prof.** One guide runs the whole practical in all nine experiments: the professor for the student's language (Prof. Ira in English, Prof. Arjun in Hindi, Prof. Lasya in Telugu, Prof. Kathir in Tamil, Prof. Nila in Kannada).

- **Before:** on Setup, Prof introduces themselves and offers the short lesson, in the student's language.
- **During:** after each trial (pendulum and spring) or each look at the readings (the other seven), Prof says what they decided in the first person: "I am asking you to repeat trial 1." Under it sit **Why**, with the engine's figure, and **What I decided**, the log of every decision.
- **After:** Prof opens the viva, which starts with the student's own mistakes.

The robot with the headset is only for **Ask AirLab**.

#### What happens after each trial

A **trial** is one attempt. A **reading** is a trial that counts towards the result. The live screen shows both counts. The coach uses five actions, in this order for the demo above.

| Action | What the student sees |
| --- | --- |
| `judge_trial` | After every attempt, the physics engine checks the motion, calculates the result and identifies mistakes. The decision card shows the next step and the figure behind it. |
| `ask_redo` | **Repeat this trial** explains the first problem and how to fix it. The wide release stays in **Trial history**. The demo switches to a smaller swing for the retry. |
| `log_reading` | A clean trial goes straight into the observation table. The student does not have to copy the numbers. |
| `ask_reading` | **Take another reading** returns to the experiment. Keep the setup the same unless the coach suggests a new string length for the graph. |
| `start_viva` | **Start the viva** opens questions about mistakes from the whole session, followed by general questions. **Record** shows the accepted readings and result. The student writes the interpretation. |

**When are there enough readings?** After three accepted readings, AirLab divides the standard error of the mean by the mean and expresses it as a percentage. At 1% or less it recommends the viva. Above 1% it asks for another reading. This checks how closely the measurements agree. A consistently mismeasured string can still give the wrong result.

The **sixth trial** ends the loop before another reading can be logged, even if the target was missed. Choose **Do it my way** on a decision card to leave early. Saved trials remain on the phone.

#### What Prof checks in the other seven

These practicals build one table of readings. Each time the student looks at the result, the engine runs its own mistake rules and Prof picks one step: take one reading again, check the setup, add a reading, or start the viva. The first rule that fires decides. With no mistake, Prof asks for readings until the minimum, then checks how precise the result is.

| Experiment | Takes a reading again | Checks the setup | Asks for more | Moves on when |
| --- | --- | --- | --- | --- |
| Sonometer | unclear pitch, octave jump, length off the line | tension drifted | fewer than 5 lengths, narrow range | error of nl ≤ 2% |
| Resonance tube | tone not heard, wrong loud point | end correction odd, v far from book | only one loud point, fewer than 4 lengths | error of v ≤ 2% |
| Viscosity | ball lost by the tracker | not at steady speed, falling too fast, jar too narrow | fewer than 3 balls, balls disagree | error of η ≤ 5% |
| Vernier calipers | zero error sign, least count, main scale, vernier line, no zero correction | | fewer than 3 readings | scatter within one least count |
| Screw gauge | zero error sign, least count, PSR, CSR, no zero correction | | fewer than 3 readings | scatter within one least count |
| Ohm's law | reading off the line | wire heating, line misses the origin, resistivity far from book | fewer than 5 readings, narrow range | error of R ≤ 3% |
| Tangent galvanometer | needle lost, angle outside 30° to 60° | not in the meridian, zero drifted, B_H far from book | fewer than 3 readings | error of K ≤ 3% |

Every experiment stops asking for more at a cap (8 to 10 readings). The limits marked `tune` in [`packages/physics/src/expCoach.ts`](packages/physics/src/expCoach.ts) still need real-apparatus runs.

#### What changes with the experiment

- **Pendulum, one length.** The record shows the mean corrected acceleration due to gravity, *g*, in m/s².
- **Pendulum, L–T² graph.** Pick **L–T² graph** under **How will you find g?** on the coach card in Setup. The coach suggests at least three distinct lengths spanning 0.40 m or more. Starting at 1.00 m, try 0.60 m and then 0.80 m. The record uses the same slope calculation as the Graph tab to find *g*.
- **Spring.** Keep the mass fixed. The coach checks for problems such as sideways motion and uses the accepted trials to find the mean spring constant, *k*, in N/m.

**What does AI decide?** This build uses offline rules and shows **Rules** on the card. The optional on-device model is disabled pending phone tests. If enabled, it can choose only an action the physics engine allows and phrase the advice. The app checks the reply and falls back to the rule if the JSON is invalid, the action is disallowed, a number is unsupported, the reply is too long or it takes over 4 seconds. The engine always judges the trial and calculates the result.

[Decision rules](packages/physics/src/labCoach.ts) · [Session history and viva](apps/web/src/labCoach/session.ts) · [Model checks](packages/ai/src/agent/labCoach.ts) · [Test plan](docs/plans/lab-coach.md)

### Sonometer

*Demo tested; not yet tried with real apparatus. On a vivo V29e it caught 20 of 20 pluck sounds played through a speaker, within 0.6 Hz.*

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/sonometer-dark.png">
    <img src="docs/media/sonometer-light.png" width="800" alt="Sonometer screens: setup, a pluck being heard, a result with one overtone left out, and the graph of 1/ℓ against n">
  </picture>
</p>

- **The phone listens instead of a tuning fork.** Pluck the wire at 5 or 6 lengths. The app finds each note from the microphone and checks that n × ℓ stays constant.
- **Works at home** with a steel guitar string, two pencils, a box and a full water bottle.
- **Mistakes it names:** pitch unclear, too few lengths, overtone, length misread, lengths too close together, tension changing. A wrong reading stays in the table, marked red, and is left out of the mean.
- **Compare with theory:** give the hung mass and the wire's mass per metre, and it works out ½√(T/m).
- **The sound stays on the phone.** It is measured in memory and never saved or sent.
- **Demo:** drag the bridge, pluck, and cause four mistakes on purpose. The made-up sound goes through the same note finder as the microphone.

### Ohm's law and resistivity

*Demo tested, and typing the readings tried on a phone; not yet tried with real apparatus.*

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/ohms-law-dark.png">
    <img src="docs/media/ohms-law-light.png" width="800" alt="Ohm's law screens: the circuit diagram, a typed table with one reading marked, the demo meters and rheostat, and the result">
  </picture>
</p>

- **The student reads the meters and types V and I.** The app draws the graph of V against I as the readings come in, and checks each one. It does not watch the meters.
- **Finds** the resistance from the slope, the resistance per metre, and the resistivity with its uncertainty, next to the book value for nichrome, constantan, manganin or copper.
- **Catches a slip while the circuit is still connected:** a reading far from the line is marked at once, with the row to read again.
- **Mistakes it names:** too few readings, currents too close together, one reading misread, a line that misses zero, a wire that warmed up, resistivity far from the book value.
- **Compare wires:** CBSE asks for two or three, so each result lists the ones measured before it.
- **Demo:** two needle meters and a rheostat to drag, with five mistakes to cause on purpose. Its readings go through the same table and checks as typed ones.

### Resonance tube

*Demo tested; not yet tried with real apparatus. On a vivo V29e the phone heard its own 512 Hz tone well above the room, but no tube has been used yet.*

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/resonance-tube-dark.png">
    <img src="docs/media/resonance-tube-light.png" width="800" alt="Resonance tube screens: the loudness at the loud point, the demo tube, the speed of sound, and the wave at each loud point">
  </picture>
</p>

- **The phone replaces the tuning fork.** It plays one tone over the tube, follows how loud that tone is, and marks the loud point as the water moves. A real fork works too.
- **Finds** the speed of sound from two loud points, with its uncertainty, next to the expected speed at the room's temperature. It shows the end correction as well.
- **The student measures and types the lengths,** twice for each loud point: water falling, then water rising.
- **Mistakes it names:** tone too faint, only one loud point, a loud point skipped, a length misread, a speed that does not match.
- **The sound stays on the phone.** It is measured in memory and never saved or sent.
- **Demo:** slide the water, in 2D or on a 3D model, and cause five mistakes on purpose, or try a hot room. The made-up sound goes through the same detector as the microphone.

### Tangent galvanometer

The Earth's horizontal magnetic field with a coil and a compass (Class 12). The camera follows the needle's coloured tip and takes each angle when it settles; the angles can also be typed. *(Not yet tried on a real compass.)*

- **Results:** the reduction factor K, the field in μT, the graph of I against tan θ, and the expected field for 17 Indian cities.
- **Mistakes it names:** needle hard to see, coil not in the magnetic meridian, angle outside 30° to 60°, zero moved, too few currents, field far from the usual value.
- **Demo:** a current slider and a reverse button, in 2D or on a 3D model, with six mistakes to cause on purpose.

### Measuring instruments

- **Vernier calipers** (Class 11 · E1): practise on a drawn calliper or a 3D one you can turn, with a sphere and a cylinder. Drag the jaw, feel the scale ticks, read the zero error, then check your own readings: corrected readings, mean, viva and practical record.
- **Screw gauge** (Class 11 · E2): the same two modes, with a 3D gauge for a wire and a sheet, spindle ticks and a buzz from the ratchet.

### Viscosity

*Demo tested; not yet tried with real apparatus.* The viscosity of a liquid from the steady speed of a small ball falling through it (Class 11). The camera follows a coloured ball past a ruler.

- **Results:** the viscosity with its spread over three drops, the distance and time graph with the steady part marked, and the table value for glycerine and castor oil.
- **Mistakes it names:** ball lost, timed too near the surface, fall too fast for Stokes' law, jar too narrow, too few drops, readings that vary.
- **Demo:** set the ball and the liquid, in 2D or on a 3D jar, and cause each mistake on purpose.

### In development

Still to come, built the same way: induction.

### Setting up

- **Pick the experiment** on the Lab screen and set the length (or mass) with − and +.
- **Pivot and bob found for you.** The app looks for both in the first frames; one tap on "Find pivot and bob" accepts them. Or tap the pivot, then the bob, by hand.
- **Any tape colour.** The bob's colour is sampled where it is found or tapped.
- **Setup checks before Start** *(not yet tried on a phone)*: light, bob found, plain background, phone held steady (gyroscope) and release angle, with the angle shown. They only warn; Start always works.
- **Coach before release.** The angle arc turns red above 10° and the phone says "bring it lower" in the student's language.
- **First-time tour** of how to hang the pendulum and place the phone. It can be shown again from Settings.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/live-assist-dark.png">
  <img src="docs/media/live-assist-light.png" alt="Five AirLab screens from demo mode: setup checks before Start with the release angle flagged at 45 degrees, the live swing curve while recording, the 'You and the ideal pendulum' chart on the result, the replay of the real bob beside an ideal one, and the 'What if you let go lower?' slider with its error curve">
</picture>

### While it swings

- **Live tracking at 30 fps**, timed by each camera frame, with the screen kept awake.
- **Live swing curve** of the last 8 seconds, with the ±10° band, and a fading trail behind the bob *(not yet tried on a phone)*.
- **Tracking dot**: green, amber or red by how many recent frames found the bob.
- **Bob lost**: a red banner says so and the tracker searches the whole picture; the curve shows a gap instead of a guess.
- **Swing count and tick** (sound and buzz) for every full swing; stops on its own after 10 swings or 30 seconds.
- **Pushed-release check** *(off by default, turn on in Settings; not yet tried on real pushes)*:
  - **From the bob's path**: a bob let go from rest cannot swing wider than where it was held. If the first swing goes more than 3° (or 10%) past the held angle, the result says it was pushed, with both angles.
  - **From your hand**: on-device hand tracking looks for fingers still on the bob after it has started to move, for the first 2.5 seconds only. It downloads about 12 MB once and costs frame time, which is why it starts off.

### The result

- **Corrected g with its uncertainty**, measured g, period, release angle, and how far it is from 9.78 m/s².
- **The main mistake** with its own figure, for example "Wide release · 45°", and what to do next time.
- **Explanation** filled from the run's numbers, reworded by the on-device model when one is loaded.
- **Step-by-step working**: every step of the sum with the run's own figures (below).
- **Play the working**: a 9:16 reel that replays the student's swing and reads each step aloud in their language, presented by a professor for that language: Prof. Ira (English), Prof. Arjun (Hindi), Prof. Lasya (Telugu), Prof. Kathir (Tamil) and Prof. Nila (Kannada). Each step has its own pose; the numbers and lines come from the run, never from the art. About 450 KB a language, cached the first time it plays.
- **You and the ideal pendulum** *(not yet tried on a phone)*: the real curve against an ideal pendulum of the same length, first two swings and last two, with how far behind the real bob ended up.
  - **Replay**: the real bob and the ideal one on one pivot, 4× or 1×, with a time slider and the gap as it grows.
  - **What if I let go lower?**: pick any angle from 2° to 60° and see the period, the g the simple formula would give, and the error curve.
- **Last run and this run** side by side after a retry; "You fixed it" only when the rules agree.
- **Save the samples** as a JSON file.

### Viva and record

- **Viva on the exact mistake**: three options, a reason after each answer, spoken aloud. English, Hindi, Telugu, Tamil and Kannada.
- **Practical record** built from the run: aim, apparatus, observation table, working, result and an interpretation box. **Print or save as PDF**, in the chosen language.

### Runs, graph and settings

- **Runs**: every run on this phone, newest first.
- **Graph**: L–T² for the pendulum and T²–m for the spring, from the student's own runs, with an example to show how it works.
- **Analyse a video file** filmed earlier, instead of the live camera.
- **Demo mode**: no apparatus needed. A simulated pendulum or spring, in 2D or 3D, with an angle slider; every feature above works on it. The 3D view leaves a glowing trail behind the bob that turns with the view.
- **Settings**:
  - **Language** for the viva and voice.
  - **Look**: same as the phone, light, or dark (pitch black).
  - **How much to show** *(not yet tried on a phone)*: Simple keeps each screen to the essentials; Detailed opens the working, the tracking % and frame times.
  - **AI level**: automatic, or choose Full, Lite or Basic.
  - **Tick sound, tick buzz and coach voice**, each on or off.
  - **Check for a pushed release**, off unless you turn it on.
  - **Your phone**: memory, cores, graphics and the suggested AI model (in Detailed).

### Under the hood

- **Offline** after the first visit; installs as a PWA or the Android APK.
- **On-device AI** in three tiers, picked by a speed test, with a written fallback for everything.
- **No server, no login, no analytics.** Camera frames never leave the phone.

### Every number, worked out

The result shows the whole sum, step by step, with the run's own figures:

```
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

**Play the working** turns this into a short reel: the camera's own track of the bob replays, then each step appears with a subtitle while the phone speaks it. The spoken lines are filled from the run's numbers, so nothing can be made up; the last scene is the explanation, reworded by the on-device model when one is loaded. The spring gets the same, ending in k.

### Ask AirLab

A chat button on the Lab home and on each result. The student asks in English, Hindi, Telugu, Tamil or Kannada: "Why is my g low?", "What should I do next?", "Explain the time period", "Start the spring demo", "Open the viva", "मेरा g कम क्यों आया?".

- **The lab rules answer, not a model.** A rule-based router matches the question to one of eight intents, and the answer is built from the run's own numbers and the experiment's facts, next steps, theory cards and apparatus list. It works the same on every phone, offline, with no model loaded.
- **It answers in the student's language.** A question typed in Hindi, Telugu, Tamil or Kannada also gets the run's main point in that language, and Read aloud speaks it.
- **It can do things, with Undo.** "Start the demo" or "Open the viva" opens the screen at once, with an Undo bar. It never starts the camera, deletes a run or changes a result.
- **Ask by voice.** The microphone button records up to 8 s and turns it into text on the phone with Whisper tiny (about 50 MB, downloaded once after the student says yes, then offline). The audio never leaves the phone; the browser's own speech recognition is not used because on Android it sends audio to a server. Best in English and Hindi; Telugu, Tamil and Kannada are weak on a model this small, so typing stays the main way in.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/ask-dark.png">
  <img src="docs/media/ask-light.png" width="320" alt="Ask AirLab answering a Hindi question about a low g: the 45° release explanation with the run's numbers, the same point in Hindi, Read aloud and Open the viva">
</picture>

## How it works

```mermaid
flowchart LR
    subgraph sees ["AI sees"]
        direction TB
        A["Camera, 30 fps"] --> B["Track the bob<br/>by its colour"] --> C["Angle of every frame"]
    end
    subgraph judges ["Physics judges"]
        direction TB
        D["Period and g"] --> E["Large-angle correction"] --> F["Mistake rules"]
    end
    subgraph teaches ["AI teaches"]
        direction TB
        G["Explanation with<br/>the student's numbers"] --> H["Viva, spoken in<br/>5 languages"] --> I["Practical record"]
    end
    sees --> judges --> teaches
```

```
g_measured  = 4π² L / T²
g_corrected = g_measured / AGM(1, cos(θ₀/2))²     exact large-angle correction
```

The language model never decides what went wrong. Every number and every mistake comes from `packages/physics`; the model only rewrites the explanation, and every AI feature has a written fallback.

### Mistake rules

Checked left to right. The first one that fires is the main mistake, and the explanation and viva are about it.

```mermaid
flowchart LR
    R(["Run"]) --> L["<b>bob_lost</b><br/>bob missing in<br/>over 10% of frames"]
    L --> F["<b>too_few</b><br/>under 5<br/>full swings"]
    F --> P["<b>out_of_plane</b><br/>bob circling or<br/>phone not square"]
    P --> W["<b>wide_release</b><br/>released<br/>over 10°"]
    W --> G["<b>length_suspect</b><br/>g outside<br/>9.4 to 10.2"]
    G --> OK(["Clean run"])
```

### On-device AI tiers

```mermaid
flowchart LR
    S(["First launch"]) --> GPU{"WebGPU?"}
    GPU -- no --> B["Basic<br/>templates + question bank"]
    GPU -- yes --> M{"8 GB and<br/>fast enough?"}
    M -- yes --> FULL["Full<br/>Gemma 4 E2B · 2 GB"]
    M -- no --> R{"6 GB or more?"}
    R -- yes --> LITE["Lite<br/>Gemma 3 1B · 700 MB"]
    R -- "2 to 5 GB" --> MINI["Lite on Mini<br/>Gemma 3 270M · 280 MB"]
    FULL -. "slow or fails" .-> LITE
    MINI -. "slow or fails" .-> B
    LITE -. "slow or fails" .-> B
```

The app asks before any download. On the OPPO K13 Turbo Pro both models run at about 20 tokens a second ([details](docs/ai-results.md)). Mini is for phones with 2 to 5 GB of RAM; it runs as the Lite tier, passes the same speed test and number check, and is not yet measured on a phone.

## Does it work?

| Source | What we checked | Result |
| --- | --- | --- |
| **Real lab footage** (IRIS, 80 runs) | Tracking | ≤ 0.1% of frames lost |
| | Angle correction | Raw g drifts 4.4% as the swing dies down; corrected g drifts 1.1% |
| | Mistake detection | Every 45° take flagged `wide_release` |
| **Synthetic clips** (20, known answers) | Main mistake | Right on 17 of 20 |
| **Spring, synthetic** (20 springs, k 8 to 30 N/m, 1.5 px tracking noise) | Spring constant k | Within 0.04% (median, worst 0.12%) with the spring's own mass counted; 4.7% off if it is ignored. 1 run flagged as too fast |
| **Code** | Automated tests | Over 1,000 across physics, rules, the ideal twin, every experiment, AI fallbacks and all five languages |

Details: [IRIS report](analysis/iris/report.md) · [synthetic results](analysis/README.md). Our own homemade-pendulum and spring runs come next.

## Built for the phone

| | |
| --- | --- |
| Tracking speed | 30 fps, 8.7 ms a frame (Galaxy A55) |
| Offline | Works in airplane mode after the first visit |
| Install | Web link, PWA, or Android APK |
| Privacy | No server, no login; camera frames never leave the phone |
| Voices | English, Hindi, Telugu, Tamil, Kannada, built into Android |

## Why it can scale

- **Costs nothing to serve.** Static files and a one-time model download. One more school adds no server cost.
- **Any Android phone.** A string, a taped bob and a phone. One phone on a projector runs a class demo.
- **Five languages.** Viva, spoken feedback and the spoken working in Hindi, Telugu, Tamil and Kannada as well as English.
- **One engine, more practicals.** Track, model, check, teach. Nine experiments are live, and the Lab home already lists every practical in the NCERT kit manual.

## Roadmap

- **Institutional compliance.** Teachers add students, assign experiments and monitor each student's runs and Lab Coach decisions. Planned, not built: it needs a way to share results that keeps camera frames on the phone. See [the Lab Coach plan](docs/plans/lab-coach.md#15-future-work).
- **Lab Coach on the on-device model.** The model picker stays off until it passes the phone tests in the plan.

## Try it

1. Open **[airlab-iqoo-nine.vercel.app](https://airlab-iqoo-nine.vercel.app)** in Chrome on Android, or install the [APK](https://github.com/sarvan-2187/airlab/releases/latest).
2. No pendulum? Tap **No apparatus? Try the demo** on the Lab screen.
3. With one: about 1 m of thread, a bob wrapped in orange or green tape, a plain wall behind it. Type the length to the centre of the bob, tap the pivot, tap the bob, press Start and let go.

## Repository

```mermaid
flowchart TB
    web["apps/web<br/>React PWA + Android app"]
    physics["packages/physics<br/>period, g, correction, rules"]
    ai["packages/ai<br/>tiers, Gemma, speech"]
    content["packages/content<br/>copy + viva in 5 languages"]
    contracts["packages/contracts<br/>shared types"]
    analysis["analysis/<br/>Python reference + dataset checks"]

    web --> physics & ai & content
    physics & ai & content --> contracts
    analysis -. "fixtures" .-> physics
```

<details>
<summary><b>Run it locally</b></summary>

Needs Node.js 22. On Windows run npm from PowerShell with a capital drive letter (`S:\airlab`); from Git Bash vitest loads twice and fails.

```bash
npm install
npm run typecheck
npm test
cd apps/web && npx vite --host     # open the https://<PC-IP>:5173 link on your phone
```

Android APK (JDK 21 and the Android SDK; Gradle 8.2 does not run on newer JDKs):

```bash
npm run build -w apps/web
cd apps/web && npx cap sync android
cd android && ./gradlew assembleRelease
```

Python reference and dataset checks (Python 3.11):

```bash
cd analysis && pip install -r requirements.txt
python make_synthetic.py --mistakes && python run_clips.py
python iris/check.py && python iris/demo_gif.py     # needs the IRIS clips, see docs/datasets.md
```

</details>

## Team

**WeLoveIQOO**, iQOO Builders Cup 2026, Smart Education track. Product scope in [CONTEXT.md](CONTEXT.md); how we work in [AGENTS.md](AGENTS.md).

## Credits

- **IRIS dataset:** Khanbayov, Barhdadi, Serpedin and Kurban, ECCV 2026 ([Hugging Face](https://huggingface.co/datasets/rasulkhanbayov/IRIS), [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)). The GIF is cropped from `Pendulum/pendulum_45/01.mp4` with AirLab's overlay added; non-commercial use.
- **Models:** unmodified Google web builds, mirrored at [sarvan-2187/airlab-models](https://huggingface.co/sarvan-2187/airlab-models). Gemma 3 1B and Gemma 3 270M under the [Gemma Terms of Use](https://ai.google.dev/gemma/terms); Gemma 4 E2B under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0). The professor art was generated with OpenAI image generation on 19 December 2026 from the prompts in `docs/prompts-professor-assets.md`. Hand tracking uses Google's MediaPipe hand landmark model, loaded from Google's model storage, under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0). Voice questions use [onnx-community/whisper-tiny](https://huggingface.co/onnx-community/whisper-tiny) (OpenAI Whisper, MIT), loaded from Hugging Face, run with [Transformers.js](https://github.com/huggingface/transformers.js) (Apache 2.0).
