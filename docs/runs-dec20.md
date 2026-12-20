# Ten real pendulum runs, Dec 20

Task A4.4 in `docs/plan.md`, taken over from Rohith. About 45 minutes. Nothing here is measured yet: write only what the phone shows.

## Set up

- [ ] About 1.1 m of string hung from a door frame, in front of a plain wall. Good light, fan off.
- [ ] A small, compact bob wrapped in matte orange or green tape.
- [ ] Length measured from the hanging point to the **centre** of the bob.
- [ ] Phone A, propped up about 1.5 m away and square to the swing: `https://airlab-iqoo-nine.vercel.app`, language English.
- [ ] Phone B beside it, filming each run with its own camera: landscape, 30 fps, kept still, pivot and bob both in view for the whole swing.
- [ ] One practice run first.

## Runs

Film each run from before the release until the app stops, at least 10 full swings (run 9 is short on purpose). Name the film after the run: `run01.mp4`, `run02.mp4`. Tap **Save the samples** on one clean run.

| Run | Length (m) | Release | Do this | The app should say | T (s) | g measured | g corrected | The app said |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1.00 | 5° | Let go gently | No mistakes | | | | |
| 2 | 1.00 | 8° | Let go gently | No mistakes | | | | |
| 3 | 1.00 | 30° | Let go gently | Wide release | | | | |
| 4 | 1.00 | 45° | Let go gently | Wide release | | | | |
| 5 | 0.75 | 8° | Shorten and measure again | No mistakes | | | | |
| 6 | 0.50 | 8° | Shorten and measure again | No mistakes | | | | |
| 7 | 0.50 | 30° | Let go gently | Wide release | | | | |
| 8 | 1.00 | 8° | Push sideways so the bob circles | Out of plane | | | | |
| 9 | 1.00 | 8° | Catch the bob after 3 swings and press Stop | Too few swings | | | | |
| 10 | 1.00 | 8° | Type 1.10 for the length on purpose | Check the length | | | | |

Write the length you measured if it is not exactly the one in the table.

## Then, on phone A

- [ ] The **Graph** tab draws a line from runs 2, 5 and 6. Its g: ______ m/s²
- [ ] Airplane mode on, close the app, open it again: it opens, past runs are listed, the demo runs.
- [ ] Time from tapping the icon to the Lab home: ______ s (limit: 2 s)

## What went wrong

Phone used: ______. Worst problem, and in which run:

## After the session

1. Copy the films to `analysis/clips/`. Git ignores them; share them on Drive.
2. Make one calibration file per film in `analysis/calib/`, add a row to `analysis/labels.csv`, and run `python run_clips.py`.
3. Put the real numbers in `analysis/metrics.md`, `README.md`, `docs/deck.md` and `docs/demo-script.md`. Real and synthetic runs never share a figure.
