"""IRIS check: real lab footage of one pendulum with a known rope length.

IRIS (Khanbayov et al., ECCV 2026; Hugging Face rasulkhanbayov/IRIS, CC BY-NC 4.0)
films a tennis ball on a 0.50 m rope, released at 20 and 45 degrees, at 60 fps
in 4K, for about two minutes per take. The swing dies down slowly, so one take
gives several AirLab-sized runs at falling angles.

The clips are not in git. Get them with ../../docs/datasets.md, transcode to
640x360 as clips/iris/iris_p<angle>_<take>.mp4, then from analysis/:

    python iris/check.py        # writes iris/results.csv and iris/report.md

Calibration copies what a student does in the app:
- pivot: a tap where the strings leave the clamp, read by eye (iris/taps.json)
- bob: a "tap" on the ball in the first frame, found by its yellow-green colour,
  and the colour sampled there

Each take is cut into runs that start 1 s before the release and then every
30 s, each ending like an app run (10 full swings or 30 s).
"""

import csv
import json
import math
import statistics
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
import run_clips as rc  # noqa: E402

CLIPS = HERE.parent / "clips" / "iris"
TAPS = {k: v for k, v in json.loads((HERE / "taps.json").read_text()).items() if not k.startswith("_")}
ROPE_M = 0.50                       # parameters.json, every pendulum setting
WINDOW_STARTS_S = (0, 30, 60, 90)   # after the release
PRE_ROLL_S = 1.0                    # the student presses Start, then lets go
RELEASE_STEP_PX = 2.0               # the bob has moved this far from where it was held
BALL_HUE = (25, 45)                 # OpenCV hue of the yellow-green ball, for the automatic tap
BALL_MIN_SAT = 80
G_ASSUMED = (9.78, 9.82)            # the lab's g is not published; any sea-level g is in here


def to_analysis(p640: float) -> float:
    """640x360 pixel to the 320x180 analysis frame (pixel centres line up, see README)."""
    return (p640 + 0.5) / 2 - 0.5


def bob_tap(video: Path):
    """Centre of the ball in the first frame and its colour, like the student's tap."""
    cap = cv2.VideoCapture(str(video))
    ok, frame = cap.read()
    cap.release()
    if not ok:
        raise RuntimeError(f"cannot read {video}")
    small = cv2.resize(frame, rc.analysis_size(frame.shape[1], frame.shape[0]), interpolation=cv2.INTER_AREA)
    hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
    mask = (hsv[..., 0] >= BALL_HUE[0]) & (hsv[..., 0] <= BALL_HUE[1]) & (hsv[..., 1] >= BALL_MIN_SAT)
    ys, xs = np.nonzero(mask)
    if len(xs) < rc.MIN_AREA_PX:
        raise RuntimeError(f"{video.name}: no ball in the first frame")
    tap = (float(np.median(xs)), float(np.median(ys)))
    x, y = round(tap[0]), round(tap[1])
    patch = hsv[y - 1 : y + 2, x - 1 : x + 2].reshape(-1, 3)
    return tap, [int(v) for v in np.median(patch, axis=0)]


def release_time(samples) -> float:
    found = [s for s in samples if s.found]
    x0, y0 = found[0].x, found[0].y
    for s in found:
        if math.hypot(s.x - x0, s.y - y0) > RELEASE_STEP_PX:
            return s.t
    raise RuntimeError("the bob never moved")


def effective_length(r: rc.Result, g: float) -> float:
    """Length that would give this corrected period at gravity g."""
    return g * (r.period_s * math.sqrt(r.agm_squared)) ** 2 / (4 * math.pi**2)


