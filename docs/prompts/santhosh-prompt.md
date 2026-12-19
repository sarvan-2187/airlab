# Santhosh: three experiments

You build experiments 3, 4 and 5: **sonometer**, **Ohm's law with a rheostat**, and the **resonance tube**. The first and third use the microphone and share one audio module. The second uses typed meter readings and a drawn circuit.

## How to run

1. `git checkout main && git pull`, then `git checkout -b exp/<id>`.
2. Open Claude Code in the repo root, paste **one** prompt below, and stay with it. It stops twice for you:
   - **Gate A**: approve the screens;
   - **Gate B**: approve the plan.

   Reply "screens approved" and "plan approved" when you are happy, or ask for changes.
3. Run the prompts in order: S-1, then S-2, then S-3. Start S-2's design (Phases 1 to 3) while S-1 is building, if your usage allows.
4. Phase 5 (code) needs the experiment platform from Sarvan's Prompt 0 on `main`. Sarvan will message you when it lands, expected around 16:00 on Dec 19. Until then, do Phases 1 to 4.

## Timeline (IST)

| When | You |
| --- | --- |
| Dec 19, 12:00 to 16:00 | S-1 sonometer: research, screens (Gate A), brainstorm and plan (Gate B), mic spike on the OPPO |
| Dec 19, 16:00 to 24:00 | S-1 build, after the platform lands. S-2 design in parallel |
| Dec 20, 08:00 to 11:30 | S-1 ship gate. S-2 build if time allows |
| Dec 20, 12:00 | Code freeze for the prototype: only experiments that pass the ship gate are shown |
| After Dec 20 | S-2 and S-3 for the finale (Top 15 out Dec 22, finale Dec 26 to 27) |

Be honest at each gate about what fits. One experiment that works end to end beats three half-built ones.

---

## Prompt S-1: Sonometer (frequency and length of a stretched wire)

