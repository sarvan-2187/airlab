# IRIS external check

Written by `check.py`. Do not edit by hand.

Real lab footage we did not film: 20 takes of one pendulum from IRIS (Khanbayov et al., ECCV 2026,
Hugging Face `rasulkhanbayov/IRIS`, licence CC BY-NC 4.0). A tennis ball on a rope listed as 0.50 m, released
at 20° and 45°, filmed at 60 fps. The clips are not in this repo.

Each take gives up to 4 AirLab runs: 1 s before the release, then every 30 s as the swing
dies down. Every run ends like an app run, at 10 full swings or 30 s.

## Result

| Check | Result |
| --- | --- |
| Tracker follows the ball | Worst run 0.1% frames lost; pivot-to-bob distance varies at most 9.4% |
| Correction removes the angle effect | Inside one take, g varies 4.4% raw and 1.1% corrected as the swing dies down (median of 20 takes) |
| Absolute g with the listed 0.50 m | Corrected g 9.44 m/s² (median of 80 runs, range 9.28 to 9.53) |
| Length that fits g = 9.80 m/s² | 0.519 m (range 0.514 to 0.528) |

## How to read this

- **This checks the tracker and the correction on real footage, not absolute g.** IRIS lists the rope as
  0.50 m but not where it was measured to. The fitted length is about 2 cm longer, which is what you get if
  0.50 m stops at the top of the ball (a tennis ball's radius is about 3.3 cm) and the two strands meet a
  little below the clamp. That is the exact student mistake `length_suspect` names. Absolute g needs our own
  runs with the length measured to the centre of the bob.
- **Release angles read higher than the setting.** IRIS gives 20° and 45°; the tracker reads the largest angle in
  the first two half-swings, from a pivot tapped by eye. The table below shows each.
- **The pivot was tapped by eye** on a 640×360 frame, as a student would on the phone. It is not fitted to the
  path, so it does not use the motion it is checking.
- **`out_of_plane` fires on 16 of 80 runs, nearly all wide swings.** A pivot tap a few pixels off
  makes the pivot-to-bob distance swing more the wider the angle, so on a real 45° release `out_of_plane`
  can take the place of `wide_release` as the main mistake. Settle this when tuning the 5% limit (B-4).

## Release angle in the first run of each take

| Setting | Takes | Release angle read (mean) | Lowest | Highest |
| --- | --- | --- | --- | --- |
| 20° | 10 | 25.4° | 23.9° | 26.7° |
| 45° | 10 | 49.8° | 48.4° | 53.7° |

## Main mistake by run

| Run start after release | Runs | Main mistakes |
| --- | --- | --- |
| 0 s | 20 | out_of_plane 9, wide_release 11 |
| 30 s | 20 | out_of_plane 6, wide_release 14 |
| 60 s | 20 | none 10, out_of_plane 1, wide_release 9 |
| 90 s | 20 | none 20 |

## Every run

| Run | Swings | Period (s) | Release | θ₀ | g raw | g corrected | Fitted length (m) | Distance varies | Lost | Main mistake |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| iris_p20_01_t0 | 10 | 1.4653 | 26.7° | 22.3° | 9.193 | 9.370 | 0.523 | 4.3% | 0.0% | wide_release |
| iris_p20_01_t30 | 10 | 1.4529 | 14.0° | 12.2° | 9.351 | 9.404 | 0.521 | 4.2% | 0.0% | wide_release |
| iris_p20_01_t60 | 10 | 1.4485 | 8.4° | 7.6° | 9.407 | 9.428 | 0.520 | 3.1% | 0.0% | none |
| iris_p20_01_t90 | 10 | 1.4449 | 5.7° | 5.1° | 9.455 | 9.464 | 0.518 | 2.0% | 0.0% | none |
| iris_p20_02_t0 | 10 | 1.4580 | 25.3° | 21.3° | 9.286 | 9.448 | 0.519 | 2.5% | 0.0% | wide_release |
| iris_p20_02_t30 | 10 | 1.4465 | 13.5° | 11.7° | 9.434 | 9.484 | 0.517 | 3.1% | 0.0% | wide_release |
| iris_p20_02_t60 | 10 | 1.4418 | 8.4° | 7.2° | 9.495 | 9.514 | 0.515 | 2.6% | 0.0% | none |
| iris_p20_02_t90 | 10 | 1.4397 | 5.5° | 4.8° | 9.523 | 9.531 | 0.514 | 1.8% | 0.0% | none |
| iris_p20_03_t0 | 10 | 1.4580 | 25.5° | 21.3° | 9.285 | 9.447 | 0.519 | 2.7% | 0.0% | wide_release |
| iris_p20_03_t30 | 10 | 1.4466 | 13.4° | 11.7° | 9.433 | 9.482 | 0.517 | 3.2% | 0.0% | wide_release |
| iris_p20_03_t60 | 10 | 1.4420 | 8.2° | 7.2° | 9.493 | 9.512 | 0.515 | 2.7% | 0.0% | none |
| iris_p20_03_t90 | 10 | 1.4395 | 5.3° | 4.8° | 9.526 | 9.534 | 0.514 | 1.9% | 0.0% | none |
| iris_p20_04_t0 | 10 | 1.4597 | 24.7° | 20.5° | 9.264 | 9.414 | 0.520 | 4.1% | 0.0% | wide_release |
| iris_p20_04_t30 | 10 | 1.4493 | 12.6° | 10.8° | 9.398 | 9.439 | 0.519 | 5.1% | 0.0% | out_of_plane |
| iris_p20_04_t60 | 10 | 1.4460 | 6.9° | 6.7° | 9.441 | 9.457 | 0.518 | 4.0% | 0.0% | none |
| iris_p20_04_t90 | 10 | 1.4424 | 5.5° | 4.5° | 9.488 | 9.495 | 0.516 | 2.6% | 0.0% | none |
| iris_p20_05_t0 | 10 | 1.4573 | 24.8° | 20.9° | 9.295 | 9.452 | 0.518 | 1.9% | 0.0% | wide_release |
| iris_p20_05_t30 | 10 | 1.4461 | 13.5° | 11.6° | 9.439 | 9.488 | 0.516 | 2.3% | 0.0% | wide_release |
| iris_p20_05_t60 | 10 | 1.4417 | 8.3° | 7.1° | 9.497 | 9.515 | 0.515 | 2.2% | 0.0% | none |
| iris_p20_05_t90 | 10 | 1.4394 | 5.0° | 4.7° | 9.527 | 9.535 | 0.514 | 1.7% | 0.0% | none |
| iris_p20_06_t0 | 10 | 1.4609 | 26.0° | 21.1° | 9.249 | 9.407 | 0.521 | 6.6% | 0.0% | out_of_plane |
| iris_p20_06_t30 | 10 | 1.4489 | 13.1° | 11.4° | 9.403 | 9.449 | 0.519 | 4.9% | 0.0% | wide_release |
| iris_p20_06_t60 | 10 | 1.4448 | 7.6° | 7.5° | 9.457 | 9.477 | 0.517 | 3.2% | 0.0% | none |
| iris_p20_06_t90 | 10 | 1.4416 | 6.3° | 5.5° | 9.498 | 9.509 | 0.515 | 2.2% | 0.0% | none |
| iris_p20_07_t0 | 10 | 1.4596 | 23.9° | 19.8° | 9.265 | 9.405 | 0.521 | 3.6% | 0.0% | wide_release |
| iris_p20_07_t30 | 10 | 1.4495 | 12.4° | 10.6° | 9.395 | 9.435 | 0.519 | 4.3% | 0.0% | wide_release |
| iris_p20_07_t60 | 10 | 1.4462 | 8.1° | 7.1° | 9.438 | 9.457 | 0.518 | 3.6% | 0.0% | none |
| iris_p20_07_t90 | 10 | 1.4432 | 5.3° | 4.5° | 9.478 | 9.485 | 0.517 | 2.5% | 0.0% | none |
| iris_p20_08_t0 | 10 | 1.4559 | 24.6° | 20.7° | 9.312 | 9.466 | 0.518 | 2.6% | 0.0% | wide_release |
| iris_p20_08_t30 | 10 | 1.4471 | 13.1° | 11.4° | 9.426 | 9.473 | 0.517 | 3.4% | 0.0% | wide_release |
| iris_p20_08_t60 | 10 | 1.4426 | 8.2° | 7.1° | 9.486 | 9.504 | 0.516 | 2.8% | 0.0% | none |
| iris_p20_08_t90 | 10 | 1.4402 | 5.4° | 4.7° | 9.517 | 9.525 | 0.514 | 2.0% | 0.0% | none |
| iris_p20_09_t0 | 10 | 1.4600 | 26.5° | 22.0° | 9.260 | 9.433 | 0.519 | 3.0% | 0.0% | wide_release |
| iris_p20_09_t30 | 10 | 1.4460 | 13.7° | 11.7° | 9.441 | 9.490 | 0.516 | 4.0% | 0.0% | wide_release |
| iris_p20_09_t60 | 10 | 1.4436 | 8.9° | 7.7° | 9.472 | 9.494 | 0.516 | 3.5% | 0.0% | none |
| iris_p20_09_t90 | 10 | 1.4405 | 5.8° | 5.2° | 9.513 | 9.522 | 0.515 | 2.6% | 0.0% | none |
| iris_p20_10_t0 | 10 | 1.4598 | 26.3° | 21.7° | 9.263 | 9.431 | 0.519 | 4.6% | 0.0% | wide_release |
| iris_p20_10_t30 | 10 | 1.4464 | 13.0° | 11.2° | 9.436 | 9.481 | 0.517 | 5.5% | 0.0% | out_of_plane |
| iris_p20_10_t60 | 10 | 1.4442 | 7.2° | 6.9° | 9.463 | 9.481 | 0.517 | 4.2% | 0.0% | none |
| iris_p20_10_t90 | 10 | 1.4414 | 6.3° | 5.3° | 9.501 | 9.511 | 0.515 | 3.0% | 0.0% | none |
| iris_p45_01_t0 | 10 | 1.4911 | 48.9° | 36.2° | 8.878 | 9.337 | 0.525 | 4.5% | 0.0% | wide_release |
| iris_p45_01_t30 | 10 | 1.4580 | 20.6° | 17.6° | 9.286 | 9.397 | 0.521 | 3.0% | 0.0% | wide_release |
| iris_p45_01_t60 | 10 | 1.4502 | 11.6° | 10.1° | 9.386 | 9.423 | 0.520 | 2.8% | 0.0% | wide_release |
| iris_p45_01_t90 | 10 | 1.4449 | 7.8° | 6.6° | 9.455 | 9.471 | 0.517 | 1.9% | 0.0% | none |
| iris_p45_02_t0 | 10 | 1.4936 | 48.6° | 37.0° | 8.849 | 9.327 | 0.525 | 2.7% | 0.0% | wide_release |
| iris_p45_02_t30 | 10 | 1.4585 | 20.3° | 17.4° | 9.279 | 9.387 | 0.522 | 3.6% | 0.0% | wide_release |
| iris_p45_02_t60 | 10 | 1.4504 | 10.8° | 9.5° | 9.383 | 9.416 | 0.520 | 3.9% | 0.0% | wide_release |
| iris_p45_02_t90 | 10 | 1.4463 | 6.7° | 6.1° | 9.436 | 9.450 | 0.518 | 2.8% | 0.0% | none |
| iris_p45_03_t0 | 10 | 1.4942 | 49.7° | 37.2° | 8.841 | 9.325 | 0.525 | 5.0% | 0.0% | out_of_plane |
| iris_p45_03_t30 | 10 | 1.4588 | 20.4° | 17.8° | 9.275 | 9.388 | 0.522 | 2.3% | 0.0% | wide_release |
| iris_p45_03_t60 | 10 | 1.4501 | 11.5° | 10.0° | 9.388 | 9.423 | 0.520 | 2.9% | 0.0% | wide_release |
| iris_p45_03_t90 | 10 | 1.4462 | 7.1° | 6.2° | 9.437 | 9.451 | 0.518 | 2.4% | 0.0% | none |
| iris_p45_04_t0 | 10 | 1.4943 | 49.4° | 36.5° | 8.840 | 9.304 | 0.527 | 9.3% | 0.0% | out_of_plane |
| iris_p45_04_t30 | 10 | 1.4596 | 20.4° | 17.6° | 9.265 | 9.375 | 0.523 | 3.4% | 0.0% | wide_release |
| iris_p45_04_t60 | 10 | 1.4515 | 11.4° | 10.1° | 9.369 | 9.406 | 0.521 | 2.6% | 0.0% | wide_release |
| iris_p45_04_t90 | 10 | 1.4473 | 7.2° | 6.4° | 9.423 | 9.438 | 0.519 | 2.0% | 0.0% | none |
| iris_p45_05_t0 | 10 | 1.4970 | 50.0° | 36.6° | 8.808 | 9.276 | 0.528 | 9.4% | 0.0% | out_of_plane |
| iris_p45_05_t30 | 10 | 1.4599 | 20.9° | 17.7° | 9.261 | 9.373 | 0.523 | 4.2% | 0.0% | wide_release |
| iris_p45_05_t60 | 10 | 1.4517 | 11.2° | 10.3° | 9.366 | 9.404 | 0.521 | 3.0% | 0.0% | wide_release |
| iris_p45_05_t90 | 10 | 1.4478 | 7.5° | 6.5° | 9.417 | 9.432 | 0.519 | 2.2% | 0.0% | none |
| iris_p45_06_t0 | 10 | 1.4922 | 50.6° | 37.4° | 8.865 | 9.356 | 0.524 | 5.5% | 0.0% | out_of_plane |
| iris_p45_06_t30 | 10 | 1.4579 | 20.3° | 17.1° | 9.287 | 9.391 | 0.522 | 5.7% | 0.0% | out_of_plane |
| iris_p45_06_t60 | 10 | 1.4495 | 10.9° | 9.5° | 9.395 | 9.427 | 0.520 | 4.5% | 0.0% | wide_release |
| iris_p45_06_t90 | 10 | 1.4451 | 7.9° | 6.5° | 9.452 | 9.468 | 0.518 | 3.4% | 0.0% | none |
| iris_p45_07_t0 | 10 | 1.4923 | 49.2° | 36.4° | 8.863 | 9.328 | 0.525 | 6.0% | 0.1% | out_of_plane |
| iris_p45_07_t30 | 10 | 1.4593 | 19.9° | 16.7° | 9.269 | 9.367 | 0.523 | 6.7% | 0.0% | out_of_plane |
| iris_p45_07_t60 | 10 | 1.4514 | 10.5° | 9.5° | 9.370 | 9.403 | 0.521 | 5.3% | 0.0% | out_of_plane |
| iris_p45_07_t90 | 10 | 1.4472 | 6.8° | 6.1° | 9.425 | 9.438 | 0.519 | 3.3% | 0.0% | none |
| iris_p45_08_t0 | 10 | 1.5015 | 53.7° | 39.5° | 8.755 | 9.298 | 0.527 | 6.2% | 0.0% | out_of_plane |
| iris_p45_08_t30 | 10 | 1.4598 | 21.1° | 17.7° | 9.262 | 9.373 | 0.523 | 6.8% | 0.0% | out_of_plane |
| iris_p45_08_t60 | 10 | 1.4510 | 11.1° | 10.0° | 9.375 | 9.412 | 0.521 | 4.9% | 0.0% | wide_release |
| iris_p45_08_t90 | 10 | 1.4467 | 7.2° | 6.5° | 9.431 | 9.446 | 0.519 | 3.3% | 0.0% | none |
| iris_p45_09_t0 | 10 | 1.4975 | 48.4° | 38.1° | 8.803 | 9.308 | 0.526 | 7.5% | 0.0% | out_of_plane |
| iris_p45_09_t30 | 10 | 1.4592 | 21.2° | 18.1° | 9.270 | 9.386 | 0.522 | 5.7% | 0.0% | out_of_plane |
| iris_p45_09_t60 | 10 | 1.4505 | 11.6° | 10.5° | 9.382 | 9.421 | 0.520 | 4.2% | 0.0% | wide_release |
| iris_p45_09_t90 | 10 | 1.4464 | 7.5° | 6.8° | 9.435 | 9.452 | 0.518 | 2.7% | 0.0% | none |
| iris_p45_10_t0 | 10 | 1.4961 | 49.9° | 38.1° | 8.819 | 9.325 | 0.525 | 5.5% | 0.0% | out_of_plane |
| iris_p45_10_t30 | 10 | 1.4592 | 21.9° | 18.8° | 9.270 | 9.396 | 0.521 | 4.4% | 0.0% | wide_release |
| iris_p45_10_t60 | 10 | 1.4508 | 12.2° | 10.9° | 9.378 | 9.421 | 0.520 | 4.0% | 0.0% | wide_release |
| iris_p45_10_t90 | 10 | 1.4447 | 7.8° | 7.0° | 9.457 | 9.475 | 0.517 | 3.1% | 0.0% | none |

## Source

Khanbayov, Barhdadi, Serpedin and Kurban, *IRIS: A Real-World Benchmark for Inverse Recovery and
Identification of Physical Dynamic Systems from Monocular Video*, ECCV 2026. Data under CC BY-NC 4.0.
