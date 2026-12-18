# AirLab metrics (B-4)

Written Dec 18 from `run_clips.py` (synthetic) and `iris/check.py` (IRIS). Rerun both and update this file
when the homemade clips are filmed. Each source is reported on its own. Never add them into one number.

| Source | Runs | What it can show |
| --- | --- | --- |
| Homemade (our phone, our pendulum) | 0 so far | Everything, including absolute g. **Not filmed yet** |
| IRIS (real lab footage, not ours) | 80 runs from 20 takes | Tracking and the angle correction on real video. Not absolute g: the rope length is not given to the centre of the ball |
| Synthetic (rendered by `make_synthetic.py`) | 20 runs | A code check against known answers. **Not a result to quote** |

## 1. g accuracy

| Source | Corrected g, median absolute error | Uncorrected g, median absolute error | Against |
| --- | --- | --- | --- |
| Homemade | not filmed yet | not filmed yet | 9.78 m/s² (Chennai) |
| IRIS | see below | see below | no true g available |
| Synthetic, 11 clean and wide runs | 0.001 m/s² | 0.023 m/s² | 9.81 m/s², the g used to render them |

**IRIS, what it does show.** Inside one take, as the swing dies down from about 25° or 50° to 5°, g moves
4.4% before correction and 1.1% after (median of 20 takes). So the correction removes most of the angle
effect on real footage. Its corrected g is 9.44 m/s² with the listed 0.50 m, which fits a length about 2 cm
longer than listed: the rope was most likely measured to the top of the ball, not its centre.

## 2. Mistake detection

| Source | Main mistake matches the label | False alarms on clean runs |
| --- | --- | --- |
| Homemade | not filmed yet | not filmed yet |
| IRIS | not scored: the takes have no independent mistake labels | `out_of_plane` fired on 0 of 80 runs |
| Synthetic | 17 of 20 | 1 of 7 |

The three synthetic misses:

| Clip | Label | AirLab said | Why |
| --- | --- | --- | --- |
| `synth_L1.00m_10deg` | none | wide_release | Rendered at 10.00°, read as 10.01°. The rule fires above 10°. See the decision below |
| `synth_L1.00m_30deg_turned_n6` | out_of_plane | wide_release | A phone turned 30° shrinks the swing sideways. The pivot-to-bob distance then varies about 6%, under the 9.2% limit that holds at 27° since the Dec 17 angle-based limit. The swing still counts as wide, so the student still gets a mistake, just not the right one. Corrected g is 0.7% low |
| `synth_L1.00m_8deg_turned_n6` | out_of_plane | none | At 8° a turned phone barely changes the distance, so no rule can see it. It also barely matters: the period is untouched, and corrected g is 9.80 against 9.81 m/s² |

## 3. Thresholds (B3.1)

No threshold changed. The 5% (`out_of_plane`) and 10% (`bob_lost`) limits give no false alarms on IRIS or on
the clean synthetic clips. The dim-light clip is tracked, and the occluded clip is caught as `bob_lost`.
Retune only if the homemade clips show a problem, then rerun `export_fixtures.py` and the physics tests.

**The 10° decision.** No margin. The rule stays "over 10°" because the coach, the gauge and the advice all say
"below 10°". A margin of a fraction of a degree would only make this one synthetic clip pass, and on real
footage the release reads several degrees high from the pivot tap alone (IRIS: 25.4° read for a 20° setting).
So the fix is in how we film, not in the rule: clean homemade clips aim for about 7°, not 10°.
The synthetic 10° clip stays labelled `none` and stays counted as a false alarm, so nothing is hidden.

## 4. Pitch line

Only from real footage, with the source named:

> On 20 takes of real lab footage we did not film, AirLab's angle correction cut the spread in g from 4.4% to 1.1% as the swing died down, and it called the wide release on all 20 first runs.

When the homemade clips are in, use the CONTEXT.md line with those numbers only:

> On [N] runs, corrected g landed within [X]% of the local value, and AirLab named the right mistake in [A] of [B] runs.
