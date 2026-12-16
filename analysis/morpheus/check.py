"""External check on the Morpheus rigid pendulum clips. Writes morpheus/report.md.

The rod length and g are unknown, so g is not checked. See the report for what is.

    python morpheus/calibrate.py && python morpheus/check.py     # from analysis/
"""

import json
import math
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
import run_clips as rc  # noqa: E402

# A step this many times longer than its neighbours means a frame is missing there.
JUMP_RATIO = 1.5
MIN_STEP_DEG = 0.8          # below this the bob is too slow for a jump to show
TIE_DEG = 1.0               # starting angles closer than this are treated as equal


def count_jumps(theta):
    """Places where the bob moves 1.5 times or more as far as in the frames around it."""
    step = np.abs(np.degrees(np.diff(theta)))
    jumps = 0
    for i in range(4, len(step) - 4):
        near = np.median(np.r_[step[i - 4 : i], step[i + 1 : i + 5]])
        if near > MIN_STEP_DEG and step[i] / near > JUMP_RATIO:
            jumps += 1
    return jumps


def rod_angle(video, frame_no, near_deg):
    """Angle of the metal rod from vertical, from the full-size frame, ignoring the bob and the pivot.

    The rod is what changed against the median of the clip. Its long axis gives
    the angle up to half a turn; `near_deg` only picks which end is down.
    """
    cap = cv2.VideoCapture(str(video))
    frames = []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        frames.append(f)
    cap.release()
    still = np.median(np.stack(frames[:: max(1, len(frames) // 25)]), axis=0).astype(np.uint8)
    frame = frames[frame_no]
    hue = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    moved = cv2.absdiff(frame, still).max(axis=2) > 30
    bob = cv2.dilate(((hue[..., 0] < 18) & (hue[..., 1] > 180) & (hue[..., 2] > 110)).astype(np.uint8), np.ones((9, 9)))
    mask = cv2.morphologyEx((moved & (bob == 0)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5)))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(mask)
    # The rod is the longest moving thing in the picture.
    longest = max(range(1, n), key=lambda j: math.hypot(stats[j][2], stats[j][3]) if stats[j][4] > 200 else 0)
    ys, xs = np.nonzero(lab == longest)
    vx, vy, _, _ = cv2.fitLine(np.float32(np.c_[xs, ys]), cv2.DIST_HUBER, 0, 0.01, 0.01).ravel()
    deg = math.degrees(math.atan2(vx, vy))
    return deg + 180 * round((near_deg - deg) / 180)


def measure(name):
    calib = json.loads((HERE / "calib" / f"{name}.json").read_text())
    pivot = (calib["pivot"]["x"], calib["pivot"]["y"])
    video = HERE / "clips" / calib["clip"]
    samples = rc.track(video, calib["bobHsv"], (calib["bob"]["x"], calib["bob"]["y"]))
    r = rc.analyse(rc.trim_run(samples, pivot), pivot, None)
    t, theta = rc.angles(samples, pivot)
    cross = rc.zero_crossings(t, theta)
    end = cross[1] if len(cross) > 1 else t[-1]
    peak = int(np.argmax(np.where(t <= end, np.abs(theta), 0)))
    frame_no = [i for i, s in enumerate(samples) if s.found][peak]
    xy = np.array([(s.x, s.y) for s in samples if s.found])
    dist = np.hypot(xy[:, 0] - pivot[0], xy[:, 1] - pivot[1])

    swings = []         # every full swing on its own: peak angle, raw and corrected period
    for i in range(0, len(cross) - 2):
        half = [np.max(np.abs(theta[(t >= cross[j]) & (t <= cross[j + 1])])) for j in (i, i + 1)]
        period = cross[i + 2] - cross[i]
        swings.append((math.degrees(np.mean(half)), period, period * rc.agm(float(np.mean(half)))))
    return {
        "name": name,
        "frames": len(samples),
        "lost": r.lost_fraction,
        "rms": float(np.std(dist)),
        "rod_px": float(np.mean(dist)),
        "release": r.release_deg,
        "rod_deg": abs(rod_angle(video, frame_no, math.degrees(theta[peak]))),
        "theta0": r.theta0_deg,
        "cycles": r.cycles,
        "raw": r.period_s,
        "corrected": r.period_s * rc.agm(math.radians(r.theta0_deg)),
        "jumps": count_jumps(theta),
        "swings": swings,
    }


def spread(values):
    """(mean, standard deviation in %, full range in %)"""
    v = np.array(values)
    return v.mean(), 100 * v.std(ddof=1) / v.mean(), 100 * (v.max() - v.min()) / v.mean()


def pair_order(rows):
    """Pairs in the right order, among pairs whose starting angles really differ."""
    good = total = 0
    for i, a in enumerate(rows):
        for b in rows[i + 1 :]:
            gap = a["rod_deg"] - b["rod_deg"]
            if abs(gap) > TIE_DEG:
                total += 1
                good += (a["release"] - b["release"]) * gap > 0
    return good, total


def spread_row(label, rows):
    _, sd0, rng0 = spread([r["raw"] for r in rows])
    mean, sd1, rng1 = spread([r["corrected"] for r in rows])
    return f"| {label} | {len(rows)} | {sd0:.1f}% | {sd1:.1f}% | {rng0:.1f}% | {rng1:.1f}% | {mean:.3f} |"


def report(rows):
    intact = [r for r in rows if r["jumps"] == 0]
    good, total = pair_order(rows)
    worst_angle = max(abs(r["release"] - r["rod_deg"]) for r in rows)
    long = max(intact, key=lambda r: len(r["swings"]))
    raw_l, cor_l = spread([s[1] for s in long["swings"]]), spread([s[2] for s in long["swings"]])
    out = [
        "# Morpheus external check",
        "",
        "Written by `check.py`. Do not edit by hand.",
        "",
        "Footage we did not film: 18 clips of one rigid pendulum from the Morpheus real-world dataset",
        "(physics-from-video/morpheus-real-world on Hugging Face, revision 3100bb2). The dataset card gives the",
        "licence as MIT, which allows this use with credit. The clips are not in this repo.",
        "",
        "The rod length and g are unknown, so this does not check g.",
        "",
        "## Result",
        "",
        "| Check | Result |",
        "| --- | --- |",
        f"| (a) Tracker follows the bob, under 10% lost frames | **{'Pass' if max(r['lost'] for r in rows) < 0.1 else 'Fail'}**: worst clip {100 * max(r['lost'] for r in rows):.1f}% lost |",
        f"| (b) Release angles in the same order as the starting angles | **{'Pass' if good == total else 'Fail'}**: {good} of {total} pairs in order |",
        f"| (c) Corrected period nearly the same for every clip | **Not on all {len(rows)} clips**, because {len(rows) - len(intact)} have missing frames. On the {len(intact)} clips with none found, the range falls from {spread([r['raw'] for r in intact])[2]:.1f}% raw to {spread([r['corrected'] for r in intact])[2]:.1f}% corrected |",
        "| SAM2 pixel error | Not measured: the dataset does not ship the SAM2 trajectories |",
        "",
        "## Period spread",
        "",
        "| Clips | Count | Raw SD | Corrected SD | Raw range | Corrected range | Mean corrected period (s) |",
        "| --- | --- | --- | --- | --- | --- | --- |",
        spread_row("All", rows),
        spread_row("No missing frames found", intact),
        "",
        "SD is the standard deviation and range is largest minus smallest, both as a share of the mean.",
        "",
        "### Missing frames",
        "",
        "Every file says it runs at a steady 30 frames per second. In many clips the bob sometimes moves two or three",
        "times its normal step between two frames, so frames seem to be missing from the published files. Each",
        "missing frame makes the swing look 1/30 s shorter. The angles are still right, but the clock is not.",
        "",
        f"A clip is marked as having missing frames if any step is over {JUMP_RATIO} times the median of the 8 steps around it.",
        f"Steps under {MIN_STEP_DEG} degrees are skipped, so a frame dropped near the top of a swing is not seen. The rule uses",
        "the size of the steps, not the period, but it was written after the odd periods were noticed.",
        "",
        "Four seconds is also slow for a pendulum that fits on a lab bench, so the footage is probably slowed down. If",
        "every clip was slowed by the same amount, the spread is not affected. We could not confirm that.",
        "",
        f"### Swing by swing inside {long['name']}",
        "",
        "This avoids comparing clips at all. The swing dies down within one clip that has no missing frames found, so the raw",
        "period should shrink and the corrected one should stay put.",
        "",
        "| Mean peak angle | Raw period (s) | Corrected period (s) |",
        "| --- | --- | --- |",
        *[f"| {a:.1f}° | {p:.3f} | {c:.3f} |" for a, p, c in long["swings"]],
        "",
        f"Range: {raw_l[2]:.1f}% raw, {cor_l[2]:.1f}% corrected. Neighbouring rows share half a swing.",
        "",
        "## Every clip",
        "",
        "| Clip | Frames | Lost | Distance from circle, RMS (px) | Starting angle, from the rod | Release angle, from the tracker | Mean peak angle | Full swings | Raw period (s) | Corrected period (s) | Jumps |",
        "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ]
    for r in sorted(rows, key=lambda r: r["rod_deg"]):
        out.append(
            f"| {r['name']} | {r['frames']} | {100 * r['lost']:.1f}% | {r['rms']:.2f} | {r['rod_deg']:.1f}° | {r['release']:.1f}° "
            f"| {r['theta0']:.1f}° | {r['cycles']} | {r['raw']:.3f} | {r['corrected']:.3f} | {r['jumps']} |"
        )
    out += [
        "",
        "## How to read this",
        "",
        "- **Lost frames alone prove little.** An early version of the tracker reported 0% lost while following a patch of",
        f"  yellow wall. The distance from a circle is the real evidence: the rod is about {np.mean([r['rod_px'] for r in rows]):.0f} px long and the tracked",
        f"  bob stays within {max(r['rms'] for r in rows):.2f} px RMS of a circle in every clip.",
        "- **The tracker's colour limits were tightened on these clips** (hue, saturation and brightness). So (a) shows it works",
        "  here, not that it will work in any room. The physics was not changed.",
        "- **The dataset does not list starting angles.** They were measured from the metal rod in the full-size frame where the",
        f"  tracker finds the release peak, without using the bob or the pivot. The largest disagreement is {worst_angle:.1f}°. Pairs closer than {TIE_DEG:.0f}° count",
        "  as ties and are left out of (b).",
        "- **The pivot is the centre of the circle fitted to the bob's path.** It uses no timing, so it does not help (c).",
        f"- **The clips are short**: {min(r['cycles'] for r in rows)} to {max(r['cycles'] for r in rows)} full swings each. A real AirLab run uses 10.",
        "",
        "## Source",
        "",
        "Tragoudaras et al., *Evaluating Newtonian Mechanics in Video Generative Models with Real Physical Systems*, ICML 2026.",
        "",
    ]
    return "\n".join(out)


def main():
    names = json.loads((HERE / "taps.json").read_text())
    rows = [measure(n) for n in names]
    (HERE / "report.md").write_text(report(rows), encoding="utf-8")
    print((HERE / "report.md").read_text(encoding="utf-8"))


if __name__ == "__main__":
    main()
