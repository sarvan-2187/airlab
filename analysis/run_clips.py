"""Python reference for AirLab: track the bob, measure g, name the main mistake.

Reads every calib/*.json, analyses its video in clips/, compares the detected
main mistake with labels.csv, writes results.csv and prints the metrics from
CONTEXT.md section 14. File formats are described in README.md.

    python run_clips.py
"""

import csv
import json
import math
from dataclasses import dataclass, field
from pathlib import Path
from typing import NamedTuple, Optional

from lab_coach import coach_sessions

import cv2
import numpy as np

HERE = Path(__file__).parent
CLIPS = HERE / "clips"
CALIB = HERE / "calib"
LABELS = HERE / "labels.csv"
RESULTS = HERE / "results.csv"

ANALYSIS_W, ANALYSIS_H = 320, 240
LOCAL_G = 9.78                      # Chennai, m/s^2 (CONTEXT.md section 7)

# A run ends at 10 full swings or 30 s, whichever comes first (section 6).
MAX_CYCLES = 10
MAX_SECONDS = 30.0

# Mistake rules (section 8). Only the 5% and 10% ones are ever tuned.
MAX_LOST_FRACTION = 0.10
MIN_CYCLES = 5
MAX_RADIUS_VARIATION = 0.05
RADIUS_ALLOWANCE_PER_COS = 0.4      # extra spread allowed on wide swings, see radius_limit


def radius_limit(theta0_deg):
    """out_of_plane limit: 5% near vertical, 5.4% at 8 deg, 7.4% at 20, 19% at 50.
    Real in-plane swings spread more when wide; tuned on IRIS and the circling clips."""
    return MAX_RADIUS_VARIATION + RADIUS_ALLOWANCE_PER_COS * (1 - math.cos(math.radians(theta0_deg)))
WIDE_RELEASE_DEG = 10.0
STRONG_RELEASE_DEG = 20.0
G_RANGE = (9.4, 10.2)

# Tracker. Tolerances are around the sampled bob colour (OpenCV HSV units).
HUE_TOL = 5                         # a wall in warm light is only 6 away from orange tape
SAT_TOL = 80
VAL_TOL = 80
MIN_SAT = 60
MIN_VAL = 40
MIN_AREA_PX = 12
SEARCH_RADIUS_PX = 40               # grows by this much for every frame the bob is missing

# The bob must swing past this share of its largest angle before another zero
# crossing counts, so jitter around the rest position is not read as swings.
CROSSING_HYSTERESIS = 0.15


class Sample(NamedTuple):
    t: float                        # seconds, the frame's own timestamp
    x: float                        # bob centre, pixels in the analysis frame
    y: float
    found: bool


@dataclass
class Result:
    period_s: Optional[float] = None
    cycles: int = 0
    release_deg: Optional[float] = None     # largest |angle| in the first two half-swings
    theta0_deg: Optional[float] = None      # mean per-cycle peak, used in the correction
    g_measured: Optional[float] = None
    g_corrected: Optional[float] = None
    g_uncertainty: Optional[float] = None   # ± on g_corrected: dL/L + 2 dT/T
    agm_squared: Optional[float] = None
    radius_variation: Optional[float] = None
    lost_fraction: float = 1.0
    mistakes: list = field(default_factory=list)

    @property
    def main_mistake(self) -> str:
        return self.mistakes[0]["id"] if self.mistakes else "none"


# --- Tracking -------------------------------------------------------------


def bob_mask(frame_bgr, bob_hsv):
    """Pixels near the sampled bob colour. Hue wraps at 180, so red works too."""
    hsv = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2HSV).astype(np.int16)
    h, s, v = (int(c) for c in bob_hsv)
    dh = np.abs(hsv[..., 0] - h)
    dh = np.minimum(dh, 180 - dh)
    ok = (
        (dh <= HUE_TOL)
        & (hsv[..., 1] >= max(MIN_SAT, s - SAT_TOL))
        & (hsv[..., 2] >= max(MIN_VAL, v - VAL_TOL))
    )
    return ok.astype(np.uint8)


