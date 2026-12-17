"""Precision of the L-T^2 graph, simulated (PRD section 6.7, B-6).

Repeats the PRD's Dec 17 simulation with the rules of fitLengthGraph in
packages/physics/src/lengthGraph.ts, ported here line for line:
- T^2 corrected to a small swing, least-squares line with L up and T^2 across
- intercept and slope errors: the larger of the known errors (2 mm per length,
  2 ms per period) and the scatter about the line, carried through the fit weights
- lengthCheck: cannot_tell if the span is under 0.40 m or twice the intercept
  error reaches 1 cm; too_short / too_long beyond -/+1 cm when the intercept is
  also over twice its error; otherwise ok

Every graph here is simulated. Nothing in lt2.md is a measurement.

    python lt2.py        # writes lt2.md
"""

import math
from pathlib import Path

import numpy as np

G = 9.78
TRIALS = 20_000
LENGTH_READING_ERROR_M = 0.002   # same constants as lengthGraph.ts
PERIOD_READING_ERROR_S = 0.002
LENGTH_OFFSET_LIMIT_M = 0.01
MIN_SPAN_M = 0.4
EPS = 1e-9
CATCH_OFFSETS_CM = (1.5, 2.5, 4.0)  # typed lengths this much too short

ROWS = [  # lengths (m), length noise (m), period noise (s); the PRD's four rows, then one more
    ((0.40, 0.60, 0.80, 1.00), 0.002, 0.002),
    ((0.50, 0.75, 1.00), 0.002, 0.002),
    ((0.40, 0.60, 0.80, 1.00), 0.005, 0.002),
    ((0.80, 0.90, 1.00), 0.002, 0.002),
    ((0.40, 0.70, 1.00), 0.002, 0.002),
]


def fit(lengths, periods):
    """fitLengthGraph for many graphs at once. lengths, periods: (trials, n), one reading per length."""
    x = periods ** 2                              # small swings: agmSquared = 1
    y = lengths
    n = x.shape[1]
    x_bar, y_bar = x.mean(1, keepdims=True), y.mean(1, keepdims=True)
    sxx = ((x - x_bar) ** 2).sum(1, keepdims=True)
    slope = ((x - x_bar) * (y - y_bar)).sum(1, keepdims=True) / sxx
    intercept = y_bar - slope * x_bar
    slope_w = (x - x_bar) / sxx
    inter_w = 1 / n - x_bar * (x - x_bar) / sxx
    known = np.hypot(LENGTH_READING_ERROR_M, slope * 2 * periods * PERIOD_READING_ERROR_S)
    scatter = np.sqrt(((y - (slope * x + intercept)) ** 2).sum(1, keepdims=True) / (n - 2))

    def through(w, e):
        return np.sqrt(((w * e) ** 2).sum(1))

    slope_err = np.maximum(through(slope_w, known), through(slope_w, scatter))
    inter_err = np.maximum(through(inter_w, known), through(inter_w, scatter))
    slope, intercept = slope[:, 0], intercept[:, 0]
    span = y.max(1) - y.min(1)

    check = np.full(len(slope), "ok", dtype=object)
    sure = np.abs(intercept) > 2 * inter_err
    check[sure & (intercept < -LENGTH_OFFSET_LIMIT_M)] = "too_short"
    check[sure & (intercept > LENGTH_OFFSET_LIMIT_M)] = "too_long"
    check[(span < MIN_SPAN_M - EPS) | (2 * inter_err >= LENGTH_OFFSET_LIMIT_M)] = "cannot_tell"
    return 4 * math.pi ** 2 * slope, 4 * math.pi ** 2 * slope_err, intercept, inter_err, check


def simulate(lengths, dl, dt, offset_m, rng):
    true = np.tile(np.array(lengths), (TRIALS, 1))
    periods = 2 * math.pi * np.sqrt(true / G) + rng.normal(0, dt, true.shape)
    typed = true + offset_m + rng.normal(0, dl, true.shape)
    return fit(typed, periods)


def self_check():
    """Same answers as the TypeScript tests on exact points."""
    lengths = np.array([[0.4, 0.6, 0.8, 1.0]])
    periods = 2 * math.pi * np.sqrt(lengths / G)
    g, _, b, _, c = fit(lengths - 0.025, periods)
    assert abs(g[0] - G) < 1e-9 and abs(b[0] + 0.025) < 1e-9 and c[0] == "too_short"
    g, _, b, _, c = fit(lengths, periods)
    assert c[0] == "ok"
    lengths = np.array([[0.5, 0.75, 1.0]])
    _, _, _, e, c = fit(lengths - 0.025, 2 * math.pi * np.sqrt(lengths / G))
    assert 2 * e[0] > 0.01 and c[0] == "cannot_tell"


def caught(lengths, dl, dt, rng):
    """Share of graphs that call each offset in CATCH_OFFSETS_CM too_short."""
    return [(simulate(lengths, dl, dt, -cm / 100, rng)[-1] == "too_short").mean() for cm in CATCH_OFFSETS_CM]


def main():
    self_check()
    rng = np.random.default_rng(17)
    lines = [
        "# L–T² graph precision (simulated)",
        "",
        f"Simulated, not measured. {TRIALS:,} random graphs per row, true g = {G} m/s², small swings, "
        "one reading per length. Made by `analysis/lt2.py` with the rules of `fitLengthGraph` "
        "(`packages/physics/src/lengthGraph.ts`).",
        "",
        "Correct lengths go in first: the **false call** column is how often a right set of lengths "
        "is called too short or too long. Then every typed length is made 1.5, 2.5 or 4 cm too short, "
        "and the last columns show how often the graph says so.",
        "",
        "| Lengths (m) | Error per reading | False call | Cannot tell (right lengths) | Spread in g (m/s²) | Median ± shown (m/s²) | "
        + " | ".join(f"Caught {cm} cm short" for cm in CATCH_OFFSETS_CM) + " |",
        "| --- | --- | --- | --- | --- | --- | " + " | ".join("---" for _ in CATCH_OFFSETS_CM) + " |",
    ]
    worst_false = 0.0
    for lengths, dl, dt in ROWS:
        g, g_err, _, _, check = simulate(lengths, dl, dt, 0.0, rng)
        false_call = np.isin(check, ["too_short", "too_long"]).mean()
        worst_false = max(worst_false, false_call)
        cannot = (check == "cannot_tell").mean()
        lines.append(
            f"| {', '.join(f'{l:.2f}' for l in lengths)} | {dl * 1000:.0f} mm, {dt * 1000:.0f} ms "
            f"| {false_call:.1%} | {cannot:.0%} | ± {g.std():.2f} | ± {np.median(g_err):.2f} | "
            + " | ".join(f"{c:.0%}" for c in caught(lengths, dl, dt, rng)) + " |"
        )
    lines += [
        "",
        f"Worst false call: {worst_false:.1%} (limit 5%).",
        "",
        "Reading the table: with three lengths from 0.50 to 1.00 m, or lengths bunched near 1 m, the graph "
        "always says \"cannot tell\": it cannot see 1 cm there. Lengths from 0.40 to 1.00 m are what the app "
        "should suggest. Even then it says \"cannot tell\" in about a quarter of graphs, because with 3 or 4 "
        "points the scatter often comes out above the known errors and pushes twice the intercept error past 1 cm. "
        "With 5 mm length errors it calls right lengths wrong more often than the 5% limit, because the "
        "known-error floor assumes 2 mm.",
        "",
    ]
    out = Path(__file__).with_name("lt2.md")
    out.write_text("\n".join(lines), encoding="utf-8")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
