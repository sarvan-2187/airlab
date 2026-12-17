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

1. Download only the single-pendulum folders, not all 28 GB:
   ```bash
   pip install huggingface_hub
   huggingface-cli download rasulkhanbayov/IRIS --repo-type dataset \
     --include "Pendulum/pendulum_20/*" "Pendulum/pendulum_45/*" "Pendulum/parameters.json" \
     --local-dir analysis/clips/iris
   ```
   Add `pendulum_90` later; 90° is far outside the student range but good for the correction test.
2. The clips are 4K and 16:9. `run_clips.py` already scales a non-4:3 clip to fit 320×240 (so 320×180). Give the pivot and the bob tap in that frame.
3. Each clip is about 150 s; the app stops at 10 swings or 30 s. Cut several 30 s windows per clip, so one clip gives a large-angle run (start) and smaller-angle runs (later, as it dies down).
4. True g: use the value IRIS reports, or 9.81 m/s² if it gives none, and say which in `analysis/metrics.md`.
5. Expected labels: `pendulum_20` first window → `wide_release` (warn), `pendulum_45` → `wide_release` (strong). Late windows as the swing dies below 10° → `none`.
6. Never commit the clips. Credit IRIS in the README. CC BY-NC means non-commercial only; a hackathon prototype is fine, a paid product later is not.

## Synthetic mistake clips (for the rules)

The 26 filmed clips cannot be made without a pendulum. `analysis/make_synthetic.py` already simulates the real equation of motion. Extend it so each rule has clips:

| Rule | How to fake it |
| --- | --- |
| `wide_release` | Already: angles 20°, 30°, 45° at 0.5 m and 1.0 m |
| `too_few` | Bob stops (held still) after 3 swings |
| `out_of_plane` | Add a small sideways swing so the bob traces an ellipse; or squash the x axis to mimic a phone turned 30° |
| `bob_lost` | Dim the frame, add noise, or put orange patches on the wall |
| `length_suspect` | Copy a clean calibration file with `lengthM` + 0.10 |
| Clean | 5° and 8° at both lengths, with sensor noise and slight blur |

Synthetic results test the code. Report them separately and never in the pitch line as real accuracy.

## What to say in the pitch

Order of strength: (1) your own homemade runs, (2) IRIS real lab footage with a known length, (3) Morpheus tracking check, (4) synthetic. Label every number with its source.
