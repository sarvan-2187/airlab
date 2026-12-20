"""Independent one-length reference using the existing tracker outputs."""
from collections import defaultdict
from math import sqrt
from statistics import mean, stdev


def coach_sessions(rows):
    groups = defaultdict(list)
    for row in rows:
        groups[(row["source"], float(row["length_m"]))].append(row)
    for (source, length), group in groups.items():
        readings, attempt = [], 0
        for row in group:
            attempt += 1
            if attempt == 6:
                actions = "start_viva"
            elif row["detected"] != "none":
                actions = "ask_redo"
            else:
                readings.append(float(row["g_corrected"]))
                ready = (len(readings) >= 3 and
                         stdev(readings) / sqrt(len(readings)) / mean(readings) <= .01 + 2.22e-16)
                actions = "log_reading " + ("start_viva" if ready else "ask_reading")
            yield {"source": "coach_session", "run": row["run"], "length_m": length,
                   "detected": row["detected"], "coach_actions": actions,
                   "coach_trial": attempt, "coach_readings": len(readings), "coach_source": source}
            if actions.endswith("start_viva"):
                readings, attempt = [], 0


if __name__ == "__main__":
    # Rebuild the TypeScript parity fixture without needing the raw videos.
    import csv
    import json
    from pathlib import Path

    here = Path(__file__).parent
    with (here / "results.csv").open() as f:
        rows = [r for r in csv.DictReader(f) if r["source"] != "coach_session"]
    with (here / "iris" / "results.csv").open() as f:
        rows.extend(dict(r, source="iris", length_m="0.5", detected=r["main_mistake"])
                    for r in csv.DictReader(f))
    expected = {r["run"]: r["coach_actions"] for r in coach_sessions(rows)}
    (here / "lab_coach.json").write_text(json.dumps(expected, indent=2) + "\n")
