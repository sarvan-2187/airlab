"""Render synthetic pendulum clips with a known length, release angle and g.

Simulates the full nonlinear pendulum (theta'' = -(g/L) sin theta), so the
large-angle period stretch is real and the AGM correction can be tested
against it. Writes the video to clips/ (git-ignored) and its calibration
JSON to calib/ (committed). See README.md for the JSON format.

    python make_synthetic.py                         # 1.0 m at 5, 10 and 45 degrees
    python make_synthetic.py --length 0.5 --angle 20 30
    python make_synthetic.py --variant too_few --noise 6
    python make_synthetic.py --mistakes              # the labelled mistake set (see MISTAKE_SET)

Variants fake one student mistake each, so every rule has clips without a real
pendulum:
    clean      a plain swing
    too_few    the bob is caught and held still after 3 full swings
    circling   the bob also swings towards the camera (an ellipse), so the
               pivot-to-bob distance on screen changes
    turned     the phone is turned 30 degrees from square-on (x squashed)
    occluded   a door frame hides part of the swing, so frames lose the bob
    dim        dim light and sensor noise, so the tracker loses the bob
--noise adds Gaussian sensor noise (grey levels) and a slight blur to any clip.
"""

import argparse
import json
import math
import zlib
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
VARIANTS = ("clean", "too_few", "circling", "turned", "occluded", "dim")
TURN_DEG = 30                   # "turned": phone angle from square-on
CIRCLE_DEG = 20                 # "circling": swing towards the camera, degrees
CAUGHT_AFTER = 3                # "too_few": full swings before the bob is caught
OCCLUDER = (221, 296)           # "occluded": door frame over the far (left) end of an 8 deg, 1 m swing, full-res x; the bob starts on the right, in view for the tap

# (length m, release deg, variant, noise, label) for --mistakes
MISTAKE_SET = [
    (1.0, 5, "clean", 6, "none"),
    (0.5, 5, "clean", 6, "none"),
    (1.0, 8, "clean", 6, "none"),
    (1.0, 30, "clean", 6, "wide_release"),
    (1.0, 8, "too_few", 6, "too_few"),
    (0.5, 8, "too_few", 6, "too_few"),
    (1.0, 8, "circling", 6, "out_of_plane"),
    (0.5, 8, "circling", 6, "out_of_plane"),
    (1.0, 8, "turned", 6, "out_of_plane"),
    (1.0, 30, "turned", 6, "out_of_plane"),
    (1.0, 8, "occluded", 6, "bob_lost"),
    (1.0, 8, "dim", 0, "none"),          # dim light the tracker should still handle
]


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


def frame_noise(img: np.ndarray, sigma: float, rng: np.random.Generator) -> np.ndarray:
    if sigma <= 0:
        return img
    img = cv2.GaussianBlur(img, (3, 3), 0)
    return np.clip(img + rng.normal(0, sigma, img.shape), 0, 255).astype(np.uint8)