```text
You are working on AirLab, an offline phone app that watches a student's physics practical, finds the mistake, explains it, and runs a viva. Read CONTEXT.md, AGENTS.md and docs/prompts/experiment-standard.md first, and docs/experiment-platform.md if it exists. Follow the standard's workflow exactly: Phase 1 research, Phase 2 screens artifact then GATE A (stop and wait for "screens approved"), Phase 3 superpowers brainstorming and writing-plans then GATE B (stop and wait for "plan approved"), Phase 4 spike, Phase 5 build, Phase 6 ship gate. Never skip a gate. Never add experiment if-branches to App.tsx, Setup.tsx, Live.tsx or Result.tsx; use the experiment registry.

EXPERIMENT: sonometer (id `sonometer`), Class 11.
Aim (confirm the exact wording in Phase 1): to study the relation between the frequency and the length of a given wire under constant tension using a sonometer.

WHAT THE PHONE DOES
The board method matches tuning forks by ear with a paper rider, which is slow and subjective. In AirLab the student sets a vibrating length with the bridges, plucks the wire at its middle, and the phone's microphone measures the frequency directly. Five or more lengths give f against 1/l, a straight line through the origin, so f × l stays constant.

APPARATUS
Lab: sonometer, wire, hanger with slotted masses, two bridges, metre scale.
Home: a steel guitar string or thin steel wire over a wooden box or a sturdy cardboard box, two pencils as bridges, a filled water bottle as the hanging mass. Say clearly: do not use a rubber band, its tension changes with length, so the law fails.

INPUTS (Setup)
Vibrating length l for each reading (cm, typed, range 10 to 100 cm). Optional: hanging mass M (kg) and the wire's mass per unit length μ (g/m) to compare the slope with theory. Language.

CAPTURE
- Microphone through the platform's audio input service, with echoCancellation, noiseSuppression and autoGainControl all OFF (these filters bend pitch and level). Timestamps from AudioContext.currentTime.
- Show a live level meter and a simple spectrum with the detected peak.
- For each length: the student types l, taps "Listen", plucks. Detect the pluck onset (energy jump), analyse 0.1 to 1.0 s after it, take the median pitch of frames whose confidence passes a threshold. Ask for 3 plucks per length; use the median; show the spread.
- Pitch method: YIN or normalised autocorrelation on 2048 to 4096 samples at the device rate, with parabolic interpolation. Target better than 0.5 Hz at 100 to 600 Hz. Reject frames below a confidence threshold.
- Readings table grows as the student goes: l (cm), f (Hz), 1/l (1/m), f × l (Hz m).

ANALYSIS (packages/physics/src/experiments/sonometer/)
- For each length: f (median of plucks), spread.
- Fit f = k × (1/l) through the origin; also fit with an intercept to check it is small.
- Mean and spread of f × l. Result: "f × l is constant: ___ ± ___ Hz m, so frequency is inversely proportional to length."
- If M and μ are given: theory slope k = (1/2)√(Mg/μ); show % difference.

MISTAKE RULES (in this order; starting thresholds, mark // tune)
1. pitch_unclear: fewer than 2 of 3 plucks gave a confident pitch, or plucks differ by more than 2%. Fix: pluck at the middle, firmly, and keep the room quiet.
2. too_few_lengths: fewer than 5 lengths. Fix: take at least 5 lengths across the wire.
3. octave_jump: a reading's f × l is close to 2× or 0.5× the median (within 5%). The mic caught an overtone. Fix: pluck at the middle, not near a bridge. Never silently correct it.
4. outlier_length: one reading's f × l differs from the median by more than 5%. The length was probably misread. Fix: measure between the bridge edges.
5. narrow_range: longest length is less than 1.6× the shortest. The graph cannot show the law. Fix: spread the lengths out.
6. tension_drift: f × l rises or falls steadily through the readings by more than 3%. The hanging mass moved or the wire slipped.

RESULT SCREEN
Hero: f × l = ___ Hz m (constant). The graph of f against 1/l with the fitted line through the origin. The readings table. Mistake card. Working steps.

PROFESSOR REEL (4 to 6 steps, poses from the standard)
1 (pose 1) Your readings. 2 (pose 3) For each length, f × l. 3 (pose 2) The values stay about the same. 4 (pose 5) Graph of f against 1/l: a straight line through the origin. 5 (pose 7) Result: f is inversely proportional to l. 6 (pose 8) What it means: halve the length, double the pitch, like pressing a guitar string.

VIVA TOPICS (all five languages)
Why a shorter wire gives a higher note; what happens if tension is made 4 times (f doubles); what resonance is; why the paper rider jumps in the lab method; why we pluck at the middle (fundamental); what μ is; why f × l stays constant; one question per mistake rule.

RECORD
Board layout from Phase 1: aim, apparatus, formula f = (1/2l)√(T/μ), table (S.No, l, f, 1/l, f × l), graph, result, precautions (wire free of kinks, bridges sharp, mass steady, quiet room), sources of error.

DEMO MODE
A drawn sonometer: drag a bridge to set l, tap "Pluck". Synthesise the sound with Karplus-Strong in Web Audio at f = k/l, route it into the SAME analyser and pitch function as the mic (and to the speaker so the student hears it). Toggles to cause each mistake on purpose: pluck near the bridge (octave jump), misread a length (+8 cm), tension drift (k falls 1% per reading), noisy room.

SPIKE (Phase 4; run it alongside the screens, finish before Gate B)
On the OPPO over HTTPS: getUserMedia audio with the three filters off; play a 220 Hz and a 440 Hz tone from another phone's tone app; show the detected pitch. Pass: within 0.5 Hz, stable for 1 s. Then pluck a real string or a guitar. Report numbers.

SHARED WORK
Build the pitch detector as apps/web/src/sensors/pitch.ts (pure function on Float32Array, unit-tested) so the resonance tube can reuse it. If the platform's audio input service is missing anything, add it there and tell Sarvan.

LIMITS TO STATE HONESTLY
The mic hears room noise; a phone mic below 100 Hz is weak; very short lengths give high notes that ring briefly.
```

---

## Prompt S-2: Ohm's law and resistivity with a rheostat

