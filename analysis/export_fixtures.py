"""Export tracked runs as JSON fixtures for packages/physics.

For every calib/*.json whose clip is on this machine: track the bob, cut the run
where the app would stop, round the samples, analyse the rounded samples, and
write samples plus the expected result to packages/physics/test/fixtures/.
The TypeScript tests must match these within 0.5% for g and exactly for the
main mistake.

    python export_fixtures.py
"""

import json
import math

from run_clips import CALIB, CLIPS, HERE, Sample, analyse, track, trim_run

OUT = HERE.parent / "packages" / "physics" / "test" / "fixtures"


def rounded(samples):
    return [Sample(round(s.t, 6), round(s.x, 3), round(s.y, 3), s.found) for s in samples]


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for path in sorted(CALIB.glob("*.json")):
        calib = json.loads(path.read_text(encoding="utf-8"))
        if not (CLIPS / calib["clip"]).exists():
            print(f"skipped {path.stem}: clip not on this machine")
            continue
        pivot = (calib["pivot"]["x"], calib["pivot"]["y"])
        start = (calib["bob"]["x"], calib["bob"]["y"]) if "bob" in calib else None
        samples = rounded(trim_run(track(CLIPS / calib["clip"], calib["bobHsv"], start), pivot))
        r = analyse(samples, pivot, calib["lengthM"])
        fixture = {
            "name": path.stem,
            "source": "synthetic" if "truth" in calib else "real",
            "calibration": {"pivot": calib["pivot"], "lengthM": calib["lengthM"]},
            "expected": {
                "periodS": r.period_s,
                "cycles": r.cycles,
                "releaseDeg": r.release_deg,
                "theta0Deg": r.theta0_deg,
                "gMeasured": r.g_measured,
                "gCorrected": r.g_corrected,
                "gUncertainty": r.g_uncertainty,
                "agmSquared": r.agm_squared,
                "radiusVariation": r.radius_variation,
                "lostFraction": r.lost_fraction,
                "mainMistake": r.main_mistake,
                "mistakes": [m["id"] for m in r.mistakes],
            },
            "samples": [[s.t, s.x, s.y, 1 if s.found else 0] for s in samples],
        }
        (OUT / f"{path.stem}.json").write_text(json.dumps(fixture, separators=(",", ":")) + "\n", encoding="utf-8")
        g = r.g_corrected if r.g_corrected is not None else math.nan
        print(f"{path.stem}: {len(samples)} samples, g corrected {g:.4f}, main mistake {r.main_mistake}")


if __name__ == "__main__":
    main()