def render(
    name: str, length_m: float, release_deg: float, g: float, seconds: float,
    variant: str = "clean", noise: float = 0.0,
) -> None:
    theta0 = math.radians(release_deg)
    dt = 1 / (FPS * SUBSTEPS)
    fine = simulate(length_m, theta0, g, seconds, dt)

    period_s = 2 * math.pi * math.sqrt(length_m / g) / agm(1, math.cos(theta0 / 2))
    sim_period = period_from_crossings(fine, dt)
    # Self-check: integrator and the AGM closed form must agree.
    assert abs(sim_period - period_s) / period_s < 1e-4, (sim_period, period_s)

    frames = fine[::SUBSTEPS].copy()
    t_frames = np.arange(len(frames)) / FPS
    if variant == "too_few":
        caught = np.nonzero(t_frames >= CAUGHT_AFTER * period_s)[0]
        # Caught at the next pass through the bottom, then held still.
        first = caught[0] + int(np.argmax(np.abs(frames[caught]) < math.radians(1)))
        frames[first:] = 0.0
    # Sideways swing towards the camera, a quarter period out of step: an ellipse.
    depth = (
        math.radians(CIRCLE_DEG) * np.sin(2 * math.pi * t_frames / period_s)
        if variant == "circling" else np.zeros(len(frames))
    )
    squash = math.cos(math.radians(TURN_DEG)) if variant == "turned" else 1.0
    rng = np.random.default_rng(zlib.crc32(name.encode()))
    clip = HERE / "clips" / f"{name}.mp4"
    clip.parent.mkdir(exist_ok=True)
    out = cv2.VideoWriter(str(clip), cv2.VideoWriter_fourcc(*"mp4v"), FPS, (W, H))
    if not out.isOpened():
        raise RuntimeError(f"cannot open video writer for {clip}")

    shift = 4  # sub-pixel drawing: coordinates in 1/16 px
    sc = 1 << shift
    piv = (round(PIVOT[0] * sc), round(PIVOT[1] * sc))
    r = length_m * PX_PER_M
    first_frame = None
    for th, ph in zip(frames, depth):
        # 3D bob direction, projected straight onto the wall plane.
        bx = math.sin(th) * squash
        by = math.cos(th) * math.cos(ph)
        img = np.full((H, W, 3), WALL_BGR, np.uint8)
        bob = (round((PIVOT[0] + r * bx) * sc), round((PIVOT[1] + r * by) * sc))
        cv2.line(img, piv, bob, (60, 60, 60), 1, cv2.LINE_AA, shift)
        cv2.circle(img, piv, 4 * sc, (40, 40, 40), -1, cv2.LINE_AA, shift)
        cv2.circle(img, bob, BOB_RADIUS_PX * sc, BOB_BGR, -1, cv2.LINE_AA, shift)
        if variant == "occluded":
            img[:, OCCLUDER[0]:OCCLUDER[1]] = (90, 110, 130)
        if variant == "dim":
            img = (img * 0.22).astype(np.uint8)
            img = frame_noise(img, 14, rng)
        img = frame_noise(img, noise, rng)
        if first_frame is None:
            first_frame = img
        out.write(img)
    out.release()

    # Sample the bob colour where a student would tap it, in the first frame.
    bob0 = (PIVOT[0] + r * math.sin(frames[0]) * squash, PIVOT[1] + r * math.cos(frames[0]) * math.cos(depth[0]))
    small = cv2.resize(first_frame, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    tap = (to_analysis(bob0[0]), to_analysis(bob0[1]))
    tx, ty = round(tap[0]), round(tap[1])
    patch = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)[ty - 1 : ty + 2, tx - 1 : tx + 2].reshape(-1, 3)
    hsv = np.median(patch, axis=0)
    calib = {
        "clip": clip.name,
        "lengthM": length_m,
        "pivot": {"x": to_analysis(PIVOT[0]), "y": to_analysis(PIVOT[1])},
        "bobHsv": [int(v) for v in hsv],
        "bob": {"x": round(tap[0], 2), "y": round(tap[1], 2)},
        "truth": {
            "variant": variant,
            "noise": noise,
            "g": g,
            "lengthM": length_m,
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
    p.add_argument("--variant", choices=VARIANTS, default="clean")
    p.add_argument("--noise", type=float, default=0.0, help="sensor noise, grey levels (0 = none)")
    p.add_argument("--mistakes", action="store_true", help="render the labelled MISTAKE_SET")
    a = p.parse_args()
    if a.mistakes:
        for L, deg, variant, noise, _label in MISTAKE_SET:
            render(clip_name(L, deg, variant, noise), L, deg, a.g, a.seconds, variant, noise)
        return
    for L in a.length:
        if not 0.2 <= L <= 1.1:
            p.error(f"length {L} m does not fit the 640x480 frame at {PX_PER_M} px/m (0.2 to 1.1 m)")
        for deg in a.angle:
            render(clip_name(L, deg, a.variant, a.noise), L, deg, a.g, a.seconds, a.variant, a.noise)


def clip_name(length_m: float, deg: float, variant: str, noise: float) -> str:
    name = f"synth_L{length_m:.2f}m_{deg:g}deg"
    if variant != "clean":
        name += f"_{variant}"
    if noise:
        name += f"_n{noise:g}"
    return name


if __name__ == "__main__":
    main()