```text
You are working on AirLab, an offline phone app that watches a student's physics practical, finds the mistake, explains it, and runs a viva. Read CONTEXT.md, AGENTS.md and docs/prompts/experiment-standard.md first, and docs/experiment-platform.md if it exists. Follow the standard's workflow exactly: Phase 1 research, Phase 2 screens artifact then GATE A (stop and wait for "screens approved"), Phase 3 superpowers brainstorming and writing-plans then GATE B (stop and wait for "plan approved"), Phase 4 spike, Phase 5 build, Phase 6 ship gate. Never skip a gate. Never add experiment if-branches to App.tsx, Setup.tsx, Live.tsx or Result.tsx; use the experiment registry.

EXPERIMENT: Ohm's law and resistivity of a wire, using a rheostat (id `ohms-law`), Class 12. The mentor asked for the rheostat experiment by name.
Aim (confirm in Phase 1): to determine the resistivity of a given wire by plotting a graph of potential difference against current.

WHAT THE PHONE DOES
The student changes the current with the rheostat and types each pair of voltmeter and ammeter readings into a fast, phone-friendly readings table. AirLab draws the V–I graph live as each reading goes in, takes R from the slope, works out ρ, and checks the readings for the usual mistakes (too few, bunched, not through the origin, wire heating, a misread point, a wrong diameter). Be honest in the copy: in this experiment the phone checks the readings and the graph; it does not watch the meters. Reading analog meters with the camera can come later via Rohith's needle reader (put that idea in docs/FINALE.md, do not build it).

APPARATUS
Lab: battery or eliminator, plug key, rheostat, ammeter, voltmeter, resistance wire on a board, screw gauge, metre scale, connecting wires.
Home: not practical (meters needed). Say so; demo mode covers home use.

INPUTS (Setup)
Wire length l (cm), wire diameter d (mm; mean of 3 or more readings; leave a hook for a saved screw-gauge measurement later), material (nichrome, constantan, manganin, copper, not sure), ammeter unit (A or mA) and least count, voltmeter least count.

CAPTURE: THE READINGS TABLE
- One row per rheostat setting: V (V), I (A or mA). Numeric keypad, Next moves to the next field, swipe to delete a row, undo.
- The live V–I graph updates as each row is added; a point far off the line turns amber at once, with "check this reading".
- Coach lines: "Take 5 or more readings across the range", "Switch off between readings so the wire stays cool".

ANALYSIS (packages/physics/src/experiments/ohms-law/)
- Least squares: V = R I + c (with intercept) and V = R I (through origin). R from the slope (Ω), with its uncertainty from the fit.
- ρ = R π d² / (4 l) in Ω m. Compare with the material's table value (find and cite values in Phase 1).
- Linearity: R from the lower half of the currents against the upper half.

MISTAKE RULES (in this order; starting thresholds, mark // tune)
1. too_few: fewer than 5 readings. Fix: take at least 5.
2. narrow_range: largest current is less than 2× the smallest. Fix: use the rheostat across its whole range.
3. outlier: one point is more than 3 times the median residual and more than 5% off the line. Fix: re-read that setting.
4. not_through_origin: |c| is more than the larger of 2 voltmeter least counts and 5% of V max. A zero error in a meter, or a loose contact. Fix: check both meters read zero with the key open; tighten the terminals.
5. heating: upper-half R is more than 5% above lower-half R. The wire warms up as current grows. Fix: keep the current small and open the key between readings.
6. rho_suspect: ρ differs from the chosen material by more than 25%. The diameter enters squared, so a small slip in d makes a big error. Fix: measure d with the screw gauge at several places.

RESULT SCREEN
Hero: ρ = ___ × 10⁻⁶ Ω m, and R = ___ Ω from the slope. The V–I graph with the fitted line. % difference from the table value for the material. Mistake card. Working.

PROFESSOR REEL (4 to 6 steps)
1 (pose 1) Your readings. 2 (pose 5) The graph of V against I is a straight line. 3 (pose 3) Its slope is the resistance R. 4 (pose 4) Area of the wire, π d² / 4. 5 (pose 5) ρ = R A / l with your numbers. 6 (pose 7) Result and how close it is to the material's value.

VIVA TOPICS
What a rheostat does (variable resistor); why the voltmeter is in parallel and the ammeter in series; why a thin, long wire; why open the key between readings; what happens to R if the wire is twice as long, or twice as thick; why ρ depends on the material only; Ohm's law and when it fails (heating); one question per mistake rule.

RECORD
Board layout: aim, apparatus, circuit diagram (simple drawn SVG), formula, table (S.No, V, I, V/I), graph, calculation, result, precautions, sources of error.

DEMO MODE
A drawn circuit: cell, plug key, rheostat with a draggable slider, ammeter and voltmeter with analog needles and the digital value. "Take reading" adds the current V and I with realistic reading noise (half a least count). Toggles: meter zero error (+0.1 V), heating on, misread one reading, too few readings, wrong diameter (0.5 mm typed for 0.4 mm). The demo writes into the same readings table and analysis as real typing.

SPIKE (Phase 4)
No sensor risk. Spike the readings-table UX instead: on the OPPO, time how long typing 6 readings takes; target under 40 s, one-handed, with no keyboard covering the active row.

SHARED WORK
Build the readings table as a reusable component (apps/web/src/components/ReadingsTable.tsx) with a column definition (name, unit, least count, range). Tell Rohith and Sarvan: the tangent galvanometer, vernier and screw gauge will use it.
```

---

## Prompt S-3: Resonance tube (speed of sound)

