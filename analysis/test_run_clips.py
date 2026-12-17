"""Tests for run_clips.py. Run from analysis/: python -m unittest"""

import csv
import json
import math
import unittest

import cv2
import numpy as np

import make_synthetic as syn
import run_clips as rc
from morpheus import check

PIVOT = (160.0, 20.0)
G = 9.81


def samples(release_deg, length_m=1.0, seconds=25.0, radius_px=190.0, offset_deg=0.0, fps=30):
    """Perfect samples of a simulated pendulum: no video, no tracker."""
    sub = 20
    theta = syn.simulate(length_m, math.radians(release_deg), G, seconds, 1 / (fps * sub))[::sub]
    theta = theta + math.radians(offset_deg)
    return [
        rc.Sample(i / fps, PIVOT[0] + radius_px * math.sin(a), PIVOT[1] + radius_px * math.cos(a), True)
        for i, a in enumerate(theta)
    ]


def ids(result):
    return [m["id"] for m in result.mistakes]


class Physics(unittest.TestCase):
    def test_agm_squared_matches_context_table(self):
        for deg, want in [(5, 0.999), (10, 0.996), (15, 0.991), (30, 0.966), (45, 0.925), (60, 0.868)]:
            # The table is rounded (and 5 deg is 0.99905), so allow one unit in the last place.
            self.assertAlmostEqual(rc.agm_squared(math.radians(deg)), want, delta=0.0011)

    def test_zero_crossing_is_interpolated(self):
        t = np.array([0.0, 1.0])
        self.assertAlmostEqual(rc.zero_crossings(t, np.array([0.3, -0.1]))[0], 0.75)

    def test_period_of_a_sine(self):
        t = np.arange(0, 20, 1 / 30)
        cross = rc.zero_crossings(t, 0.1 * np.cos(2 * math.pi * t / 1.7))
        period, cycles = rc.period_from_crossings(cross)
        self.assertAlmostEqual(period, 1.7, delta=0.0005)
        self.assertEqual(cycles, 11)

    def test_jitter_near_zero_is_not_a_swing(self):
        t = np.arange(0, 10, 1 / 30)
        theta = 0.2 * np.cos(2 * math.pi * t / 2)
        noisy = theta + 0.01 * np.where(np.arange(len(t)) % 2, 1, -1)
        self.assertEqual(len(rc.zero_crossings(t, noisy)), len(rc.zero_crossings(t, theta)))

    def test_corrected_g_recovers_true_g(self):
        for deg in (5, 10, 20, 30, 45):
            r = rc.analyse(samples(deg), PIVOT, 1.0)
            self.assertAlmostEqual(r.g_corrected, G, delta=G * 0.002, msg=f"{deg} deg")

    def test_pivot_tap_offset_does_not_move_theta0(self):
        r = rc.analyse(samples(20, offset_deg=1.0), PIVOT, 1.0)
        self.assertAlmostEqual(r.theta0_deg, 20, delta=0.1)

    def test_run_stops_at_ten_swings(self):
        r = rc.analyse(rc.trim_run(samples(5, seconds=30), PIVOT), PIVOT, 1.0)
        self.assertEqual(r.cycles, 10)


class Rules(unittest.TestCase):
    def test_clean_run_has_no_mistake(self):
        self.assertEqual(ids(rc.analyse(samples(5), PIVOT, 1.0)), [])

    def test_bob_lost_over_ten_percent(self):
        s = samples(5)
        for every, want in [(11, []), (9, ["bob_lost"])]:
            lost = [x._replace(found=i % every != 0) for i, x in enumerate(s)]
            self.assertEqual(ids(rc.analyse(lost, PIVOT, 1.0)), want)

    def test_too_few_under_five_cycles(self):
        # Crossings start a quarter swing after release, so n + 0.4 swings hold n cycles.
        period = 2.007
        self.assertEqual(ids(rc.analyse(samples(5, seconds=5.4 * period), PIVOT, 1.0)), [])
        self.assertEqual(ids(rc.analyse(samples(5, seconds=4.9 * period), PIVOT, 1.0)), ["too_few"])

    def test_out_of_plane_over_five_percent(self):
        s = samples(5)
        for spread, want in [(0.04, []), (0.06, ["out_of_plane"])]:
            moved = [
                x._replace(x=PIVOT[0] + (x.x - PIVOT[0]) * k, y=PIVOT[1] + (x.y - PIVOT[1]) * k)
                for i, x in enumerate(s)
                for k in [1 + spread / 2 * math.sin(i / 7)]
            ]
            self.assertEqual(ids(rc.analyse(moved, PIVOT, 1.0)), want)

    def test_wide_release_and_severity(self):
        for deg, want in [(9.5, None), (12, "warn"), (25, "strong")]:
            m = rc.analyse(samples(deg), PIVOT, 1.0).mistakes
            self.assertEqual(m[0]["severity"] if m else None, want)

    def test_length_suspect_only_when_nothing_else(self):
        self.assertEqual(ids(rc.analyse(samples(5), PIVOT, 1.1)), ["length_suspect"])
        self.assertEqual(ids(rc.analyse(samples(45), PIVOT, 1.1)), ["wide_release"])

    def test_rule_order(self):
        s = [x._replace(found=i % 5 != 0) for i, x in enumerate(samples(45, seconds=6))]
        self.assertEqual(ids(rc.analyse(s, PIVOT, 1.0)), ["bob_lost", "too_few", "wide_release"])

    def test_bob_never_found(self):
        r = rc.analyse([rc.Sample(i / 30, 0, 0, False) for i in range(90)], PIVOT, 1.0)
        self.assertEqual(ids(r), ["bob_lost", "too_few"])
        self.assertIsNone(r.g_corrected)