def find_bob(frame_bgr, bob_hsv, last, radius):
    """Centre of the largest bob-coloured patch within `radius` of `last` (anywhere if None)."""
    contours, _ = cv2.findContours(bob_mask(frame_bgr, bob_hsv), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    best, best_area = None, MIN_AREA_PX
    for c in contours:
        m = cv2.moments(c)
        if m["m00"] < best_area:
            continue
        x, y = m["m10"] / m["m00"], m["m01"] / m["m00"]
        if last is not None and math.hypot(x - last[0], y - last[1]) > radius:
            continue
        best, best_area = (x, y), m["m00"]
    return best


def analysis_size(w, h):
    """Largest size that fits in 320x240 without stretching. 4:3 video gives exactly 320x240."""
    k = min(ANALYSIS_W / w, ANALYSIS_H / h)
    return round(w * k), round(h * k)


def track(video: Path, bob_hsv, start=None) -> list:
    """One Sample per frame. `start` is an optional first position, like the tap on the bob."""
    cap = cv2.VideoCapture(str(video))
    if not cap.isOpened():
        raise RuntimeError(f"cannot open {video}")
    samples, last, missing = [], start, 0
    while True:
        ok, frame = cap.read()
        if not ok:
            break
        t = cap.get(cv2.CAP_PROP_POS_MSEC) / 1000
        size = analysis_size(frame.shape[1], frame.shape[0])
        small = cv2.resize(frame, size, interpolation=cv2.INTER_AREA)
        pos = find_bob(small, bob_hsv, last, SEARCH_RADIUS_PX * (1 + missing))
        if pos is None:
            missing += 1
            samples.append(Sample(t, 0.0, 0.0, False))
        else:
            last, missing = pos, 0
            samples.append(Sample(t, pos[0], pos[1], True))
    cap.release()
    return samples


# --- Physics --------------------------------------------------------------


def agm(theta0: float) -> float:
    a, b = 1.0, math.cos(theta0 / 2)
    for _ in range(5):
        a, b = (a + b) / 2, math.sqrt(a * b)
    return a


def agm_squared(theta0: float) -> float:
    return agm(theta0) ** 2


def angles(samples, pivot):
    """Times and angles from vertical (radians) of the frames where the bob was found."""
    found = [s for s in samples if s.found]
    t = np.array([s.t for s in found])
    return t, np.array([math.atan2(s.x - pivot[0], s.y - pivot[1]) for s in found])


def zero_crossings(t, theta):
    """Interpolated times at which the bob passes the vertical."""
    if len(theta) == 0:
        return np.array([])
    gate = CROSSING_HYSTERESIS * np.max(np.abs(theta))
    out, side, crossing = [], 0, None
    for i in range(len(theta)):
        if i and (theta[i - 1] < 0) != (theta[i] < 0):
            f = theta[i - 1] / (theta[i - 1] - theta[i])
            crossing = t[i - 1] + f * (t[i] - t[i - 1])
        if abs(theta[i]) > gate:
            now = 1 if theta[i] > 0 else -1
            if side and now != side:
                out.append(crossing)
            side = now
    return np.array(out)


def period_from_crossings(cross):
    """(period, full cycles). Whole cycles only, so a pivot tap slightly off centre cancels out."""
    cycles = max(0, (len(cross) - 1) // 2)
    if cycles == 0:
        return None, 0
    return float(cross[2 * cycles] - cross[0]) / cycles, cycles


LENGTH_LEAST_COUNT_M = 0.001  # metre scale


def period_error(cross, cycles):
    """Standard error of the mean period, from each full swing's own period. 0 under two swings."""
    periods = np.array([cross[2 * i + 2] - cross[2 * i] for i in range(cycles)])
    if len(periods) < 2:
        return 0.0
    return float(np.std(periods, ddof=1) / math.sqrt(len(periods)))


def g_uncertainty(g, length_m, period_s, period_err_s):
    """Maximum error on g, as in the CBSE practical record: dg/g = dL/L + 2 dT/T."""
    if g <= 0 or length_m <= 0 or period_s <= 0:
        return 0.0
    return g * (LENGTH_LEAST_COUNT_M / length_m + 2 * period_err_s / period_s)


def trim_run(samples, pivot):
    """Cut the clip where the app would stop recording: 10 full swings or 30 s."""
    if not samples:
        return samples
    end = samples[0].t + MAX_SECONDS
    cross = zero_crossings(*angles(samples, pivot))
    if len(cross) > 2 * MAX_CYCLES:
        # One more frame, so the last crossing is still bracketed, plus enough
        # swing for it to clear the hysteresis gate.
        after = cross[2 * MAX_CYCLES] + (cross[2 * MAX_CYCLES] - cross[2 * MAX_CYCLES - 1]) / 4
        end = min(end, after)
    return [s for s in samples if s.t <= end]


def analyse(samples, pivot, length_m) -> Result:
    """Angle series to period, g and mistakes. length_m None skips g (Morpheus)."""
    r = Result()
    if not samples:
        return r
    r.lost_fraction = sum(not s.found for s in samples) / len(samples)
    t, theta = angles(samples, pivot)
    if len(t):
        radius = np.array([math.hypot(s.x - pivot[0], s.y - pivot[1]) for s in samples if s.found])
        r.radius_variation = float((radius.max() - radius.min()) / radius.mean())
        cross = zero_crossings(t, theta)
        r.period_s, r.cycles = period_from_crossings(cross)
        first_two = theta[t <= cross[1]] if len(cross) > 1 else theta
        r.release_deg = math.degrees(np.max(np.abs(first_two)))
    if r.cycles:
        halves = [
            np.max(np.abs(theta[(t >= cross[i]) & (t <= cross[i + 1])]))
            for i in range(2 * r.cycles)
        ]
        theta0 = float(np.mean(halves))     # two half-swing peaks per cycle
        r.theta0_deg = math.degrees(theta0)
        r.agm_squared = agm_squared(theta0)
        if length_m is not None:
            r.g_measured = 4 * math.pi**2 * length_m / r.period_s**2
            r.g_corrected = r.g_measured / r.agm_squared
            r.g_uncertainty = g_uncertainty(r.g_corrected, length_m, r.period_s, period_error(cross, r.cycles))
    r.mistakes = find_mistakes(r)
    return r


def find_mistakes(r: Result) -> list:
    """CONTEXT.md section 8, in order. The first one is the main mistake."""
    out = []

    def add(mistake, value, severity="warn"):
        out.append({"id": mistake, "severity": severity, "value": value})

    if r.lost_fraction > MAX_LOST_FRACTION:
        add("bob_lost", r.lost_fraction)
    if r.cycles < MIN_CYCLES:
        add("too_few", r.cycles)
    swing = r.theta0_deg if r.theta0_deg is not None else (r.release_deg or 0.0)
    if r.radius_variation is not None and r.radius_variation > radius_limit(swing):
        add("out_of_plane", r.radius_variation)
    if r.release_deg is not None and r.release_deg > WIDE_RELEASE_DEG:
        add("wide_release", r.release_deg, "strong" if r.release_deg > STRONG_RELEASE_DEG else "warn")
    if not out and r.g_corrected is not None and not G_RANGE[0] <= r.g_corrected <= G_RANGE[1]:
        add("length_suspect", r.g_corrected)
    return out


def analyse_clip(calib: dict, clips_dir: Path) -> Result:
    pivot = (calib["pivot"]["x"], calib["pivot"]["y"])
    start = (calib["bob"]["x"], calib["bob"]["y"]) if "bob" in calib else None
    samples = trim_run(track(clips_dir / calib["clip"], calib["bobHsv"], start), pivot)
    return analyse(samples, pivot, calib["lengthM"])


# --- Report ---------------------------------------------------------------

COLUMNS = [
    "run", "source", "label", "detected", "match", "all_mistakes", "length_m", "period_s", "cycles",
    "release_deg", "theta0_deg", "g_measured", "g_corrected", "radius_variation", "lost_fraction",
    "true_period_s", "true_release_deg", "period_error_pct", "release_error_pct",
    "coach_actions", "coach_trial", "coach_readings", "coach_source",
]


def read_labels() -> dict:
    if not LABELS.exists():
        return {}
    with LABELS.open(newline="", encoding="utf-8") as f:
        return {row["clip"]: row for row in csv.DictReader(f)}


def make_row(name, calib, label, r: Result) -> dict:
    truth = calib.get("truth")
    row = {
        "run": name,
        "source": "synthetic" if truth else "real",
        "label": label,
        "detected": r.main_mistake,
        "match": "" if not label else ("yes" if label == r.main_mistake else "no"),
        "all_mistakes": " ".join(m["id"] for m in r.mistakes),
        "length_m": calib["lengthM"],
        "period_s": r.period_s,
        "cycles": r.cycles,
        "release_deg": r.release_deg,
        "theta0_deg": r.theta0_deg,
        "g_measured": r.g_measured,
        "g_corrected": r.g_corrected,
        "radius_variation": r.radius_variation,
        "lost_fraction": r.lost_fraction,
    }
    if truth:
        row["true_period_s"] = truth["periodS"]
        row["true_release_deg"] = truth["releaseDeg"]
        if r.period_s:
            row["period_error_pct"] = 100 * (r.period_s / truth["periodS"] - 1)
        if r.release_deg:
            row["release_error_pct"] = 100 * (r.release_deg / truth["releaseDeg"] - 1)
    return row


def print_metrics(title, rows, true_g):
    """The two metrics from CONTEXT.md section 14, for (row, reference g) pairs."""
    print(f"\n{title}")
    used = [(r, g) for r, g in zip(rows, true_g) if r["label"] in ("none", "wide_release") and r["g_corrected"]]
    if used:
        raw = float(np.median([abs(r["g_measured"] - g) for r, g in used]))
        cor = float(np.median([abs(r["g_corrected"] - g) for r, g in used]))
        print(f"  1. g accuracy, median absolute error on {len(used)} clean and wide-release runs:")
        print(f"     corrected {cor:.3f} m/s^2, uncorrected {raw:.3f} m/s^2")
    else:
        print("  1. g accuracy: no clean or wide-release runs yet")
    labelled = [r for r in rows if r["label"]]
    clean = [r for r in labelled if r["label"] == "none"]
    hits = sum(r["match"] == "yes" for r in labelled)
    alarms = sum(r["detected"] != "none" for r in clean)
    print(f"  2. mistake detection: {hits} of {len(labelled)} runs match their label")
    print(f"     false alarms on clean runs: {alarms} of {len(clean)}")


def main() -> None:
    labels, rows, refs, used_clips = read_labels(), [], [], set()
    for path in sorted(CALIB.glob("*.json")):
        calib = json.loads(path.read_text(encoding="utf-8"))
        used_clips.add(calib["clip"])
        if not (CLIPS / calib["clip"]).exists():
            print(f"skipped {path.stem}: clips/{calib['clip']} is not on this machine")
            continue
        label = labels.get(path.stem, {}).get("mistake", "")
        if not label:
            print(f"warning: {path.stem} has no row in labels.csv")
        r = analyse_clip(calib, CLIPS)
        rows.append(make_row(path.stem, calib, label, r))
        refs.append(calib["truth"]["g"] if "truth" in calib else LOCAL_G)
    for clip in sorted(CLIPS.glob("*")):
        if clip.suffix.lower() in (".mp4", ".mov", ".webm") and clip.name not in used_clips:
            print(f"warning: {clip.name} has no calibration file in calib/")

    with RESULTS.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, COLUMNS, lineterminator="\n")
        w.writeheader()
        for row in rows:
            w.writerow({k: f"{v:.4f}" if isinstance(v, float) else v for k, v in row.items()})

        w.writerows(coach_sessions(rows))

    def num(v, spec):
        return "-" if v is None else format(v, spec)

    print(f"\n{'run':24}{'label':15}{'detected':15}{'T (s)':>8}{'release':>9}{'theta0':>8}{'g raw':>8}{'g corr':>8}")
    for r in rows:
        print(
            f"{r['run']:24}{r['label'] or '?':15}{r['detected']:15}{num(r['period_s'], '8.4f'):>8}"
            f"{num(r['release_deg'], '9.2f'):>9}{num(r['theta0_deg'], '8.2f'):>8}"
            f"{num(r['g_measured'], '8.3f'):>8}{num(r['g_corrected'], '8.3f'):>8}"
        )
        if "period_error_pct" in r:
            print(f"{'':24}error against the known values: period {r['period_error_pct']:+.2f}%, release angle {r['release_error_pct']:+.2f}%")

    for source, title in [
        ("real", f"Real clips, against local g = {LOCAL_G} m/s^2"),
        ("synthetic", "Synthetic clips, against the g used to render them (a code check, not a result to quote)"),
    ]:
        pick = [i for i, r in enumerate(rows) if r["source"] == source]
        if pick:
            print_metrics(title, [rows[i] for i in pick], [refs[i] for i in pick])
    print(f"\nwrote {RESULTS.name} ({len(rows)} runs)")


if __name__ == "__main__":
    main()
