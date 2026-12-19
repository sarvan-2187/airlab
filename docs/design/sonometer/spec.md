# Sonometer: design

Dec 19, 2026. Screens approved at Gate A. This design is approved together with the plan at Gate B.
Sources: `docs/prompts/santhosh-prompt.md` (Prompt S-1), `docs/prompts/experiment-standard.md`, `research.md`, the screen pictures in this folder.

## What it is for

A Class 11 student sets a wire length, plucks, and the phone measures the note. Five or more lengths show that n × l stays constant. In the usual lab method the student matches tuning forks by ear, which is slow. AirLab also says which reading is wrong and why.

**Goals:** the whole loop (Setup, Capture, Result, Reel, Viva, Record) with a microphone and with the demo; numbers a teacher accepts; no silent corrections.
**Not goals:** the tension law, tuning-fork matching, saving sound, reading the length with the camera.
**Would be a failure:** a confident number from noise; a wrong reading "fixed" without telling the student; a demo that bypasses the real detector.

## Decided at Gate A

- The manuals' symbols: n, l, m, M, T. n × l in Hz m, 1/l in m⁻¹.
- Graph with 1/l up and n across, both from zero.
- A wrong reading stays in the table and on the graph, marked, and is left out of the mean.
- The overtone card and demo switch say "finger left on the middle", because that is what caused the jump in our sound tests.

## Approaches to hearing the pluck

| Way | For | Against |
| --- | --- | --- |
| **A. Read the platform's analyser about 30 times a second, pass each block to a pure "pluck catcher"** | Uses `openMic()` as it is; the logic is tested without a browser; the demo feeds the same path | A very slow phone gives fewer frames per pluck |
| B. Record two seconds, then analyse | Simple | No live spectrum or level, slower feedback |
| C. AudioWorklet | Never misses samples | More code, a separate worklet file to cache offline |

**Chosen: A.** One pluck gives up to 25 blocks, and 5 clear ones are enough.

## Measuring one note

- Block: the newest 4096 samples. Time: `AudioContext.currentTime`.
- `pitch()`: YIN with parabolic interpolation, 70 to 2200 Hz, clarity 0 to 1. A block counts when clarity is 0.85 or more.
- **Pluck starts** when the level is 12 dB above the room and 6 dB above the level 0.1 s earlier.
- **Analysed:** blocks that lie wholly between 0.1 s and 1.0 s after the start. The note is their median.
- **A clear pluck** has at least 5 clear blocks, they are at least half of all blocks, and 80% of them agree within 2% (a voice slides about, a wire does not).
- **A reading** closes after 3 clear plucks, or after 5 tries. Its n is the median of the clear plucks. Its spread is (highest − lowest) / median. With no clear pluck nothing is saved and the student is asked to try again.
- The microphone stops when the reading closes, after 20 s without a pluck, when the page is hidden, or when the student leaves.
- The room is measured for 1 s first. Above −35 dB full scale the "room is too loud" screen shows, with "Continue anyway".

All limits here are starting values, marked `// tune`, until the phone test.

## Working out the result

- For each reading: 1/l, n × l.
- Used readings: those not marked by rule 1, 3 or 4.
- n × l: mean and sample standard deviation of the used readings. No value if fewer than 2 are used.
- Fit n = k (1/l) through the origin, and a second fit with an intercept.
- **Origin note** (not a mistake rule): when the intercept is more than 3% of the largest n, the graph says the line misses the origin and to check where the lengths are measured from. A 2 cm misreading of every length gives about 4%.
- Theory, only when M and m are given: k = ½ √(M g / m), g = 9.78 m/s². Difference = (mean / k − 1) × 100%.

## Mistake rules, in this order

| Rule | Fires when | Figure | Severity |
| --- | --- | --- | --- |
| `pitch_unclear` | a reading has fewer than 2 clear plucks, or its spread is over 2% | spread % or clear plucks | strong |
| `too_few_lengths` | fewer than 5 different lengths | number of lengths | strong |
| `octave_jump` | n × l is within 5% of 2 or 3 times the main group (an overtone is never lower, so ½ goes to `outlier_length`) | the ratio | strong |
| `outlier_length` | n × l differs from the median by more than 5%, and rule 3 did not mark it | difference % | warn |
| `narrow_range` | longest length measured is less than 1.6 times the shortest | the ratio | warn |
| `tension_drift` | n × l changes by more than 3% from first to last reading, steadily (correlation 0.8 or more), and more closely with order than with length | change % | warn |

Two additions to S-1:
1. `octave_jump` also checks **3 times**. A wire touched a third of the way along reads 3 times too high, and "measure the length again" would be the wrong advice.
2. `tension_drift` compares order with length. Simulated with 0.5% scatter, 1% slip a reading was caught every time with mixed lengths. A 2 cm error in every length was never called drift, and gave the origin note 97% of the time. With lengths taken in order the two are confused about half the time, so the coach asks for mixed lengths.

## Demo

- The drawn sonometer from the screens: drag the bridge (or use arrow keys), tap Pluck.
- Karplus-Strong sound at n = k / l with k = 110.6 Hz m goes to the same analyser and catcher, and to the speaker. No microphone permission is asked for.
- Switches, each causing one rule: finger left on the middle (`octave_jump`), length read 8 cm too long (`outlier_length`), weight slips 1% each reading (`tension_drift`), noisy room (`pitch_unclear`). `too_few_lengths` and `narrow_range` happen by stopping early or keeping the lengths close, so they need no switch.
- "Fill in 6 readings" plays the whole set quickly through the same detector, for the video and the tests.

## Words and languages

- Screens in English. Viva, spoken lines and the record in English, Hindi, Telugu, Tamil, Kannada. Translations are machine-written and marked `NEEDS NATIVE REVIEW`.
- Viva per language: 3 for a clean run and 2 for each of the 6 rules, 15 in all, covering every topic in S-1.
- Coach lines are spoken only when the existing coach voice setting is on, and never while listening, or the phone would hear itself.

## Shared blocks: needs Sarvan's yes

| Block | Change | Without it |
| --- | --- | --- |
| `RecordPage` | optional `graph` after Observations; "Graph" heading in five languages | The graph goes below the record |
| `PlayWorking` | a step may carry an optional `figure` | Scene 4 shows the equation n = k (1/l) in words and numbers |
| Runs | JSON export for platform runs is missing | Reported to Sarvan; not built here |

Both changes are optional props, so other experiments look the same. The build does not wait for the answer.

## Limits we state

The phone hears the room. Below 100 Hz a phone microphone is weak. Short wires ring briefly. Noise 10 dB below the note gave errors up to about 1 Hz on the laptop, outside the 0.5 Hz target.

## Left to the builder

File-internal names, spectrum drawing details, exact CSS, the order of options in the viva.
