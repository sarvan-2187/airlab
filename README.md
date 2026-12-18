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

## Why

One teacher watches a whole physics lab. When a student's g comes out at 9.1 instead of 9.8, nobody tells them why, so many copy a friend's value. The CBSE practical is worth 30 marks.

**phyphox turns the phone into the instrument. AirLab turns it into the examiner.** It watches the student's own pendulum, finds the mistake, corrects the result and tests them on it, in their language.

## The app

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/screens-dark.png">
  <img src="docs/media/screens-light.png" alt="Six AirLab screens: the Lab home, live tracking, the result with corrected g, Play the working, the viva, the practical record">
</picture>

Lab → track the swing → corrected g with the main mistake → Play the working → viva on that mistake → practical record. Three tabs: **Lab**, **Runs** (every run, newest first) and **Graph** (L–T² for the pendulum, T²–m for the spring). Inside a run, a **Result · Viva · Record** strip moves between the steps.

<table>
  <tr>
    <td align="center" width="50%"><img src="docs/media/app-tour.gif" width="270" alt="A demo run from start to finish: pick the demo on the Lab screen, the simulated pendulum swings in 3D, the result shows corrected g 9.77 and a wide-release mistake, the step-by-step working scrolls past, a viva question is answered, then the practical record"></td>
    <td align="center" width="50%"><img src="docs/media/play-working.gif" width="270" alt="Play the working as a 9:16 reel: the student's own swing replays, then each step of the sum appears with a subtitle, from the period to corrected g and the gap from 9.78 m/s²"></td>
  </tr>
  <tr>
    <td align="center"><sub>A demo run, from the Lab to the practical record.</sub></td>
    <td align="center"><sub><b>Play the working</b>: a 9:16 reel of the student's own run. The phone reads each step aloud in English, Hindi, Telugu, Tamil or Kannada.</sub></td>
  </tr>
</table>

### Every number, worked out

The result shows the whole sum, step by step, with the run's own figures:

```
1. Time for the full swings   10 × T = 20.846 s
2. Period                     T = 20.846 s ÷ 10 = 2.0846 s
3. Period squared             T² = 2.0846² = 4.3455 s²
4. Measured g                 g = 4π²L / T² = 4 × 9.8696 × 1.000 m ÷ 4.3455 s² = 9.085 m/s²
5. Angle correction           θ₀ = 43.5°; cos(θ₀/2) = 0.9290; [AGM(1, 0.9290)]² = AGM² = 0.9296
6. Corrected g                g = 9.085 ÷ 0.9296 = 9.77 m/s²
7. Gap from 9.78 m/s²         |9.77 − 9.78| ÷ 9.78 × 100 = 0.1%
```

**Play the working** turns this into a short reel: the camera's own track of the bob replays, then each step appears with a subtitle while the phone speaks it. The spoken lines are filled from the run's numbers, so nothing can be made up; the last scene is the explanation, reworded by the on-device model when one is loaded. The spring gets the same, ending in k.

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
    M -- no --> LITE["Lite<br/>Gemma 3 1B · 700 MB"]
    FULL -. "slow or fails" .-> LITE
    LITE -. "slow or fails" .-> B
```

The app asks before any download. On the OPPO K13 Turbo Pro both models run at about 20 tokens a second ([details](docs/ai-results.md)).

## Does it work?

| Source | What we checked | Result |
| --- | --- | --- |
| **Real lab footage** (IRIS, 80 runs) | Tracking | ≤ 0.1% of frames lost |
| | Angle correction | Raw g drifts 4.4% as the swing dies down; corrected g drifts 1.1% |
| | Mistake detection | Every 45° take flagged `wide_release` |
| **Synthetic clips** (20, known answers) | Main mistake | Right on 17 of 20 |
| **Spring, synthetic** (20 springs, k 8 to 30 N/m, 1.5 px tracking noise) | Spring constant k | Within 0.04% (median, worst 0.12%) with the spring's own mass counted; 4.7% off if it is ignored. 1 run flagged as too fast |
| **Code** | Automated tests | 400+ across physics, rules, AI fallbacks and all five languages |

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
- **One engine, more practicals.** Track, model, check, teach. The pendulum is the first experiment.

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
- **Models:** unmodified Google web builds, mirrored at [sarvan-2187/airlab-models](https://huggingface.co/sarvan-2187/airlab-models). Gemma 3 1B under the [Gemma Terms of Use](https://ai.google.dev/gemma/terms); Gemma 4 E2B under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0).