def analyse_take(name: str) -> list:
    video = CLIPS / f"{name}.mp4"
    pivot = tuple(to_analysis(p) for p in TAPS[name])
    tap, hsv = bob_tap(video)
    samples = rc.track(video, hsv, tap)
    t_release = release_time(samples)
    rows = []
    for start in WINDOW_STARTS_S:
        t0 = t_release - PRE_ROLL_S + start
        window = [s for s in samples if t0 <= s.t < t0 + rc.MAX_SECONDS]
        if len(window) < 2 or window[-1].t - window[0].t < rc.MAX_SECONDS * 0.9:
            continue                # the take ended before a full window
        r = rc.analyse(rc.trim_run(window, pivot), pivot, ROPE_M)
        if not r.cycles:
            continue
        rows.append({
            "run": f"{name}_t{start}",
            "take": name,
            "setting_deg": int(name.split("_p")[1][:2]),
            "window_s": start,
            "pivot_x": round(pivot[0], 2),
            "pivot_y": round(pivot[1], 2),
            "bob_hsv": " ".join(map(str, hsv)),
            "cycles": r.cycles,
            "period_s": r.period_s,
            "release_deg": r.release_deg,
            "theta0_deg": r.theta0_deg,
            "g_measured": r.g_measured,
            "g_corrected": r.g_corrected,
            "length_eff_m": effective_length(r, statistics.mean(G_ASSUMED)),
            "radius_variation": r.radius_variation,
            "lost_fraction": r.lost_fraction,
            "main_mistake": r.main_mistake,
            "all_mistakes": " ".join(m["id"] for m in r.mistakes),
        })
    return rows


def spread(values) -> float:
    """Largest minus smallest, as a share of the mean."""
    return (max(values) - min(values)) / statistics.mean(values)


