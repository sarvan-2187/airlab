# Resonance tube: design

Dec 19, 2026. Screens approved at Gate A. This design is approved together with the plan at Gate B.
Sources: `docs/prompts/santhosh-prompt.md` (Prompt S-3), `docs/prompts/experiment-standard.md`, `research.md`, the screen pictures in this folder.

**The sensing method is not settled yet.** This is written for method A below. The phone test decides, and the human chooses before Gate B.

## What it is for

A Class 11 student lowers the water in a tube while the phone plays a steady tone and shows how loud it is. The student stops at the two loudest points and types each length. The app works out the speed of sound and names what went wrong.

**Goals:** the whole loop (Setup, Capture, Result, Reel, Viva, Record) with the microphone and with the demo; a loud point the student can go back to; numbers a teacher accepts.
**Not goals:** measuring the length with the camera, the speed at 0 °C (neither manual asks for it), more than one tone in one run.
**Would be a failure:** marking a loud point that is only noise; blaming a careful student; a tone that keeps playing after the student leaves the screen.

## Approaches to finding the resonance

| Way | For | Against |
| --- | --- | --- |
| **A. Fixed tone, move the water.** v = 2 f (l₂ − l₁) | The board method. The end correction cancels. Made-up sound: peak found within 1.2 mm | Needs a wide tube with the phone about 1 cm above it. Peaks are 4 to 11 mm wide |
| B. Fixed length, sweep the tone. v = 4 f (l + 0.3 d) | No water to move. About 40 s. Made-up sound: v within 3% | Not the board method. Needs the tube width, and one sweep in open air first. The capture screens would change |
| C. A second phone or a real fork makes the tone | Strongest peaks in the calculation | Needs more equipment, and a fork fades |

**Planned: A,** with a real fork as an option. B replaces it only if A fails the phone test and the human agrees.

**Pass mark for A:** the loudest point is at least 6 dB above the middle level of the pass, twice in a row.

## Decided at Gate A

- Symbols f, l₁, l₂, e, t, d, v. Lengths in cm, as in the manuals.
- Each length is read twice, water falling and then rising. Two readings each, means used.
- Two tones are compared under "Your tones", because NCERT asks for two frequencies. One tone a run.

## Changes from the approved screens

| Change | Why |
| --- | --- |
| A "Type another" box under the eight frequencies, 200 to 1000 Hz | The prompt asks for it, and the fork option needs somewhere to put its number |
| "Use one point only" gives a result marked as rough, from v = 4 f (l₁ + 0.3 d) | NCERT allows it. The `one_resonance` mistake still shows |
| With a real fork there is no "Loudest so far" mark | The fork's sound fades, so the loudest level would be the first strike, not the resonance. The student listens, and the bar helps |
| "You skipped the first loud point" is a second form of the skipped point mistake | Reading the second and third points gives a correct speed but the wrong l₁. Without this the app would say the length was misread |

## Listening

- The sound source and the microphone share one audio clock, `AudioContext.currentTime`. The shared `openMic` is used as it is.
- The app sets the loudness of the tone, not the student. In the first second it aims for -32 dB of full scale, and keeps that for the whole run. At full volume the phone reads -14 dB, and a loud point would overload the microphone.
- If a level still goes above -3 dB, the app turns the tone down and starts that search again.
- The level at f: a single-frequency detector over the latest 4096 samples, about every 20 ms, then the mean of 5.
- Room level: 1 s before the tone starts, at the same frequency.
- **Away level:** the middle of all levels since the tone settled, leaving out levels more than 3 dB above it. So resting at the peak does not raise it.
- **Peak:** the highest smoothed level. It counts only when it is 6 dB above the away level, and the level has since dropped 3 dB.
- States and their words: quiet start, getting louder, quieter again (past it), loudest point (back within 1.5 dB of the peak).
- "Find it again" clears the peak. Saving a length stops the tone and moves to the next step.
- A student may save a length without a marked peak. That reading carries no rise figure.
- The tone stops when the screen is left, the page is hidden, or Stop is tapped. The screen stays awake while it plays.
- Tone against room under 6 dB for 3 s: the "I cannot hear the tone" screen.

## Working out the result

- l₁ and l₂ are the means of their readings. v = 2 f (l₂ − l₁). Expected: 331 + 0.6 t.
- e = (l₂ − 3 l₁) / 2. Expected 0.3 d.
- Uncertainty in v: 2 f √(u₁² + u₂²). Each u is half the gap between the two readings, and never less than 1 mm.
- Only l₁: v = 4 f (l₁ + 0.3 d), flagged as rough, with no e.

## Mistake rules, in this order

Every limit is a named constant marked `// tune`.

| Rule | Fires when | Figure | Severity |
| --- | --- | --- | --- |
| `tone_not_heard` | the smallest rise among marked peaks is under 6 dB | that rise, dB | strong |
| `one_resonance` | no l₂ | 1 | strong |
| `wrong_harmonic` | l₂ / l₁ is over 4 (second skipped) or under 7/3 (first skipped) | the ratio | strong |
| `end_correction_odd` | e is below 0 or above d | e, cm | warn |
| `v_off` | v differs from expected by more than 5% | difference, % | warn |

Checked on 20 000 made-up runs each, all eight tones, tubes 2.5 to 5 cm wide, 2 mm of reading scatter:

| Run | What the app says |
| --- | --- |
| Careful student | No mistake, 100% |
| Second point skipped, or first point skipped | Named, 100% |
| l₁ wrong by 3 cm | A length was misread, over 99% |
| l₂ wrong by 3 cm | Named as misread or v off in 80% (too long) and 96% (too short) |

**What it cannot see:** l₂ a little too long, mostly with the low tones. At 256 Hz, 3 cm is only 4% of the result.

## Demo

- The drawn tube with a water slider (drag, or arrow keys), 4 to 100 cm of air.
- The loudness follows the calculated curve from `research.md`, with noise, and goes through the same detector as the microphone. The tone plays softly.
- "Fill in all 4" types the four lengths for the video.
- Switches: go past the second point (`wrong_harmonic`), misread l₁ by +3 cm (`end_correction_odd`), quiet tone in a noisy room (`tone_not_heard`), hot room 40 °C while Setup says 30 °C. The hot room changes v by under 2%, so it makes no mistake card. It shows why temperature is asked. `one_resonance` comes from "Use one point only".
- `v_off` has no switch, because a real one needs a wrong frequency. The demo's tone can be changed in Setup's text instead, and a test covers the rule.

## Words and languages

- Screens in English. Viva, spoken lines and the record in English, Hindi, Telugu, Tamil, Kannada, machine-written and marked `NEEDS NATIVE REVIEW`.
- Viva per language: 3 for a clean run and 2 for each of the 5 rules, 13 in all, covering every topic in S-3.
- Coach lines are spoken only when the coach voice setting is on, and only while the tone is off. A voice over the tone would spoil the level.

## Shared blocks

No change. The record's diagram follows `RecordPage` on the same sheet, as in the sonometer and Ohm's law. `PlayWorking` shows text, so scene 2 says the quarter and three quarters in words. The drawing in the approved scene 2 is on the Result screen instead.

## Risks

1. Method A fails on the real phone. The phone test answers this before Gate B.
2. A phone maker may route sound to the earpiece while the microphone is open. The same test shows it.
3. Time. The code freeze is Dec 20, 12:00. If the ship gate is not passed by then, the experiment stays Coming soon.

## Left to the builder

File-internal names, drawing details, and the exact wording where the screens show none.
