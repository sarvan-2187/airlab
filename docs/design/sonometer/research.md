# Sonometer: what the board wants

Phase 1 research, Dec 19, 2026. Aim part (i) only: frequency and length at constant tension.

## Sources read

| Short name | What it is | What was read |
| --- | --- | --- |
| **NCERT** | Laboratory Manual Physics, Class XI, Experiment 15, pp. 109 to 113 (2025-26 reprint), [kelm107.pdf](https://ncert.nic.in/pdf/publication/sciencelaboratorymanuals/classXI/physics/kelm107.pdf) | The whole of part (i), precautions, errors, self-assessment |
| **CBSE** | Class XI practical list 2023-24, [BYJU'S copy](https://cdn1.byjus.com/wp-content/uploads/2023/05/CBSE-Class-11-Physics-Practicals-2023-24.pdf) | Section B, experiments 8 and 9 |
| **TN** | Tamil Nadu Higher Secondary First Year Physics Practical, experiment 9, pp. 301 to 303, [BYJU'S copy](https://cdn1.byjus.com/wp-content/uploads/2019/08/Tamil-Nadu-Board-Class-11_Physics-Practical-Book.pdf) | The whole experiment |
| **Viva list** | Write-up of the length and tension experiment, [selfstudys.com](https://www.selfstudys.com/sitepdfs/i9INkngiLO3b0C4FIKRR) | Precautions, errors, 38 viva questions. Not an official source |

**Not confirmed:** the current (2026-27) CBSE list. The official PDF links returned "not found". The experiment is in the 2023-24 list and in NCERT's 2025-26 reprint. AP and Telangana: no official list naming this experiment was found, so the app must not claim it is in theirs.

## The board version

**Aim** (NCERT and TN, same words): To study the relation between frequency and length of a given wire under constant tension using a sonometer.

**Apparatus:** sonometer, six tuning forks of known frequencies, metre scale, rubber pad, paper rider, hanger with half-kilogram weights, wooden bridges. AirLab replaces the forks, the pad and the rider with the phone's microphone.

**Formula, in the manuals' own symbols:**

```
n = (1 / 2l) √(T / m)
For a given m and fixed T:  n ∝ 1/l,  so  n l = constant
```

n: frequency of the fundamental (Hz). l: length between the wedges. T = M g, where M includes the hanger. m: mass per unit length of the wire (kg/m).

**Table:** NCERT has n (Hz), l (cm), 1/l (cm⁻¹), n l (Hz cm), for six forks. TN has n (Hz), l, n l.

**Graphs:** both manuals draw two.
1. l against n: a curve.
2. 1/l against n: a straight line. **n is on the x axis and 1/l on the y axis.** NCERT: start both axes from zero and see whether a line from the origin lies evenly between the points.

**Calculation:** work out 1/l and n l for each reading, then plot.

**Result wording:**
- TN: "For a given tension, the resonant length of a given stretched string varies as reciprocal of the frequency" and "The product nl is a constant and found to be ___ (Hz m)".
- NCERT says the same, without a blank for the number.

**Precautions (NCERT):** grease the pulley so friction is small; no kinks, uniform wire; bridges perpendicular to the wire; strike the fork on a soft pad; take the load off at the end.

**Sources of error (NCERT):** friction at the pulley, so the tension is less than Mg; wire not rigid or uniform; bridges not sharp; error in measuring l.

## Where the prompt and the manuals differ

The experiment standard says to use the manual's symbols, units and layout, so the screens follow the manual. Each of these is a Gate A choice.

| Prompt S-1 | Manuals | Used on the screens |
| --- | --- | --- |
| f for frequency | n | **n** |
| μ for mass per length | m | **m**, with M for the hung mass |
| Graph of f against 1/l | 1/l (y) against n (x), through the origin | **The manual's axes.** The fit still gives n l |
| f × l in Hz m | NCERT Hz cm, TN Hz m | **Hz m** |
| 1/l in 1/m | cm⁻¹ (NCERT), m⁻¹ (TN) | **m⁻¹**, so it matches Hz m |
| At least 5 lengths | Six forks | **5 minimum, 6 suggested** |

## Ten common viva questions

From NCERT's self-assessment (N) and the viva list (V), reworded.

1. What are stationary waves, and when do they form? (N, V)
2. Where are the nodes and antinodes on your wire? (N): nodes at the bridges, antinode in the middle.
3. What is the fundamental frequency? (V): the lowest one; the wire moves as one loop.
4. What are the ratios of the first three harmonics of a string fixed at both ends? (N): 1 : 2 : 3.
5. State the law of length. (V)
6. State the law of tension. (V): n ∝ √T, so four times the tension doubles n.
7. What does the hollow box do? (V): it vibrates with the wire and makes the sound louder.
8. Why are there holes in the box? (V): they let the air inside join the air outside.
9. What is resonance, and why does the paper rider jump? (V)
10. For the same tension and material, what changes if the wire is thicker? (N): m is larger, so n is lower for the same l.

## What students find hard

Our judgement, not from a source:
- Which length counts: only the part between the bridges.
- The mass of the hanger is part of M.
- n l constant means n falls as l grows. Many read "constant" as "n does not change".
- A straight line for 1/l, not for l.
- Hearing the fundamental and not an overtone.

Words that need a plain gloss: fundamental, overtone, tension, mass per unit length, reciprocal, resonance, wedge (we say bridge).

## What the numbers look like

Worked out from the formula, with g = 9.78 m/s². Steel density 7850 kg/m³.

A 0.25 mm steel guitar string has m ≈ 0.39 g/m. The demo uses 0.40 g/m.

| Hung mass M | n l | n at 100 cm | at 60 cm | at 25 cm | at 10 cm |
| --- | --- | --- | --- | --- | --- |
| 1.0 kg (1 litre bottle) | 78.2 Hz m | 78 Hz | 130 Hz | 313 Hz | 782 Hz |
| 2.0 kg (2 litre bottle) | 110.6 Hz m | 111 Hz | 184 Hz | 442 Hz | 1106 Hz |

So at home, with 1 kg, any length over about 75 cm falls below 100 Hz, where a phone microphone is weak. The coach should suggest **25 to 60 cm**. That is 2.4 times from longest to shortest, enough for the `narrow_range` rule (1.6 times).

## Risks to settle in the plan

1. **A steady length error is not caught.** If every length is read 2 cm too long, n l drifts with l and the line misses the origin, but no single reading is an outlier. If the lengths are taken in order, this looks the same as `tension_drift`. Reading the lengths in mixed order separates the two. Decide at Gate B.
2. **Plucking at the middle removes the 2nd harmonic, not the 3rd.** So a wrong pitch may sit near 3 times, not only 2 times. `octave_jump` checks 2 times and half; 3 times would land in `outlier_length` with the wrong advice.
3. **A hard pluck starts sharp.** The wire stretches, so the note falls slightly as it dies away. The 0.1 to 1.0 s window and the median reduce this.
4. **Safety.** A loaded steel wire can snap. Setup must say: keep your face away from the wire, feet away from the weight.

## What the first sound tests showed (Dec 19, on the laptop)

A YIN pitch detector, 4096 samples, tried on made-up sounds. The phone results are in the next section.

| Sound | Result, 110 to 600 Hz |
| --- | --- |
| Steady tone, and plucks with no noise | Error under 0.01 Hz |
| Plucks with noise 20 dB below the note | Error up to 0.3 Hz |
| Plucks with noise 10 dB below the note | Error up to about 1 Hz, and fewer clear frames. Misses the 0.5 Hz target |
| Chrome's fake microphone, 220 and 440 Hz | 220.00 and 440.00 Hz, under 4 ms a frame |

**Plucking near a bridge did not cause an octave jump.** Even at 5% of the length from the bridge, the detector still read 220.0 Hz. What did cause it was the wire touched at its middle: it then moves in two loops and reads 440.0 Hz. So the mistake card and the demo switch say "finger left on the middle", not "plucked near the bridge".

Screens: the "Sonometer screens" canvas, 46 frames, with pictures of every frame in this folder.

## What the phone showed (Dec 19, vivo V29e, Chrome)

The sounds were made up and played through a speaker. **No real wire has been tested yet**, and the README says so. The test page used the app's own microphone, pitch and pluck code, not the full app.

| Check | Result | Pass? |
| --- | --- | --- |
| 440 Hz tone from a laptop | Median 440.03 Hz, within 0.5 Hz for 5.9 s | Yes |
| 440 Hz tone from the phone's own speaker | Median 439.98 Hz, within 0.5 Hz for 3.8 s | Yes |
| 220 Hz tone from the phone's own speaker, 12 dB above the room | Median 220.31 Hz. Single blocks wander, so it held within 0.5 Hz for only 0.3 s. Medians over 0.8 s were 0.1 to 0.7 Hz high | No. Off by 0.3% at most |
| 15 plucks, stopped with a finger: 276.5, 368.7 and 442.4 Hz | 15 of 15 clear, 0.3 to 0.5 Hz high (about 0.1%), spread under 0.1 Hz | Yes |
| 5 plucks, 1.6 s apart, never stopped: 368.7 Hz | 5 of 5 clear, 0.5 Hz high | Yes |
| Taps and noises that were not a ringing wire | None accepted as a note | Yes |
| Time per block | Median 7 ms, a few up to 55 ms (target 25 ms). No blocks missed while listening to the laptop | Median only |
| Quiet room | 41 to 46 dB below full scale | Yes, under the loud room limit of 35 dB |

The limits marked `// tune` were left as they are.

A weak pluck is the main risk. In made-up noise, 5 of 5 plucks were read within 0.4 Hz from 19 dB above the room upwards. At 13 dB, 3 of 5 were read and the rest came back unclear. None gave a badly wrong note.

Still to do: a real steel wire on the phone, with two lengths and five plucks each.
