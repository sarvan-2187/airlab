"""Write one calibration JSON per Morpheus clip, into morpheus/calib/.

The bob is "tapped" in the first frame, like a student does in the app: TAPS
holds the tap in the 300x240 analysis frame, and the colour is sampled there.

The pivot is the centre of the circle that best fits the tracked bob. That uses
only the shape of the path, never the timing, so it cannot help the period check.

    python morpheus/calibrate.py            # from analysis/
"""

import json
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
import run_clips as rc  # noqa: E402

TAPS = json.loads((HERE / "taps.json").read_text())


def first_frame(video):
    cap = cv2.VideoCapture(str(video))
    ok, frame = cap.read()
    cap.release()
    if not ok:
        raise RuntimeError(f"cannot read {video}")
    return cv2.resize(frame, rc.analysis_size(frame.shape[1], frame.shape[0]), interpolation=cv2.INTER_AREA)


def sample_hsv(small, tap):
    """Median HSV of the 3x3 patch under the tap."""
    x, y = round(tap[0]), round(tap[1])
    patch = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)[y - 1 : y + 2, x - 1 : x + 2].reshape(-1, 3)
    return [int(v) for v in np.median(patch, axis=0)]


def fit_circle(xy):
    """Least-squares circle: centre, radius and RMS distance of the points from it."""
    a = np.c_[2 * xy, np.ones(len(xy))]
    cx, cy, k = np.linalg.lstsq(a, (xy**2).sum(axis=1), rcond=None)[0]
    radius = float(np.sqrt(k + cx * cx + cy * cy))
    off = np.hypot(xy[:, 0] - cx, xy[:, 1] - cy) - radius
    return float(cx), float(cy), radius, float(np.sqrt(np.mean(off**2)))


def main():
    (HERE / "calib").mkdir(exist_ok=True)
    for name, tap in TAPS.items():
        video = HERE / "clips" / f"{name}.mp4"
        hsv = sample_hsv(first_frame(video), tap)
        xy = np.array([(s.x, s.y) for s in rc.track(video, hsv, tap) if s.found])
        cx, cy, radius, rms = fit_circle(xy)
        calib = {
            "clip": video.name,
            "lengthM": None,
            "pivot": {"x": round(cx, 2), "y": round(cy, 2)},
            "bob": {"x": tap[0], "y": tap[1]},
            "bobHsv": hsv,
        }
        (HERE / "calib" / f"{name}.json").write_text(json.dumps(calib, indent=2) + "\n")
        print(f"{name}: pivot ({cx:.2f}, {cy:.2f}), rod {radius:.2f} px, circle fit RMS {rms:.2f} px, HSV {hsv}")


if __name__ == "__main__":
    main()