def report(rows: list) -> str:
    takes = sorted({r["take"] for r in rows})
    first = [r for r in rows if r["window_s"] == 0]
    out = [
        "# IRIS external check",
        "",
        "Written by `check.py`. Do not edit by hand.",
        "",
        f"Real lab footage we did not film: {len(takes)} takes of one pendulum from IRIS (Khanbayov et al., ECCV 2026,",
        "Hugging Face `rasulkhanbayov/IRIS`, licence CC BY-NC 4.0). A tennis ball on a rope listed as 0.50 m, released",
        "at 20° and 45°, filmed at 60 fps. The clips are not in this repo.",
        "",
        f"Each take gives up to {len(WINDOW_STARTS_S)} AirLab runs: 1 s before the release, then every 30 s as the swing",
        "dies down. Every run ends like an app run, at 10 full swings or 30 s.",
        "",
        "## Result",
        "",
    ]
    lost = max(r["lost_fraction"] for r in rows)
    rv = max(r["radius_variation"] for r in rows)
    within = []
    for take in takes:
        tr = [r for r in rows if r["take"] == take]
        if len(tr) >= 2:
            within.append((spread([r["g_measured"] for r in tr]), spread([r["g_corrected"] for r in tr])))
    raw_w = statistics.median(w[0] for w in within) if within else float("nan")
    cor_w = statistics.median(w[1] for w in within) if within else float("nan")
    l_eff = [r["length_eff_m"] for r in rows]
    gc = [r["g_corrected"] for r in rows]
    out += [
        "| Check | Result |",
        "| --- | --- |",
        f"| Tracker follows the ball | Worst run {lost:.1%} frames lost; pivot-to-bob distance varies at most {rv:.1%} |",
        f"| Correction removes the angle effect | Inside one take, g varies {raw_w:.1%} raw and {cor_w:.1%} corrected as the swing dies down (median of {len(within)} takes) |",
        f"| Absolute g with the listed 0.50 m | Corrected g {statistics.median(gc):.2f} m/s² (median of {len(gc)} runs, range {min(gc):.2f} to {max(gc):.2f}) |",
        f"| Length that fits g = {statistics.mean(G_ASSUMED):.2f} m/s² | {statistics.median(l_eff):.3f} m (range {min(l_eff):.3f} to {max(l_eff):.3f}) |",
        "",
        "## How to read this",
        "",
        "- **This checks the tracker and the correction on real footage, not absolute g.** IRIS lists the rope as",
        "  0.50 m but not where it was measured to. The fitted length is about 2 cm longer, which is what you get if",
        "  0.50 m stops at the top of the ball (a tennis ball's radius is about 3.3 cm) and the two strands meet a",
        "  little below the clamp. That is the exact student mistake `length_suspect` names. Absolute g needs our own",
        "  runs with the length measured to the centre of the bob.",
        "- **Release angles read higher than the setting.** IRIS gives 20° and 45°; the tracker reads the largest angle in",
        "  the first two half-swings, from a pivot tapped by eye. The table below shows each.",
        "- **The pivot was tapped by eye** on a 640×360 frame, as a student would on the phone. It is not fitted to the",
        "  path, so it does not use the motion it is checking.",
        f"- **`out_of_plane` fires on {sum(r['main_mistake'] == 'out_of_plane' for r in rows)} of {len(rows)} runs, nearly all wide swings.** A pivot tap a few pixels off",
        "  makes the pivot-to-bob distance swing more the wider the angle, so on a real 45° release `out_of_plane`",
        "  can take the place of `wide_release` as the main mistake. Settle this when tuning the 5% limit (B-4).",
        "",
        "## Release angle in the first run of each take",
        "",
        "| Setting | Takes | Release angle read (mean) | Lowest | Highest |",
        "| --- | --- | --- | --- | --- |",
    ]
    for deg in sorted({r["setting_deg"] for r in first}):
        rel = [r["release_deg"] for r in first if r["setting_deg"] == deg]
        out.append(f"| {deg}° | {len(rel)} | {statistics.mean(rel):.1f}° | {min(rel):.1f}° | {max(rel):.1f}° |")
    out += [
        "",
        "## Main mistake by run",
        "",
        "| Run start after release | Runs | Main mistakes |",
        "| --- | --- | --- |",
    ]
    for start in WINDOW_STARTS_S:
        rs = [r for r in rows if r["window_s"] == start]
        if rs:
            counts = {}
            for r in rs:
                counts[r["main_mistake"]] = counts.get(r["main_mistake"], 0) + 1
            out.append(f"| {start} s | {len(rs)} | " + ", ".join(f"{k} {v}" for k, v in sorted(counts.items())) + " |")
    out += [
        "",
        "## Every run",
        "",
        "| Run | Swings | Period (s) | Release | θ₀ | g raw | g corrected | Fitted length (m) | Distance varies | Lost | Main mistake |",
        "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ]
    for r in rows:
        out.append(
            f"| {r['run']} | {r['cycles']} | {r['period_s']:.4f} | {r['release_deg']:.1f}° | {r['theta0_deg']:.1f}° | "
            f"{r['g_measured']:.3f} | {r['g_corrected']:.3f} | {r['length_eff_m']:.3f} | {r['radius_variation']:.1%} | "
            f"{r['lost_fraction']:.1%} | {r['main_mistake']} |"
        )
    out += [
        "",
        "## Source",
        "",
        "Khanbayov, Barhdadi, Serpedin and Kurban, *IRIS: A Real-World Benchmark for Inverse Recovery and",
        "Identification of Physical Dynamic Systems from Monocular Video*, ECCV 2026. Data under CC BY-NC 4.0.",
        "",
    ]
    return "\n".join(out)


def main() -> None:
    rows = []
    for name in sorted(TAPS):
        if not (CLIPS / f"{name}.mp4").exists():
            print(f"skipped {name}: clip not on this machine")
            continue
        take_rows = analyse_take(name)
        for r in take_rows:
            print(f"{r['run']:18} T {r['period_s']:.4f}  release {r['release_deg']:5.1f}  "
                  f"g {r['g_measured']:.3f} -> {r['g_corrected']:.3f}  {r['main_mistake']}")
        rows += take_rows
    if not rows:
        sys.exit("no IRIS clips found; see the docstring")
    with (HERE / "results.csv").open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, list(rows[0]), lineterminator="\n")
        w.writeheader()
        for r in rows:
            w.writerow({k: f"{v:.4f}" if isinstance(v, float) else v for k, v in r.items()})
    (HERE / "report.md").write_text(report(rows), encoding="utf-8")
    print(f"wrote iris/results.csv and iris/report.md ({len(rows)} runs)")


if __name__ == "__main__":
    main()
