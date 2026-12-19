# Resonance tube: what the board wants

Phase 1 research, Dec 19, 2026. Two resonance positions, with the phone as the source of the tone and as the loudness meter.

## Sources read

| Short name | What it is | What was read |
| --- | --- | --- |
| **NCERT** | Laboratory Manual Physics, Class XI, Experiment 16, pp. 114 to 118 (2025-26 reprint), [kelm107.pdf](https://ncert.nic.in/pdf/publication/sciencelaboratorymanuals/classXI/physics/kelm107.pdf) | The whole experiment |
| **CBSE** | Class XI practical list 2023-24, [BYJU'S copy](https://cdn1.byjus.com/wp-content/uploads/2023/05/CBSE-Class-11-Physics-Practicals-2023-24.pdf) | Section B, experiment 10 |
| **TN** | Tamil Nadu Higher Secondary First Year Physics Practical, experiment 5, pp. 293 to 294, [BYJU'S copy](https://cdn1.byjus.com/wp-content/uploads/2019/08/Tamil-Nadu-Board-Class-11_Physics-Practical-Book.pdf) | The whole experiment |
| **Phone papers** | [arXiv 1812.06732](https://arxiv.org/abs/1812.06732) (phone and a cardboard tube, within 3%), [arXiv 2208.02671](https://arxiv.org/abs/2208.02671) (frequency against 1/length) | Method and result |

No source was found that measures loudness against water level with one phone doing both jobs. The phone test before Gate B has to answer that. The current (2026-27) CBSE list and the AP and Telangana lists were not checked.

## The board version

**Aim** (CBSE): To find the speed of sound in air at room temperature using a resonance tube by two resonance positions.

**Apparatus** (NCERT): resonance tube, tuning fork of known frequency (480 or 512 Hz preferred), rubber pad, thermometer, spirit level, set square, beaker, water.

**Formula:**

```
λ/4 = l1 + e      3λ/4 = l2 + e      e = 0.6 r = 0.3 d
λ = 2 (l2 - l1)   v = 2 f (l2 - l1)
```

NCERT writes the frequency as ν, TN as n. Prompt S-3 uses f, and so do the screens. This is a Gate A choice: ν looks almost the same as v.

**Method:** hold the fork about 1 cm above the open end. Lower the water very slowly. Read each resonance length with the water falling and again with it rising, and take the mean. The second length is about three times the first. Repeat with a second fork and take the mean of the two speeds. TN asks for three forks.

**Table** (NCERT): frequency, S.No., l1 falling, rising, mean, l2 falling, rising, mean, in cm.

**Result wording** (NCERT): "The velocity of sound v in air at room temperature is ... m/s". Neither manual asks for the speed at 0 °C.

**Precautions:** tube vertical; quiet room; move the water very slowly; fork about 1 cm above the tube without touching; measure the temperature more than once.

**Sources of error:** water vapour raises the speed; the tube may not be equally wide; wind.

## Ten viva questions

1. What is resonance?
2. Where are the node and the antinode? Node at the water, antinode just above the open end.
3. Why is the second length about three times the first?
4. What is the end correction, and why does it cancel?
5. How does the speed change with temperature?
6. Why must the tube be vertical?
7. Why is the second resonance fainter?
8. Is the second resonance an overtone? No. The frequency is the same; the length changed.
9. Why use 480 or 512 Hz and not 256 Hz?
10. Does moist air change the speed?

One popular viva page swaps the node and the antinode. Our bank must not copy it.

## Expected lengths

v = 331 + 0.6 t. At 30 °C that is 349 m/s. Tube 4 cm wide, so e = 1.2 cm.

| Tone (Hz) | 256 | 288 | 320 | 341.3 | 384 | 426.7 | 480 | 512 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| First (cm) | 32.9 | 29.1 | 26.1 | 24.4 | 21.5 | 19.2 | 17.0 | 15.8 |
| Second (cm) | 101.0 | 89.7 | 80.6 | 75.5 | 67.0 | 60.1 | 53.3 | 49.9 |

A 60 cm home tube only fits 480 and 512 Hz. The third point for 512 Hz is at 84 cm, so a long lab tube can reach it. That is the "skipped a loud point" mistake.

A 1 mm error in each length changes v by about 1.5 m/s at 512 Hz.

## What theory says about the phone

This is a calculation, not a phone test. It gives the rise in loudness above the direct tone, at 512 Hz.

| Phone position | Tube | First point | Second point |
| --- | --- | --- | --- |
| Bottom edge 1 cm above the mouth | 4 cm wide | +19 dB | +13.5 dB |
| 2 cm away | 4 cm wide | +12.6 dB | +7.5 dB |
| 2 cm away | 2.5 cm wide | +6.2 dB | +2.4 dB |
| 5 cm away | 4 cm wide | +1.4 dB | +0.6 dB |

So:

- The phone must rest about 1 cm above the mouth, speaker end over it. Two pencils across the tube do this.
- The tube should be 4 to 5 cm wide. Thin pipes will fail the 6 dB limit.
- Each peak is only 4 to 11 mm wide within 3 dB. The meter must hold the loudest value so the student can go back to it.
- There is a dip just beside the peak, so "quieter again" is a clear signal.

## What made-up sound showed

A single-tone detector, 4096 samples, hopped by 1024, run over the calculated loudness curve with random noise added. Six runs at each setting, both loud points.

| Check | Result |
| --- | --- |
| Water moving at 0.5 to 4 cm/s, tone 20 dB above to 10 dB below the noise | Peak found within 1.2 mm |
| Rise in loudness over the first reading | At least 10 dB every time |
| Time per block, laptop | About 0.07 ms |

This shows the arithmetic works. It does not show that a real phone in a real room works: speaker volume limits, echo cancelling and a fan are not in it.

## What the phone showed with no tube (Dec 19, vivo V29e, Chrome)

Phone on a table, volume at full. This tests the tone and the listening only. **It says nothing about resonance.**

| Check | Result |
| --- | --- |
| Voice processing | Echo cancelling, noise suppression and auto gain all reported off |
| 512 Hz tone against the room | -14 dB against -68 dB: 54 dB above the room |
| Steadiness, two passes of about 10 and 12 s | 1.0 and 0.2 dB from the middle level to the highest. The limit for a loud point is 6 dB, so neither was taken for one |
| Two 200 to 1500 Hz sweeps in open air, compared | Within 1.4 dB of each other everywhere. No false peak (limit 4 dB) |
| Time per block | 0.1 ms |

**Found: full volume is too loud.** The tone already reads -14 dB of full scale in open air. A loud point 19 dB higher would overload the microphone and flatten the peak. So the app sets the tone itself: it plays softly first and aims for about -32 dB in open air. That is still over 30 dB above a quiet room. The test page now plays 17.5 dB softer.

## Risks to settle before Gate B

1. **One phone may not work.** Pass mark: the peak is at least 6 dB above the level away from resonance, twice in a row. If it fails, the fallback is to keep the length fixed and change the frequency: v = 4 f (l + 0.3 d). That would change the capture screens.
2. **The word "quiet" in `tone_not_heard`.** The direct tone is always louder than the room, even when the tube does nothing. The rule needs two checks: tone against room, and peak against the level away from resonance.
3. **A phone on top of the tube shifts the length a little**, because it partly covers the mouth. The shift is the same for both points, so it mostly cancels in l2 - l1. The end correction will read high.
4. **Water and a phone.** Setup says to keep the water well below the phone.
