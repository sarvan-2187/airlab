# Rohith: three camera experiments

You build experiments 6, 7 and 8: **viscosity** (camera tracks a falling bead), the **tangent galvanometer** (camera reads a compass needle), and **electromagnetic induction** (camera reads a galvanometer needle). All three reuse the bob tracker you know from the pendulum. The second and third share one new piece, the **needle reader**: tap the needle's pivot, tap its coloured tip, and get the needle's angle, the same atan2 the pendulum already uses.

## How to run

1. `git checkout main && git pull`, then `git checkout -b exp/<id>`.
2. Open Claude Code in the repo root, paste **one** prompt below, and stay with it. It stops twice for you:
   - **Gate A**: approve the screens;
   - **Gate B**: approve the plan.

   Reply "screens approved" and "plan approved", or ask for changes.
3. Run them in order: R-1, then R-2, then R-3.
4. Phase 5 (code) needs the experiment platform from Sarvan's Prompt 0 on `main`. Sarvan will message you when it lands, expected around 16:00 on Dec 19. Until then, do Phases 1 to 4.
5. Your account had little usage left on Dec 17. If it runs out, tell Sarvan at once: Sarvan takes over R-3, and your branch and docs carry on from where you stopped.

## Timeline (IST)

| When | You |
| --- | --- |
| Dec 19, 12:00 to 16:00 | R-1 viscosity: research, screens (Gate A), brainstorm and plan (Gate B), bead-tracking spike |
| Dec 19, 16:00 to 24:00 | R-1 build, after the platform lands. R-2 design in parallel |
| Dec 20, 08:00 to 11:30 | R-1 ship gate. R-2 build if time allows |
| Dec 20, 12:00 | Code freeze for the prototype: only experiments that pass the ship gate are shown |
| After Dec 20 | R-2 and R-3 for the finale (Top 15 out Dec 22, finale Dec 26 to 27) |

---

## Prompt R-1: Viscosity by terminal velocity (Stokes' law)

