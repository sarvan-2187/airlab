# NCERT kit manual: what AirLab follows

Source: NCERT, *Manual of Higher Secondary Physics Laboratory Kit, Classes XI and XII* (first edition October 2018, reprinted March 2020). Get it from [ncert.nic.in](https://ncert.nic.in) or the team Drive. The PDF is not committed: NCERT reserves all rights, and it is 17 MB.

From Dec 19 this is the reference every experiment follows: the aim in the manual's words, its apparatus, formula, observation table, result sentence, precautions and sources of error. Where an experiment's research (Phase 1 in `docs/prompts/experiment-standard.md`) finds the CBSE syllabus or a state board saying something different, note it in `docs/design/<id>/research.md` and follow the manual unless the human says otherwise.

The Lab home lists every experiment below in this order. Anything not built shows **Coming soon**.

## Class XI

| Code | Page | Experiment (manual's aim, shortened) | AirLab |
| --- | --- | --- | --- |
| E1 | 1 | Vernier callipers: diameter of a sphere or cylinder; volume and density of a block; internal diameter, depth and volume of a beaker | `vernier` (Codex, branch exp/vernier) |
| E2 | 7 | Screw gauge: diameter of a wire, thickness of a sheet, volume of an irregular lamina | `screw-gauge` (second Claude, see `docs/prompts/claude-duet-prompt.md`) |
| E3 | 12 | Radius of curvature of a spherical surface with a spherometer | Coming soon |
| E4 | 16 | Mass of two objects with a beam balance | Coming soon |
| E5 | 19 | Weight of a wooden block by the parallelogram law of vectors | Coming soon |
| E6 | 23 | L–T and L–T² graphs for a simple pendulum; effective length of the second's pendulum | `pendulum` (built) |
| E7 | 27 | Limiting friction and normal reaction; coefficient of friction | Coming soon |
| E8 | 31 | Force on a roller down an inclined plane against sin θ | Coming soon |
| E9 | 33 | Force constant and effective mass of a helical spring from the T²–m graph | `spring` (built) |
| E10 | 37 | Boyle's law: P–V and P–1/V for air | Coming soon |
| E11 | 41 | Viscosity of a liquid from the terminal velocity of a sphere | `viscosity` (Rohith) |
| E12 | 45 | Cooling curve of a hot body | Coming soon |
| E13 | 48 | Sonometer: frequency and length at constant tension; length and tension at constant frequency | `sonometer` (Santhosh) |
| E14 | 52 | Speed of sound in air with a resonance tube | `resonance-tube` (Santhosh) |
| E15 | 56 | Specific heat capacity of a solid and a liquid by the method of mixtures | Coming soon |

## Class XII

| Code | Page | Experiment (manual's aim, shortened) | AirLab |
| --- | --- | --- | --- |
| E1 | 94 | Resistance per unit length of a wire from the V–I graph | `ohms-law` (Santhosh) |
| E2 | 97 | Resistance and resistivity of a wire with a metre bridge | Coming soon |
| E3 | 103 | Series and parallel resistances with a metre bridge | Coming soon |
| E4 | 107 | Compare the emf of two cells with a potentiometer | Coming soon |
| E5 | 111 | Internal resistance of a cell with a potentiometer | Coming soon |
| E6 | 114 | Galvanometer resistance by half deflection; figure of merit | Coming soon |
| E7 | 119 | Convert a galvanometer into an ammeter and a voltmeter | Coming soon |
| E8 | 125 | Frequency of AC mains with a sonometer | Coming soon |
| E9 | 129 | Focal length of a concave mirror from u and v | Coming soon |
| E10 | 133 | Focal length of a convex lens from u–v or 1/u–1/v graphs | Coming soon |
| E11 | 138 | Focal length of a convex mirror using a convex lens | Coming soon |
| E12 | 141 | Focal length of a concave lens using a convex lens | Coming soon |
| E13 | 145 | Angle of minimum deviation of a prism | Coming soon |
| E14 | 149 | Refractive index of water with a concave mirror, or a convex lens and plane mirror | Coming soon |
| E15 | 156 | I–V characteristics of a p-n junction diode | Coming soon |
| E16 | 159 | Zener diode characteristic and reverse breakdown voltage | Coming soon |
| E17 | 161 | Common emitter transistor characteristics and gains | Coming soon |

Not in this manual but on our Dec 19 list, kept at the end of Class 12: `tangent-galvanometer` (AP and Telangana Intermediate) and `emi` (NCERT XII chapter 6 activity). The manual's activities (A1 to A12 in XI, A1 to A14 in XII) are not on the Lab home.

## What the built experiments still differ on

Checked against the manual on Dec 19. These are gaps to close, not bugs.

**Pendulum (E6, pages 23 to 26)**
- Aim. The manual's aim is the two graphs and the second's pendulum; ours is "find g". The record should carry the manual's aim, with g as the extra result.
- Effective length. The manual uses L = l + r + e (string, bob radius, hook). Setup asks for the length to the centre of the bob, which is the same L; say so in the setup hint.
- L–T graph. The manual plots both L–T (a curve) and L–T² (a straight line). AirLab draws L–T² only.
- Second's pendulum. The manual reads it from the L–T² graph at T² = 4 s²; AirLab does this already.
- Release angle. The manual says no more than 15°. AirLab warns above 10° (CONTEXT.md section 8, tuned on clips). Keep 10°, and say in the viva reason that the manual's limit is 15° and why a smaller angle is better.
- Timing. The manual times 20 to 25 oscillations by stopwatch, over 50 s or more. AirLab times 10 swings from the camera, frame by frame; the record should say so.
- Precautions to show in the record: heavy stand base; no spinning or up-and-down motion; small angle (sin θ ≈ θ); small, heavy bob to cut air drag.

**Spring (E9, pages 33 to 36)**
- Aim. The manual's aim is the force constant and the effective mass from the T²–m graph; ours is the spring constant from one mass.
- Method. The manual uses three slotted masses (10 g or 20 g each), K = 4π²(m₁ − m₂)/(T₁² − T₂²) for each pair, and the T²–m line, whose slope gives K and whose intercept gives the effective mass. AirLab counts the spring's own mass but does not yet take three masses or draw T²–m.
- Timing. The manual chooses n so that n swings take more than 10 s with a 0.1 s stopwatch. AirLab times from the camera.

**Vernier (E1, pages 1 to 6)** for Codex
- The manual's zero error sign: zero of the vernier to the right of the main scale zero is positive, to the left is negative. Corrected reading = observed reading − zero error, with its sign.
- Three readings at different positions; the mean of corrected readings.
