"""Render synthetic pendulum clips with a known length, release angle and g.

Simulates the full nonlinear pendulum (theta'' = -(g/L) sin theta), so the
large-angle period stretch is real and the AGM correction can be tested
against it. Writes the video to clips/ (git-ignored) and its calibration
JSON to calib/ (committed). See README.md for the JSON format.

    python make_synthetic.py                         # 1.0 m at 5, 10 and 45 degrees
    python make_synthetic.py --length 0.5 --angle 20 30
"""

import argparse
import json
import math
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).parent
FPS = 30
W, H = 640, 480
ANALYSIS_SCALE = 0.5            # 640x480 -> 320x240 analysis frame
PIVOT = (320.5, 40.5)           # full-resolution pixels; lands on (160, 20) at 320x240
PX_PER_M = 380.0                # 1.0 m string fits with the bob near the bottom
BOB_RADIUS_PX = 14              # about a 4 cm bob at this scale
WALL_BGR = (205, 215, 220)      # plain off-white wall
BOB_BGR = (0, 128, 255)         # orange tape: OpenCV HSV (15, 255, 255)
SUBSTEPS = 20                   # RK4 steps per frame


def to_analysis(px: float) -> float:
    """Full-resolution pixel coordinate to the 320x240 frame (pixel centres line up)."""
    return (px + 0.5) * ANALYSIS_SCALE - 0.5


def agm(a: float, b: float) -> float:
    for _ in range(5):
        a, b = (a + b) / 2, math.sqrt(a * b)
    return a


def simulate(length_m: float, theta0: float, g: float, seconds: float, dt: float) -> np.ndarray:
    """Angle at every dt from release at rest, RK4 on the nonlinear pendulum."""
    k = g / length_m
    n = int(round(seconds / dt)) + 1
    out = np.empty(n)
    th, om = theta0, 0.0
    for i in range(n):
        out[i] = th
        k1t, k1o = om, -k * math.sin(th)
        k2t, k2o = om + dt / 2 * k1o, -k * math.sin(th + dt / 2 * k1t)
        k3t, k3o = om + dt / 2 * k2o, -k * math.sin(th + dt / 2 * k2t)
        k4t, k4o = om + dt * k3o, -k * math.sin(th + dt * k3t)
        th += dt / 6 * (k1t + 2 * k2t + 2 * k3t + k4t)
        om += dt / 6 * (k1o + 2 * k2o + 2 * k3o + k4o)
    return out


def period_from_crossings(theta: np.ndarray, dt: float) -> float:
    """Mean full period from linearly interpolated zero crossings."""
    s = np.signbit(theta)
    idx = np.nonzero(s[1:] != s[:-1])[0]
    t = (idx + theta[idx] / (theta[idx] - theta[idx + 1])) * dt
    return 2 * float(np.mean(np.diff(t)))


def render(name: str, length_m: float, release_deg: float, g: float, seconds: float) -> None:
    theta0 = math.radians(release_deg)
    dt = 1 / (FPS * SUBSTEPS)
    fine = simulate(length_m, theta0, g, seconds, dt)

    period_s = 2 * math.pi * math.sqrt(length_m / g) / agm(1, math.cos(theta0 / 2))
    sim_period = period_from_crossings(fine, dt)
    # Self-check: integrator and the AGM closed form must agree.
    assert abs(sim_period - period_s) / period_s < 1e-4, (sim_period, period_s)

    frames = fine[::SUBSTEPS]
    clip = HERE / "clips" / f"{name}.mp4"
    clip.parent.mkdir(exist_ok=True)
    out = cv2.VideoWriter(str(clip), cv2.VideoWriter_fourcc(*"mp4v"), FPS, (W, H))
    if not out.isOpened():
        raise RuntimeError(f"cannot open video writer for {clip}")

    shift = 4  # sub-pixel drawing: coordinates in 1/16 px
    sc = 1 << shift
    piv = (round(PIVOT[0] * sc), round(PIVOT[1] * sc))
    r = length_m * PX_PER_M
    for th in frames:
        img = np.full((H, W, 3), WALL_BGR, np.uint8)
        bob = (round((PIVOT[0] + r * math.sin(th)) * sc), round((PIVOT[1] + r * math.cos(th)) * sc))
        cv2.line(img, piv, bob, (60, 60, 60), 1, cv2.LINE_AA, shift)
        cv2.circle(img, piv, 4 * sc, (40, 40, 40), -1, cv2.LINE_AA, shift)
        cv2.circle(img, bob, BOB_RADIUS_PX * sc, BOB_BGR, -1, cv2.LINE_AA, shift)
        out.write(img)
    out.release()

    hsv = cv2.cvtColor(np.uint8([[BOB_BGR]]), cv2.COLOR_BGR2HSV)[0, 0]
    calib = {
        "clip": clip.name,
        "lengthM": length_m,
        "pivot": {"x": to_analysis(PIVOT[0]), "y": to_analysis(PIVOT[1])},
        "bobHsv": [int(v) for v in hsv],
        "truth": {
            "g": g,
            "releaseDeg": release_deg,
            "periodS": round(period_s, 6),
            "pxPerM": PX_PER_M * ANALYSIS_SCALE,
            "fps": FPS,
        },
    }
    calib_path = HERE / "calib" / f"{name}.json"
    calib_path.parent.mkdir(exist_ok=True)
    calib_path.write_text(json.dumps(calib, indent=2) + "\n")

    cap = cv2.VideoCapture(str(clip))
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    cap.release()
    assert n == len(frames), f"{clip.name}: wrote {len(frames)} frames, reads back {n}"
    print(f"{clip.name}: {n} frames, T = {period_s:.4f} s (sim {sim_period:.4f} s), g = {g}")


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--length", type=float, nargs="+", default=[1.0], help="string length to bob centre, metres")
    p.add_argument("--angle", type=float, nargs="+", default=[5, 10, 45], help="release angle, degrees")
    p.add_argument("--g", type=float, default=9.81, help="g used to simulate, m/s^2")
    p.add_argument("--seconds", type=float, default=30)
    a = p.parse_args()
    for L in a.length:
        if not 0.2 <= L <= 1.1:
            p.error(f"length {L} m does not fit the 640x480 frame at {PX_PER_M} px/m (0.2 to 1.1 m)")
        for deg in a.angle:
            render(f"synth_L{L:.2f}m_{deg:g}deg", L, deg, a.g, a.seconds)


if __name__ == "__main__":
    main()