```text
You are working on AirLab, an offline phone app that watches a student's physics practical, finds the mistake, explains it, and runs a viva. Read CONTEXT.md, AGENTS.md and docs/prompts/experiment-standard.md first, and docs/experiment-platform.md if it exists. Follow the standard's workflow exactly: Phase 1 research, Phase 2 screens artifact then GATE A (stop and wait for "screens approved"), Phase 3 superpowers brainstorming and writing-plans then GATE B (stop and wait for "plan approved"), Phase 4 spike, Phase 5 build, Phase 6 ship gate. Never skip a gate. Never add experiment if-branches to App.tsx, Setup.tsx, Live.tsx or Result.tsx; use the experiment registry.

EXPERIMENT: coefficient of viscosity of a liquid by terminal velocity (id `viscosity`), Class 11.
Aim (confirm in Phase 1): to determine the coefficient of viscosity of a given viscous liquid by measuring the terminal velocity of a given spherical body.

WHAT THE PHONE DOES
The phone films a tall clear jar from the side while the student drops a small coloured bead into the liquid. The existing colour tracker follows the bead frame by frame (timed by requestVideoFrameCallback media time). AirLab finds the stretch where the speed is steady (terminal velocity), then works out η = 2 r² (ρ - σ) g / (9 v). Students normally time this with a stopwatch between two marks; the camera sees every frame and checks that the speed really was steady.

APPARATUS
Lab: tall glass jar of glycerine or castor oil, steel ball bearings, screw gauge, metre scale, thermometer, two rubber-band marks on the jar.
Home: a tall clear bottle or measuring cylinder, glycerine (chemist shop) or castor oil or honey, small steel balls or coloured glass beads, a ruler.
Size guidance for 30 fps, to put in Setup: a 4 to 6 mm bead (painted, or a coloured bead) so it covers at least 6 pixels; the phone 25 to 35 cm from the jar so about 25 cm of liquid fills the frame; the jar at least 10 times wider than the bead. A 5 mm steel ball in glycerine falls a few cm per second, so 20 cm takes a few seconds (about 100 frames): plenty. Work these figures out properly in Phase 1 and check them in the spike.

INPUTS (Setup)
Bead diameter (mm; mean of readings; leave a hook for a saved screw-gauge measurement later), bead material (steel, glass, or density in kg/m³), liquid (glycerine, castor oil, honey, or density), room temperature (°C), jar inner diameter (cm).

CALIBRATION (Capture, before dropping)
- Scale: best is to hold a ruler inside the liquid once, at the bead's path, and tap two marks a known distance apart (type it, e.g. 20 cm). This scale sees the same refraction as the bead, so the jar's curved glass does not bend the answer. Fallback: two marks on the jar's outside, with a note that this can be off by a few percent.
- Bead colour: tap the bead once before the drop (same as the pendulum's tap on the bob).

CAPTURE
Track from the drop until the bead leaves the frame or reaches the bottom. Show the path, a live speed reading, and the steady-speed band once found. Ask for 3 or more beads (drops); each is one row.

ANALYSIS (packages/physics/src/experiments/viscosity/)
- Positions in metres from the scale. Speed by a sliding straight-line fit of position against time.
- Terminal velocity: the longest stretch where the speed stays within 3% of its mean; v from a straight-line fit over that stretch.
- η = 2 r² (ρ - σ) g / (9 v) in Pa s (poise in brackets if the board uses it).
- Reynolds number Re = σ v d / η, to check Stokes' law holds.
- Across beads: mean η and spread. Compare with a table value for the liquid at the typed temperature (find and cite one in Phase 1; glycerine changes a lot with temperature, so say so).

MISTAKE RULES (in this order; starting thresholds, mark // tune)
1. bead_lost: more than 10% of frames without the bead. Fix: brighter light, plain background behind the jar, a brighter bead.
2. not_terminal: no stretch of steady speed at least 5 cm long, or the speed was still rising through the timed part. Fix: start timing lower; the bead needs a few cm to reach steady speed.
3. fast_fall: Re above 1. Stokes' law needs a slow fall. Fix: a smaller bead, or a thicker liquid.
4. wall_too_close: jar diameter less than 10 times the bead diameter (checked in Setup too). Fix: a wider jar or a smaller bead.
5. too_few_beads: fewer than 3 drops. Fix: drop at least 3 beads.
6. spread: η from different beads differs by more than 10%. Fix: measure each bead's diameter; remove air bubbles from beads before dropping.

RESULT SCREEN
Hero: η = ___ Pa s at t °C. Table value and % difference. The position–time graph with the steady stretch highlighted and its slope. Per-bead table. Mistake card. Working.

PROFESSOR REEL (4 to 6 steps)
1 (pose 1) The bead falling, replayed. 2 (pose 2) It speeds up, then falls at a steady speed: terminal velocity. 3 (pose 3) Then weight equals buoyancy plus viscous drag. 4 (pose 4) r² with your bead. 5 (pose 5) η = 2 r² (ρ - σ) g / (9 v) with your numbers. 6 (pose 7) Result.

VIVA TOPICS
What viscosity is; what terminal velocity is and why it happens; the three forces on the bead; why r² appears; why temperature matters; why the jar must be wide; why bubbles on the bead spoil it; Stokes' law and when it fails; one question per mistake rule.

RECORD
Board layout: aim, apparatus, formula, table (S.No, bead diameter, distance, time or v, η), calculation, result, precautions, sources of error.

DEMO MODE
Synthetic frames of a jar of liquid with a bead that starts from rest and approaches terminal velocity (exponential approach with the Stokes time constant), fed through the real tracker and analysis. Sliders: bead size, liquid. Toggles: timing from the top (not terminal), big bead (fast fall), dim light (bead lost), narrow jar, bubble on one bead (one slow outlier).

SPIKE (Phase 4; finish before Gate B)
On the OPPO over HTTPS, film a real bead falling through glycerine or oil (or honey). Pass: the bead is found in at least 90% of frames, tracking under 10 ms per frame, and the steady speed from three drops agrees within 3%. Report numbers.

REUSE
apps/web/src/tracking/ (the tracker, tap calibration), the frame loop and wake lock from the pendulum. Do not fork Live.tsx: use the platform's shared camera capture block.
```

