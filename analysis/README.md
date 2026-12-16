# analysis

Python reference for the AirLab physics. It tracks the bob in recorded clips and checks the TypeScript code in `packages/physics` against known answers.

## Setup

```bash
cd analysis
pip install -r requirements.txt
```

## Synthetic clips

```bash
python make_synthetic.py                              # 1.0 m at 10° and 45°
python make_synthetic.py --length 0.5 --angle 20 30   # any lengths and angles
```

The script simulates a real pendulum (θ'' = −(g/L) sin θ, not the small-angle sine), so a wide release really does stretch the period. Corrected g should come back to the g used to render the clip (9.81 m/s² by default).

Each clip is 30 s, 640×480 at 30 fps: an orange bob on a plain wall, with the pivot near the top. It checks itself before writing anything. The simulated period must match the AGM formula within 0.01%, and the video must read back with the right number of frames.

## Folders

| Folder | What | In git |
| --- | --- | --- |
| `clips/` | Videos, `<name>.mp4` | No. Real clips are shared on Drive. |
| `calib/` | One calibration file per clip, `<name>.json` | Yes |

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
| `truth` | Synthetic clips only. The g, release angle, period, scale (pixels per metre in the 320×240 frame) and frame rate used to render the clip. Real clips leave it out. Their labels go in `labels.csv`. |

### Converting full-size pixels to the analysis frame

To turn a 640×480 pixel position into the 320×240 frame, use `(p + 0.5) / 2 − 0.5`, not `p / 2`. Pixel centres only line up with this form. Plain halving moves every point by 0.25 px, and at 10° that gives a 0.6% error in the angle. The same rule applies when you pick the pivot on a full-size frame of a real clip.
