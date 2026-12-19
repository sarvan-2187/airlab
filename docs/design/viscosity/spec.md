# Viscosity (E11) spec

Gate B approved by Sarvan on 19 December 2026. The OPPO spike is pending. All `// tune` thresholds are untuned and unchanged.
Sources: `research.md` (figures, table values), the screens canvas https://claude.ai/artifact/W87qcbTLqYF1WqaFkuVupz (Rohith's account; ask him for the share link), `docs/prompts/rohith-prompt.md` R-1.

## Aim
To find the coefficient of viscosity of a given liquid by measuring the steady (terminal) speed of a small ball falling through it.

## Inputs (Setup)
| Input | Unit | Default | Range |
| --- | --- | --- | --- |
| Ball diameter | mm | 4.0 | 1 to 8 |
| Ball material ρ | kg/m³ | glass 2500 (steel 7850, or typed) | 1000 to 20000 |
| Liquid σ, table η | kg/m³ | glycerine 1261 (castor oil 960, honey 1420 no table value, or typed) | |
| Glycerine purity | % | 100 | 90 to 100 |
| Temperature | °C | 30 | 10 to 40 |
| Jar inner diameter | cm | 5.0 | 1 to 20 |

**Changed from the brief:** coloured glass beads of 4 to 5 mm are the default. A 5 mm steel ball in warm glycerine has Re about 1.5 (fast_fall), a 3 mm one is only about 4 px at 25 cm in frame, and steel is shiny, which the colour tracker cannot follow. Steel stays as an option ("paint it or wrap it in coloured tape").

Setup shows a pre-drop check: expected v and Re from the table η, and the jar ratio.

## Calibration and capture
- Tap two ruler marks inside the liquid, type the distance (default 15 cm). Then tap the ball to sample its colour (pendulum tracker, `apps/web/src/tracking/tracker.ts`).
- Camera: shared `sensors/cameraFrames.ts` (320x240, rVFC media time, wake lock). Keep about 15 cm of liquid in frame, top 5 cm out of view.
- Each drop runs from first sighting until the ball leaves the frame. Stop after 3 drops or 60 s.
- Pixel y converts to metres by the two marks; samples are `{ t, y, found }`.

## Analysis (done: `packages/physics/src/experiments/viscosity/drops.ts`)
- Speed: sliding straight-line fit, 5 samples a window.
- Steady stretch: longest run of window speeds all within 3% of the run mean. v is one fit over that stretch.
- η = 2r²(ρ − σ)g / 9v (Pa s, poise = ×10). Re = σvd/η.
- Mean η over balls, ± standard error, spread (max − min)/mean.
- Ladenburg wall factor 1 + 2.4r/R, shown under "Going further" only (not applied to the headline).
- Table value: glycerine from Segur and Oberstar 1951 (research.md), ln η interpolated over % and °C. Castor oil approximate. Honey: no table value, hide the % difference.

## Rules (in order, starting thresholds marked `// tune` in code)
1. bead_lost: over 10% of a drop's frames without the ball.
2. not_terminal: shortest steady stretch under 5 cm.
3. fast_fall: Re over 1.
4. wall_too_close: jar under 10 × ball diameter.
5. too_few_beads: fewer than 3 drops.
6. spread: η spread over 10%.

## Demo model (done: `simulateDrop`)
v(t) = vₜ(1 − e^(−t/τ)), τ = vₜ/g for the Stokes time constant (a few ms). Toggles: time from the top (large τ, short window), big ball 6 mm (fast_fall), dim light (`lostEvery`), narrow jar (2.5 cm), bubble on one ball (one ball 20% slow). Spec for the build: render these samples as synthetic frames and pass them through the real tracker, as the brief asks.

## Reel (6 scenes, poses 1, 2, 3, 4, 5, 7)
The titles, screen lines and narration are on the canvas frame "5 · The six reel scenes".

## Spike (open)
On the OPPO over HTTPS: film 3 drops of a coloured bead in glycerine, castor oil or honey. Pass: ball found in 90% or more of frames, tracking under 10 ms a frame, the 3 steady speeds within 3%. Retune the `// tune` values from these numbers.

## Risks
- A small ball is few pixels: use 4 to 5 mm coloured glass, and 15 cm in frame.
- The table η moves 8% per °C and 19% per 1% water, so the % difference is only a guide. Say so on Result.
- Bubbles on a ball: the spread rule catches them.

## Implementation notes before the OPPO spike

The camera uses the media clock. It waits for the sampled ball to leave view, starts on a sighting in the upper part of the frame and ends when a low ball disappears. A local straight fit smooths centroid steps. For long tracks the steady-speed search uses at most 200 sampled points. Compare missing-frame rates with raw camera counts during the spike. The 10 fps slow-stream warning over 2 seconds and all existing tune thresholds need device validation.

Demo frames are spaced to move about 3 pixels per frame at terminal speed. The 6 mm option uses painted steel to demonstrate fast fall. The top timing option exaggerates acceleration and limits the observed depth. A changed viscosity slider models a custom liquid with the same density. These are simulated conditions.
