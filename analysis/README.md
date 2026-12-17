# analysis

Python reference for the AirLab physics. It tracks the bob in recorded clips and checks the TypeScript code in `packages/physics` against known answers.

## Setup

```bash
cd analysis
pip install -r requirements.txt
```

## Run it

```bash
python run_clips.py      # every clip with a file in calib/; writes results.csv and prints the metrics
python -m unittest       # tests; renders the synthetic clips if they are missing
python export_fixtures.py  # writes packages/physics/test/fixtures/*.json for the TypeScript parity tests
```

Rerun `export_fixtures.py` whenever `run_clips.py` or a threshold changes, then `npm test -w packages/physics`. The TypeScript must match within 0.5% for g and exactly for the mistakes.

`run_clips.py` tracks the bob at 320×240, finds the period from interpolated zero crossings, corrects g for the release angle and applies the five rules in `CONTEXT.md` section 8. Like the app, it stops at 10 full swings or 30 s.

Two angles are kept apart, as `CONTEXT.md` does:

| Column | Meaning | Used for |
| --- | --- | --- |
| `release_deg` | Largest angle in the first two half-swings (section 6) | The `wide_release` rule |
| `theta0_deg` | Mean peak angle over all the swings (section 7) | The correction to g |

Synthetic and real clips get separate metrics. Only quote the real ones.

## Synthetic clips

```bash
python make_synthetic.py                              # 1.0 m at 5°, 10° and 45°
python make_synthetic.py --length 0.5 --angle 20 30   # any lengths and angles
```

The script simulates a real pendulum (θ'' = −(g/L) sin θ, not the small-angle sine), so a wide release really does stretch the period. Corrected g should come back to the g used to render the clip (9.81 m/s² by default).

Each clip is 30 s, 640×480 at 30 fps: an orange bob on a plain wall, with the pivot near the top. It checks itself before writing anything. The simulated period must match the AGM formula within 0.01%, and the video must read back with the right number of frames.

## Folders

| Folder | What | In git |
| --- | --- | --- |
| `clips/` | Videos, `<name>.mp4` | No. Real clips are shared on Drive. |
| `calib/` | One calibration file per run, `<name>.json` | Yes |
| `morpheus/` | Check on footage we did not film. Read `morpheus/report.md`. | Yes, except `morpheus/clips/` |

## Labels

`labels.csv` has one row per run: `clip, length_m, release_deg, mistake, notes`. `clip` is the calibration file name without `.json`. `mistake` is `none`, `wide_release`, `out_of_plane`, `too_few`, `bob_lost` or `length_suspect`.

The length used in the physics is `lengthM` in the calibration file, not `length_m` here. For a `length_suspect` run, copy a clean clip's calibration file to a new name, keep its `clip` field, and add 0.10 to `lengthM`.

## Calibration file

One per clip, same name as the video: `calib/synth_L1.00m_45deg.json` goes with `clips/synth_L1.00m_45deg.mp4`.

```json
{
  "clip": "synth_L1.00m_45deg.mp4",
  "lengthM": 1.0,
  "pivot": { "x": 160.0, "y": 20.0 },
  "bobHsv": [15, 255, 255],
  "truth": { "g": 9.81, "releaseDeg": 45, "periodS": 2.086256, "pxPerM": 190.0, "fps": 30 }
}
```

| Field | Meaning |
| --- | --- |
| `clip` | Video file name inside `clips/` |
| `lengthM` | String length from the pivot to the bob centre, metres. Same as `Calibration.lengthM`. |
| `pivot` | Pivot position in the 320×240 analysis frame, pixels, origin top left. Same as `Calibration.pivot`. |
| `bobHsv` | Bob colour in OpenCV HSV: H from 0 to 179, S and V from 0 to 255. This is the colour the app samples when the student taps the bob. |
| `bob` | Optional. Where the bob is in the first frame, same pixels as `pivot`, like the student's tap. Add it when something else in the picture has a similar colour. |
| `truth` | Synthetic clips only. The g, release angle, period, scale (pixels per metre in the 320×240 frame) and frame rate used to render the clip. Real clips leave it out. Their labels go in `labels.csv`. |

### Converting full-size pixels to the analysis frame

To turn a 640×480 pixel position into the 320×240 frame, use `(p + 0.5) / 2 − 0.5`, not `p / 2`. Pixel centres only line up with this form. Plain halving moves every point by 0.25 px, and at 10° that gives a 0.6% error in the angle. The same rule applies when you pick the pivot on a full-size frame of a real clip.

A clip that is not 4:3 is scaled to fit inside 320×240 without stretching, so a 1920×1080 clip is analysed at 320×180. Give `pivot` and `bob` in that smaller frame.