class Tracker(unittest.TestCase):
    ORANGE_BGR = (0, 128, 255)
    HSV = (15, 255, 255)

    def frame(self, *circles):
        img = np.full((240, 320, 3), (205, 215, 220), np.uint8)
        for x, y, r in circles:
            cv2.circle(img, (x, y), r, self.ORANGE_BGR, -1)
        return img

    def test_picks_patch_near_last_position_over_a_bigger_one(self):
        img = self.frame((60, 60, 5), (250, 180, 20))
        x, y = rc.find_bob(img, self.HSV, (62, 61), 40)
        self.assertAlmostEqual(x, 60, delta=0.3)
        self.assertAlmostEqual(y, 60, delta=0.3)

    def test_no_bob(self):
        self.assertIsNone(rc.find_bob(self.frame(), self.HSV, None, 40))

    def test_red_hue_wraps(self):
        img = np.full((240, 320, 3), 255, np.uint8)
        cv2.circle(img, (100, 100), 8, (10, 0, 255), -1)  # hue 178 or so
        self.assertIsNotNone(rc.find_bob(img, (2, 255, 255), None, 40))


    def test_yellow_lit_wall_is_not_the_bob(self):
        # Colours measured in the Morpheus clips: the wall is 6 to 8 hue steps from the bob.
        for wall, sampled in [((22, 163, 92), (14, 206, 190)), ((21, 169, 125), (15, 205, 184))]:
            img = np.full((240, 320, 3), wall, np.uint8)
            cv2.circle(img, (100, 100), 7, (14, 206, 190), -1)
            pos = rc.find_bob(cv2.cvtColor(img, cv2.COLOR_HSV2BGR), sampled, (100, 100), 40)
            self.assertIsNotNone(pos)
            self.assertAlmostEqual(pos[0], 100, delta=0.3)
            self.assertAlmostEqual(pos[1], 100, delta=0.3)


class MissingFrames(unittest.TestCase):
    def test_counts_dropped_frames(self):
        theta = syn.simulate(1.0, math.radians(45), G, 6, 1 / 30)
        self.assertEqual(check.count_jumps(theta), 0)
        bottom = np.nonzero(np.diff(np.signbit(theta)))[0]
        self.assertEqual(check.count_jumps(np.delete(theta, bottom[:3])), 3)


class SyntheticVideo(unittest.TestCase):
    """End to end: video file, tracker, physics. The 1% target from the task."""

    def test_period_and_angle_within_one_percent(self):
        for deg, mistake in [(5, "none"), (45, "wide_release")]:
            name = f"synth_L1.00m_{deg}deg"
            if not (rc.CLIPS / f"{name}.mp4").exists():
                syn.render(name, 1.0, deg, G, 30)
            calib = json.loads((rc.CALIB / f"{name}.json").read_text())
            r = rc.analyse_clip(calib, rc.CLIPS)
            truth = calib["truth"]
            self.assertAlmostEqual(r.period_s, truth["periodS"], delta=0.01 * truth["periodS"])
            self.assertAlmostEqual(r.release_deg, deg, delta=0.01 * deg)
            self.assertAlmostEqual(r.theta0_deg, deg, delta=0.01 * deg)
            self.assertAlmostEqual(r.g_corrected, truth["g"], delta=0.005 * truth["g"])
            self.assertEqual(r.main_mistake, mistake)


if __name__ == "__main__":
    unittest.main()


class MistakeSet(unittest.TestCase):
    def test_every_rule_has_clips_and_names_are_unique(self):
        names = [syn.clip_name(L, d, v, n) for L, d, v, n, _ in syn.MISTAKE_SET]
        self.assertEqual(len(names), len(set(names)))
        labels = {label for *_, label in syn.MISTAKE_SET}
        self.assertTrue({"none", "too_few", "out_of_plane", "wide_release", "bob_lost"} <= labels)
        for _, _, variant, _, _ in syn.MISTAKE_SET:
            self.assertIn(variant, syn.VARIANTS)

    def test_mistake_set_is_in_labels_csv(self):
        with open(rc.LABELS, newline="", encoding="utf-8") as f:
            rows = {r["clip"]: r["mistake"] for r in csv.DictReader(f)}
        for L, d, v, n, label in syn.MISTAKE_SET:
            self.assertEqual(rows.get(syn.clip_name(L, d, v, n)), label)