---

## Prompt R-2: Tangent galvanometer (Earth's horizontal field) and the needle reader

```text
You are working on AirLab, an offline phone app that watches a student's physics practical, finds the mistake, explains it, and runs a viva. Read CONTEXT.md, AGENTS.md and docs/prompts/experiment-standard.md first, and docs/experiment-platform.md if it exists. Follow the standard's workflow exactly: Phase 1 research, Phase 2 screens artifact then GATE A (stop and wait for "screens approved"), Phase 3 superpowers brainstorming and writing-plans then GATE B (stop and wait for "plan approved"), Phase 4 spike, Phase 5 build, Phase 6 ship gate. Never skip a gate. Never add experiment if-branches to App.tsx, Setup.tsx, Live.tsx or Result.tsx; use the experiment registry.

EXPERIMENT: tangent galvanometer, finding the horizontal component of the Earth's magnetic field B_H (id `tangent-galvanometer`), Class 12. This is AirLab's first electromagnetism experiment, as the mentor asked. In Phase 1 confirm which boards have it (we believe AP and Telangana Intermediate do) and how they word it.

WHAT THE PHONE DOES
The phone looks straight down at the compass in the middle of the coil. The student taps the compass centre and the needle's coloured tip once; the NEEDLE READER (new, shared, built here) gives the needle angle every frame. AirLab waits until the needle stops swinging, then takes the reading itself, so no parallax and no guessing. For each current the student types I from the ammeter, takes the reading with the current forward and with it reversed, and AirLab computes the reduction factor K = I / tan θ and B_H = μ0 n K / (2 r).

THE NEEDLE READER (build first, shared with R-3 and later with Santhosh's meters)
apps/web/src/tracking/needle.ts, pure and unit-tested:
- angle of the tip around the tapped pivot, relative to a zero you set (same atan2 as the pendulum);
- settle detection: the angle stays within 0.5° for 1 s, giving a steady value and its spread;
- peak detection for R-3: the largest signed swing away from zero within a window, with its time;
- works for a compass seen from above and for a meter needle seen from the front.
Document it in docs/experiment-platform.md under shared blocks and tell Sarvan and Santhosh.

APPARATUS
Lab: tangent galvanometer, battery, rheostat, ammeter, commutator (reversing key), plug key, wires.
Home: a coil of insulated copper wire (say 20 to 50 turns) on a round box lid, a small compass at its centre, a 1.5 V cell, a resistor or rheostat, a multimeter as ammeter. Put a small bit of coloured tape on the needle's north tip if it is not already coloured.

INPUTS (Setup)
Number of turns n, coil radius r (cm; from the mean diameter), current I for each reading (A, typed), place (optional, to show the expected B_H for that place).

CAPTURE
1. Set the coil in the magnetic meridian: the plane of the coil along the needle. The app shows the needle line and the coil line drawn over the camera view and says "turn the coil until the lines match". Then, with no current, tap "Set zero".
2. For each current: forward reading (auto when steady), reverse the current, reverse reading (auto when steady). The table fills in: I, θ forward, θ reverse, mean θ, tan θ, K.
3. Coach lines: "Adjust the rheostat so the needle sits between 30° and 60°", "Wait, the needle is still swinging".
Keep the phone at least 25 cm above the compass: phones contain small magnets. The zero step takes in the phone's constant pull, as long as the phone does not move. Say this in Setup.

ANALYSIS (packages/physics/src/experiments/tangent-galvanometer/)
- Mean θ per current; K = I / tan θ; mean K and spread.
- B_H = μ0 n K / (2 r), μ0 = 4π × 10⁻⁷ T m/A. Show μT.
- Compare with the expected B_H for the place if given (from the World Magnetic Model; precompute a small table of Indian cities in Phase 1 and cite the source); otherwise show the rough Indian range and say so.

MISTAKE RULES (in this order; starting thresholds, mark // tune)
1. needle_lost: the tip not found in more than 10% of frames. Fix: light, a brighter tip mark, phone straight above.
2. not_in_meridian: forward and reverse readings differ by more than 4°. Fix: turn the coil until its plane lies along the needle with no current.
3. angle_out_of_range: mean θ below 30° or above 60°. The tangent changes too fast or too slowly there for a good reading. Fix: change the current (or the number of turns).
4. zero_drift: the no-current reading moved more than 2° between the start and the end. Something moved, or iron is near. Fix: keep keys, phones and steel away; set zero again.
5. too_few: fewer than 3 currents. Fix: take at least 3.
6. bh_suspect: B_H outside 25 to 45 μT. Fix: check n and r (r is the radius, not the diameter).

RESULT SCREEN
Hero: B_H = ___ μT. Expected value for the place and % difference. The table. A small graph of I against tan θ (a straight line whose slope is K). Mistake card. Working.

PROFESSOR REEL (4 to 6 steps)
1 (pose 1) The needle settles at θ. 2 (pose 6) Forward and reverse, averaged, to cancel a small misalignment. 3 (pose 3) tan θ = B coil / B_H. 4 (pose 5) K = I / tan θ with your numbers. 5 (pose 5) B_H = μ0 n K / 2r. 6 (pose 7) Result.

VIVA TOPICS
What B_H is; why the coil must be in the magnetic meridian; why the tangent law holds (two fields at right angles); why 30° to 60° is best; why we reverse the current; what the reduction factor means; why keep iron away; one question per mistake rule.

RECORD
Board layout: aim, apparatus, formula, table (S.No, I, θ1 to θ4 or forward and reverse as the board does, mean θ, tan θ, K), calculation, result, precautions, sources of error. If the board reads both ends of the needle, say in precautions that AirLab reads the coloured tip forward and reversed instead.

DEMO MODE
Synthetic top-down frames: compass, coil, a needle that swings and settles at tan θ = B coil / B_H with damping. Current slider and a reverse switch. Toggles: coil 10° off the meridian, too much current (θ above 60°), iron nearby (zero offset), bumped table (zero drift).

SPIKE (Phase 4; finish before Gate B)
On the OPPO, phone 25 to 30 cm above a real compass: tap pivot and tip, rotate the compass base by known angles (use a printed protractor under it). Pass: angle within 1° of the protractor; settle detection fires within 2 s of the needle stopping; phone-held-above shifts the needle by under 2° (measure it with and without the phone). Report numbers.
```