```text
You are working on AirLab, an offline phone app that watches a student's physics practical, finds the mistake, explains it, and runs a viva. Read CONTEXT.md, AGENTS.md and docs/prompts/experiment-standard.md first, and docs/experiment-platform.md if it exists. Follow the standard's workflow exactly: Phase 1 research, Phase 2 screens artifact then GATE A (stop and wait for "screens approved"), Phase 3 superpowers brainstorming and writing-plans then GATE B (stop and wait for "plan approved"), Phase 4 spike, Phase 5 build, Phase 6 ship gate. Never skip a gate. Never add experiment if-branches to App.tsx, Setup.tsx, Live.tsx or Result.tsx; use the experiment registry.

EXPERIMENT: speed of sound in air using a resonance tube, by two resonance positions (id `resonance-tube`), Class 11.
Aim (confirm in Phase 1): to determine the velocity of sound in air at room temperature using a resonance tube by two resonance positions.

WHAT THE PHONE DOES
The phone replaces the tuning fork: its speaker plays a steady tone of known frequency at the tube's mouth while its microphone listens. As the student slowly changes the air column (lowers the water or raises the tube), the loudness jumps at resonance. AirLab shows a loudness meter, marks the loudest point, and the student reads and types the length there. First resonance l1, second resonance l2, then v = 2 f (l2 - l1). If the student has a real tuning fork, a "use my fork" mode measures its frequency with the mic first (reuse the sonometer's pitch detector).

APPARATUS
Lab: resonance tube apparatus with water reservoir, tuning forks, metre scale, thermometer.
Home: a PVC or thick paper tube 60 to 80 cm long, 3 to 5 cm wide, lowered into a tall bucket of water; a tape measure; a thermometer if available.

INPUTS (Setup)
Frequency f (pick from the standard fork set 256, 288, 320, 341.3, 384, 426.7, 480, 512 Hz, or type one; default 512 Hz; show the expected l1 and l2 for the chosen f so the student knows the tube is long enough), room temperature t (°C, default 30), tube inner diameter d (cm, for the end-correction check).

CAPTURE
- Tone generator: Web Audio oscillator at f, volume set by the student.
- Mic through the platform audio input service (echo cancellation, noise suppression and auto gain OFF). Measure the level in a narrow band around f (Goertzel or a band-pass FFT bin), smoothed, so other room noise does not count.
- Loudness meter with a peak-hold marker. "Mark first resonance" and "Mark second resonance" buttons freeze the peak; the student types the length at that point (cm). Allow repeating each resonance 2 to 3 times (approach from above and below) and use the mean.

ANALYSIS (packages/physics/src/experiments/resonance-tube/)
- v = 2 f (l2 - l1). End correction e = (l2 - 3 l1) / 2; expected about 0.3 d.
- Expected speed at room temperature: v ≈ 331 + 0.6 t m/s; % difference.
- Optional: speed at 0 °C, v0, as some boards ask (decide from Phase 1 research).

MISTAKE RULES (in this order; starting thresholds, mark // tune)
1. tone_not_heard: the band level at f never rises above the room level by 6 dB. Fix: louder tone, phone closer to the mouth, quieter room.
2. one_resonance: only l1 marked. Fix: lower the water further to find the second resonance (about three times the first).
3. wrong_harmonic: l2 / l1 is closer to 5 than to 3. The second mark is really the third resonance. Fix: look for a louder point in between.
4. end_correction_odd: e is negative or larger than d. One of the lengths was misread. Fix: read the water level at the bottom of the curved surface, at eye level.
5. v_off: v differs from 331 + 0.6 t by more than 5%. Fix: check the frequency and the lengths.

RESULT SCREEN
Hero: v = ___ m/s at t °C. Expected value and % difference. l1, l2, end correction. Mistake card. Working. A small drawing of the tube with the two resonance lengths and the quarter and three-quarter wavelength loops.

PROFESSOR REEL (4 to 6 steps)
1 (pose 1) Your two resonances. 2 (pose 3) The first fits a quarter wavelength, the second three quarters. 3 (pose 4) So l2 - l1 is half a wavelength. 4 (pose 5) v = 2 f (l2 - l1) with your numbers. 5 (pose 7) Result, against the expected speed at your room temperature. 6 (pose 8) What it means.

VIVA TOPICS
What resonance is; why the second length is about three times the first; what end correction is and why two positions remove it; why speed rises with temperature; why we read at the bottom of the meniscus; why the tube must be vertical; one question per mistake rule.

RECORD
Board layout: aim, apparatus, formula, table (S.No, f, l1 up and down, l2 up and down, means), calculation, result, precautions, sources of error.

DEMO MODE
A drawn tube with a water-level slider. The simulated loudness at f follows a resonance curve with peaks at l = (2n - 1) λ/4 - e, with realistic width and noise. It feeds the same peak marker. The tone can play so the student hears the setting. Toggles: wrong harmonic, misread length (+3 cm), quiet tone, hot room (t = 40 °C).

SPIKE (Phase 4: this is the risky one, do it before anything else)
On the OPPO over HTTPS with a real tube or bottle: play the tone and record the band level while slowly changing the air column. Pass: the resonance peak stands at least 6 dB above the level away from resonance, twice in a row. If the peak is too weak with speaker and mic on the same phone, try the fixed-length frequency sweep instead (sweep 200 to 1500 Hz, find resonant f, v = 4 f (L + 0.3 d)). Report both numbers to the human before Gate B; the human chooses the method.

REUSE
The pitch detector from apps/web/src/sensors/pitch.ts (sonometer) for "use my fork" mode; the platform audio input service.
```
