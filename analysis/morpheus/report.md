# Morpheus external check

Written by `check.py`. Do not edit by hand.

Footage we did not film: 18 clips of one rigid pendulum from the Morpheus real-world dataset
(physics-from-video/morpheus-real-world on Hugging Face, revision 3100bb2). The dataset card gives the
licence as MIT, which allows this use with credit. The clips are not in this repo.

The rod length and g are unknown, so this does not check g.

## Result

| Check | Result |
| --- | --- |
| (a) Tracker follows the bob, under 10% lost frames | **Pass**: worst clip 0.0% lost |
| (b) Release angles in the same order as the starting angles | **Pass**: 137 of 137 pairs in order |
| (c) Corrected period nearly the same for every clip | **Not on all 18 clips**, because 13 have missing frames. On the 5 clips with none found, the range falls from 7.9% raw to 3.7% corrected |
| SAM2 pixel error | Not measured: the dataset does not ship the SAM2 trajectories |

## Period spread

| Clips | Count | Raw SD | Corrected SD | Raw range | Corrected range | Mean corrected period (s) |
| --- | --- | --- | --- | --- | --- | --- |
| All | 18 | 19.7% | 20.1% | 62.6% | 61.7% | 3.552 |
| No missing frames found | 5 | 3.1% | 1.3% | 7.9% | 3.7% | 3.991 |

SD is the standard deviation and range is largest minus smallest, both as a share of the mean.

### Missing frames

Every file says it runs at a steady 30 frames per second. In many clips the bob sometimes moves two or three
times its normal step between two frames, so frames seem to be missing from the published files. Each
missing frame makes the swing look 1/30 s shorter. The angles are still right, but the clock is not.

A clip is marked as having missing frames if any step is over 1.5 times the median of the 8 steps around it.
Steps under 0.8 degrees are skipped, so a frame dropped near the top of a swing is not seen. The rule uses
the size of the steps, not the period, but it was written after the odd periods were noticed.

Four seconds is also slow for a pendulum that fits on a lab bench, so the footage is probably slowed down. If
every clip was slowed by the same amount, the spread is not affected. We could not confirm that.

### Swing by swing inside video_1

This avoids comparing clips at all. The swing dies down within one clip that has no missing frames found, so the raw
period should shrink and the corrected one should stay put.

| Mean peak angle | Raw period (s) | Corrected period (s) |
| --- | --- | --- |
| 74.4° | 4.517 | 4.045 |
| 65.2° | 4.401 | 4.047 |
| 57.1° | 4.304 | 4.038 |
| 49.6° | 4.240 | 4.041 |
| 42.6° | 4.172 | 4.028 |
| 35.8° | 4.142 | 4.041 |
| 29.2° | 4.090 | 4.023 |

Range: 10.0% raw, 0.6% corrected. Neighbouring rows share half a swing.

## Every clip

| Clip | Frames | Lost | Distance from circle, RMS (px) | Starting angle, from the rod | Release angle, from the tracker | Mean peak angle | Full swings | Raw period (s) | Corrected period (s) | Jumps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| video_18 | 411 | 0.0% | 0.09 | 31.9° | 30.8° | 18.3° | 2 | 3.940 | 3.915 | 0 |
| video_19 | 404 | 0.0% | 0.08 | 33.3° | 32.4° | 24.6° | 2 | 4.043 | 3.997 | 1 |
| video_20 | 251 | 0.0% | 0.09 | 33.5° | 32.5° | 31.0° | 1 | 4.006 | 3.933 | 4 |
| video_21 | 205 | 0.0% | 0.09 | 33.7° | 32.5° | 31.0° | 1 | 3.506 | 3.442 | 23 |
| video_13 | 399 | 0.0% | 0.11 | 68.2° | 67.3° | 52.4° | 2 | 4.213 | 3.993 | 0 |
| video_16 | 377 | 0.0% | 0.11 | 69.0° | 67.9° | 52.6° | 2 | 4.180 | 3.961 | 2 |
| video_14 | 378 | 0.0% | 0.10 | 69.5° | 68.1° | 52.3° | 2 | 4.212 | 3.994 | 0 |
| video_15 | 361 | 0.0% | 0.10 | 69.6° | 68.4° | 52.5° | 2 | 4.195 | 3.976 | 3 |
| video_12 | 413 | 0.0% | 0.13 | 73.2° | 71.6° | 52.6° | 2 | 4.213 | 3.992 | 0 |
| video_4 | 460 | 0.0% | 0.15 | 82.2° | 80.8° | 58.2° | 3 | 4.168 | 3.900 | 16 |
| video_2 | 439 | 0.0% | 0.15 | 82.2° | 80.5° | 57.8° | 3 | 4.319 | 4.046 | 1 |
| video_3 | 431 | 0.0% | 0.15 | 82.5° | 80.8° | 58.1° | 3 | 4.300 | 4.026 | 3 |
| video_5 | 497 | 0.0% | 0.14 | 85.9° | 82.5° | 51.1° | 4 | 3.508 | 3.334 | 74 |
| video_1 | 584 | 0.0% | 0.18 | 89.4° | 88.1° | 50.8° | 4 | 4.271 | 4.061 | 0 |
| video_8 | 413 | 0.0% | 0.22 | 99.0° | 95.8° | 62.3° | 4 | 2.574 | 2.385 | 77 |
| video_7 | 404 | 0.0% | 0.19 | 99.1° | 95.7° | 62.1° | 4 | 3.071 | 2.847 | 79 |
| video_9 | 464 | 0.0% | 0.19 | 99.3° | 95.6° | 54.9° | 5 | 2.395 | 2.258 | 83 |
| video_11 | 395 | 0.0% | 0.18 | 99.4° | 95.9° | 55.2° | 5 | 1.986 | 1.871 | 69 |

## How to read this

- **Lost frames alone prove little.** An early version of the tracker reported 0% lost while following a patch of
  yellow wall. The distance from a circle is the real evidence: the rod is about 78 px long and the tracked
  bob stays within 0.22 px RMS of a circle in every clip.
- **The tracker's colour limits were tightened on these clips** (hue, saturation and brightness). So (a) shows it works
  here, not that it will work in any room. The physics was not changed.
- **The dataset does not list starting angles.** They were measured from the metal rod in the full-size frame where the
  tracker finds the release peak, without using the bob or the pivot. The largest disagreement is 3.7°. Pairs closer than 1° count
  as ties and are left out of (b).
- **The pivot is the centre of the circle fitted to the bob's path.** It uses no timing, so it does not help (c).
- **The clips are short**: 1 to 5 full swings each. A real AirLab run uses 10.

## Source

Tragoudaras et al., *Evaluating Newtonian Mechanics in Video Generative Models with Real Physical Systems*, ICML 2026.