---

## Prompt R-3: Electromagnetic induction (Faraday and Lenz)

```text
You are working on AirLab, an offline phone app that watches a student's physics practical, finds the mistake, explains it, and runs a viva. Read CONTEXT.md, AGENTS.md and docs/prompts/experiment-standard.md first, and docs/experiment-platform.md if it exists. Follow the standard's workflow exactly: Phase 1 research, Phase 2 screens artifact then GATE A (stop and wait for "screens approved"), Phase 3 superpowers brainstorming and writing-plans then GATE B (stop and wait for "plan approved"), Phase 4 spike, Phase 5 build, Phase 6 ship gate. Never skip a gate. Never add experiment if-branches to App.tsx, Setup.tsx, Live.tsx or Result.tsx; use the experiment registry.

EXPERIMENT: electromagnetic induction with a coil, a bar magnet and a galvanometer (id `emi`), Class 12. NCERT Class 12 chapter 6 describes these as Faraday's experiments; in Phase 1 find whether any board lists it as an experiment or activity, and word the aim to match.
Aim (draft): to study electromagnetic induction, and to verify Faraday's and Lenz's laws, using a coil, a bar magnet and a galvanometer.

WHAT THE PHONE DOES
The phone watches the galvanometer needle with the NEEDLE READER from R-2 (tap pivot, tap tip, set zero). AirLab guides a short series of trials and records the needle's peak swing and its direction in each:
1. North pole pushed in, slowly. 2. North pole pushed in, fast. 3. North pole pulled out. 4. South pole pushed in. 5. Magnet held still inside the coil.
Then it checks the pattern a teacher looks for: no swing when the magnet is still (Faraday: only a change of flux makes current); a bigger swing when faster (rate of change); the direction flips when in becomes out, and when N becomes S (Lenz). The result is a verification with a table, not one number. Optional if time allows: drop the magnet through the coil from heights of 5, 10, 20 and 40 cm; the peak should grow with √h. Put it in the plan as optional.

APPARATUS
Lab: coil, bar magnet, centre-zero galvanometer, wires.
Home: a coil of 200 or more turns of thin insulated wire on a cardboard tube, a strong (neodymium) magnet, a cheap centre-zero galvanometer or microammeter. Do not build the two-LED version (LEDs back to back that flash by direction); put it in docs/FINALE.md.

INPUTS (Setup)
Number of turns (optional, for the record), magnet type, which trials to do (default all five).

CAPTURE
Needle reader with zero set; before each trial the app checks the needle is back at zero, shows the trial card ("Push the north pole in, slowly"), the student taps Go and moves the magnet; the app records the needle for 3 s and shows the peak with an arrow (left or right) and its size in degrees. Redo any trial.

ANALYSIS (packages/physics/src/experiments/emi/)
- Per trial: peak signed deflection relative to zero, time of peak, noise level before Go.
- Checks: in vs out opposite sign; N vs S opposite sign; |fast| at least 1.3 × |slow|; |still| below the noise level plus 1°.
- Summary table and the two law statements, each marked verified or not, with the figures behind it.

MISTAKE RULES (in this order; starting thresholds, mark // tune)
1. needle_lost: the tip not found in more than 10% of frames.
2. not_zeroed: the needle was more than 1° from zero when a trial started. Fix: wait for the needle to come back before the next trial.
3. no_deflection: all peaks under 2°. Fix: check the connections, use a stronger magnet or more turns, move faster.
4. still_moved: a swing of more than 2° in the "held still" trial. Fix: hold the magnet and the coil steady; keep the phone still.
5. pattern_mixed: a direction pair did not flip. The trial was done differently from its card, or a wire moved. Fix: redo that trial.
6. speed_same: the fast swing is not bigger than the slow one. Fix: make the slow push really slow and the fast one quick.

RESULT SCREEN
Hero: "Faraday's law: verified. Lenz's law: verified" (or which one did not hold, and why). The trial table with arrows and degrees. A small drawing per trial with the induced current's direction around the coil, the way the textbook draws it. Mistake card. Working.

PROFESSOR REEL (4 to 6 steps)
1 (pose 1) Your trials, replayed as needle swings. 2 (pose 2) Still magnet, no current: only a change in flux makes current. 3 (pose 6) Faster push, bigger swing. 4 (pose 3) In and out swing opposite ways; N and S swing opposite ways. 5 (pose 5) Lenz: the current opposes the change that makes it. 6 (pose 8) What it means: how a generator works.

VIVA TOPICS
What magnetic flux is; Faraday's law; Lenz's law and energy conservation; why speed matters; why a still magnet gives nothing; what changes with more turns; how a bicycle dynamo or generator uses this; one question per mistake rule.

RECORD
Aim, apparatus, a simple circuit drawing, the trial table (trial, what was done, deflection, direction), observations, conclusion (the two laws), precautions, sources of error.

DEMO MODE
A drawn coil, magnet and centre-zero galvanometer. The student drags the magnet with a finger (or taps a trial to play it); the needle responds to the rate of change of flux (a simple dipole-through-a-loop model) with damping, rendered as frames through the real needle reader. Arrows show the induced current's direction. Toggles: loose wire (no deflection), shaky hand (still_moved), trial done the wrong way (pattern_mixed).

SPIKE (Phase 4)
The needle reader is proven in R-2. Spike the speed: on the OPPO, a real galvanometer swing lasting about 0.3 s must be caught with its peak within 2° (30 fps gives about 9 frames; check that is enough). Report numbers.
```
