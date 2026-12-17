# Pendulum footage without a lab

Written Dec 17, 2026, after lab access was refused. Licences were read from each dataset page on Dec 17; check again before publishing numbers.

## First choice: a homemade pendulum

A pendulum needs no lab and no Amazon order. `CONTEXT.md` section 13 already describes one:

- String: sewing thread, kite string, a shoelace tied end to end, or a phone charger cable (about 1 m).
- Bob: a padlock, a bunch of keys, a lemon or a small ball, wrapped in orange or green tape (insulation tape or a sticky note works).
- Pivot: tape the string to the top of a door frame, or tie it to a curtain rod or a hook.
- Plain wall behind, good light, fan off. Measure from the pivot to the centre of the bob.

The bob-and-wire problem with the virtual pendulum does not apply here: the tracker only needs a coloured blob on a plain wall. Twenty minutes with this gives the real runs and the demo footage that no dataset can replace. **Do this today if at all possible.** Judges will ask "does it work on a real pendulum?", and a dataset answer is weaker than a video of the app working.

## Public datasets

| Dataset | Real footage | Simple pendulum | Length known | Frame rate | Licence | Use for |
| --- | --- | --- | --- | --- | --- | --- |
| **IRIS** (ECCV 2026), [Hugging Face](https://huggingface.co/datasets/rasulkhanbayov/IRIS) | Yes, lab | Yes: `Pendulum/pendulum_20`, `pendulum_45`, `pendulum_90`, 10 takes each, about 150 s | **Yes, 0.50 m** (`parameters.json`) | 60 fps, 4K | CC BY-NC 4.0 | **g accuracy**, release angle, wide-release rule. Best option. |
| Morpheus real world, [Hugging Face](https://huggingface.co/datasets/physics-from-video/morpheus-real-world) | Yes | Rigid pendulum | No | 30 fps (frames missing) | MIT (per dataset card) | Tracking check. Already done: `analysis/morpheus/report.md` |
| Delfys75 (CVPR 2025, Garcia et al.) | Yes | Yes, lengths 0.45, 0.90, 1.50 m | Yes | Unknown | Unknown | Second g check if the licence allows; find the download first |
| Mendeley IMU and video, [DOI 10.17632/zn5mpn79v3.1](https://data.mendeley.com/datasets/zn5mpn79v3/1) | Yes | No: a goniometer arm | No | 120 fps | CC BY 4.0 | Not useful for g |
| IBM double pendulum | Yes | No: double | n/a | High speed | CDLA-Sharing 1.0 | Not useful |

## How to use IRIS

Done in B-2 (Dec 17). Results in `analysis/iris/report.md`; steps in `analysis/README.md`.

1. Each take is about 650 MB at 4K. Download one at a time and transcode to 640×360 (`ffmpeg -vf scale=640:360:flags=area -c:v libx264 -crf 16`), then delete the 4K file. Twenty takes need about 70 MB after transcoding.
2. The camera moved between takes, so each take has its own pivot tap in `analysis/iris/taps.json`, read from `analysis/iris/sheet.py`.
3. Each take gives four runs: 1 s before the release, then every 30 s as the swing dies down.

What it showed:

- **Tracking works on real footage:** at most 0.1% of frames lost in 80 runs from 20 takes.
- **The correction works, but not perfectly, on a real rope:** inside one take, raw g changes 4.4% as the swing dies down, corrected g 1.1% (median of 20 takes).
- **Absolute g reads about 4% low with the listed 0.50 m** (median 9.44 m/s²). The length that fits a normal g is 0.519 m, so the 0.50 m is probably not measured to the centre of the ball. This is the student mistake `length_suspect` is for. IRIS cannot prove absolute g; only our own runs, measured to the centre of the bob, can.
- **Release angles read above the setting** (mean 25.4° for "20°", 49.8° for "45°").
- **`out_of_plane` fires on 16 of 80 runs, nearly all wide swings,** because the pivot-to-bob distance varies up to 9.4% there. On a real 45° release it can take the place of `wide_release` as the main mistake. **This is a demo risk:** settle it when tuning the 5% limit (B-4).

## Synthetic mistake clips (for the rules)

The 26 filmed clips cannot be made without a pendulum. `analysis/make_synthetic.py` already simulates the real equation of motion. Extend it so each rule has clips:

Done in B-2: `python make_synthetic.py --mistakes` renders a labelled clip for every rule (table in `analysis/README.md`). On Dec 17, 17 of 20 synthetic clips got the right main mistake. The misses: the clean 10° clip (the known false alarm) and both phone-turned clips (the rule cannot see a turned phone).

Synthetic results test the code. Report them separately and never in the pitch line as real accuracy.

## What to say in the pitch

Order of strength: (1) your own homemade runs, (2) IRIS real lab footage with a known length, (3) Morpheus tracking check, (4) synthetic. Label every number with its source.
