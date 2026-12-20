# Viscosity by terminal velocity: Phase 1 research

Experiment id `viscosity`, Class 11. Owner: Rohith. Written Dec 19 for Phase 1 of `docs/prompts/experiment-standard.md`.

## Sources and what each was used for

| # | Source | Read? | Used for |
| --- | --- | --- | --- |
| S1 | NCERT, *Manual of Higher Secondary Physics Laboratory Kit, XI and XII* (2018), E11, page 41 | **No.** The PDF is not in the repo (`docs/research/ncert-kit-manual.md` says it is on the team Drive) | Only its title line, from `ncert-kit-manual.md`. **Open item:** ask Sarvan for pages 41 to 44 |
| S2 | Tamil Nadu State Board, *Higher Secondary First Year Physics Practical* (Vol 2, 2018), practical 6, pages 295 and 296. [Byju's copy](https://cdn1.byjus.com/wp-content/uploads/2019/08/Tamil-Nadu-Board-Class-11_Physics-Practical-Book.pdf) | Yes, text extracted from the PDF | Aim, apparatus, SI formula, table, calculation, result line |
| S3 | NCERT-style write-up on the [LearnCBSE mirror](https://chaitan3010k.github.io/chaitanyalearningcbse/www.learncbse.in/to-determine-the-coefficient-of-viscosity-of-a-given-viscous-liquid-by-measuring-terminal-velocity-of-a-given-spherical-body/index.html) | Yes; its formula, table and calculation are images and were not readable | Aim, apparatus, procedure, precautions, errors, CGS result line |
| S4 | CBSE Class 11 practical list 2023-24 ([Byju's copy](https://cdn1.byjus.com/wp-content/uploads/2023/05/CBSE-Class-11-Physics-Practicals-2023-24.pdf)); CBSE [2025-26 curriculum](https://www.cbseacademic.nic.in/web_material/CurriculumMain26/SrSec/Physics_SrSec_2025-26.pdf) | Search snippets only | 2023-24 lists the experiment. The 2025-26 theory lists Stokes' law and terminal velocity. **The 2025-26 practical list is not confirmed** |
| S5 | Haryana BSEH Class 11 practical list ([bseh.org.in](https://bseh.org.in/uploads/files/870f6254c11d9943980c0359b3856d81.pdf)) | Search snippet only | A second state board with the same experiment |
| S6 | Segur and Oberstar, "Viscosity of Glycerol and Its Aqueous Solutions", *Ind. Eng. Chem.* 43 (9), 2117 to 2120 (1951), Table V. [KSU scan](https://faculty.ksu.edu.sa/sites/default/files/viscocity_of_glycerol.pdf) | Yes, read from the scanned page | Glycerol viscosity against temperature and water content |
| S7 | Glycerol density 1.2611 g/cm³ at 20 °C (Bosart and Snoddy 1928, via a [Springer data table](https://media.springernature.com/original/springer-static/esm/art%3A10.1007%2Fs00348-018-2527-y/MediaObjects/348_2018_2527_MOESM2_ESM.pdf)) | Search snippet only | Liquid density default |
| S8 | Castor oil: [Sigma-Aldrich 18722](https://sigmaaldrich.com/PR/en/product/aldrich/18722) (0.952 to 0.965 g/mL at 20 °C, 950 to 1100 mPa s); [Engineering Toolbox](https://www.engineeringtoolbox.com/absolute-viscosity-liquids-d_1259.html) (0.650 Pa s at 300 K) | Search snippets only | Rough castor oil values; **no clean temperature table found** |
| S9 | NISER and IIT first-year falling-ball sheets ([NISER](https://niser.ac.in/sps/assets/files/msc/Coefficient%20of%20Viscosity%20by%20dropping%20ball%20method_2025.pdf)) | Search snippets only | That college manuals add a wall correction and a Reynolds number check |

Not found: a Karnataka PUC or AP/Telangana Intermediate version. The Karnataka manual that turned up has no viscosity practical. The Tamil Nadu book (S2) is the state-board version used below.

## Where it is taught

- **NCERT kit manual:** E11, page 41, "Viscosity of a liquid from the terminal velocity of a sphere" (S1, title only).
- **CBSE Class 11:** on the 2023-24 practical list (S4). The 2025-26 theory syllabus covers viscosity, Stokes' law and terminal velocity. The 2025-26 practical list is not confirmed yet.
- **Tamil Nadu HSC first year:** practical 6 of 10 examined practicals (S2).
- **Haryana BSEH Class 11:** listed (S5).

## Aim

- **NCERT and CBSE wording** (S3, S4): to determine the coefficient of viscosity of a given viscous liquid by measuring the terminal velocity of a given spherical body.
- **Tamil Nadu wording** (S2): to determine the coefficient of viscosity of the given liquid by Stokes' method.

AirLab uses the NCERT and CBSE wording, until the kit manual's page 41 says otherwise.

## Apparatus

| Lab (S2, S3) | Home alternative | Notes |
| --- | --- | --- |
| Tall glass jar, about 50 cm high and 5 cm wide, with mm marks (S3) | Tall clear bottle or a 250 to 500 mL measuring cylinder | Straight sides and clear glass. See the wall effect below for width |
| Transparent viscous liquid: glycerine or castor oil | Glycerine from a chemist (check the % on the label), castor oil, or honey | Honey has no table value (see below) |
| Steel balls (ball bearings) or lead shots | Small steel balls, or coloured glass beads | Coloured or painted, so the camera can find it |
| Screw gauge | Vernier, or a ruler across 10 balls in a row | Diameter in two directions at right angles |
| Metre scale | Ruler | For the calibration marks |
| Stop clock | Not needed: the camera times every frame | |
| Thermometer | Room temperature typed in | Viscosity changes by about 8% per °C (below) |
| Thread, clamp and stand (S2, S3) | Rubber bands as the two marks | |

## Formula, as the textbooks write it

**Tamil Nadu (S2), SI units:**

η = 2 r² (δ − σ) g / (9 V), in N s m⁻²

| Symbol | Meaning | Unit |
| --- | --- | --- |
| η | coefficient of viscosity of the liquid | N s m⁻² |
| r | radius of the ball | m |
| δ | density of the ball | kg m⁻³ |
| σ | density of the liquid | kg m⁻³ |
| g | acceleration due to gravity, 9.8 | m s⁻² |
| V | mean terminal velocity | m s⁻¹ |

**NCERT style (S3, S9):** the same formula with ρ for the ball's density, η = 2 r² (ρ − σ) g / 9v. The result is given in CGS units: poise, where 1 poise = 0.1 N s m⁻² = 0.1 Pa s.

**AirLab:** shows η in Pa s (the same unit as N s m⁻²), with poise in brackets. It uses ρ for the ball and σ for the liquid, as NCERT does. The record's symbol table says which letter is which, because Tamil Nadu uses δ for the ball. *Check against kit manual page 41.*

## How the measurement is done

The textbook method, from S2 and S3:
1. Mark two points A and B on the jar. A is well below the surface, so the ball is already at terminal velocity when it reaches A. S3 says the ball speeds up for about the first third of the liquid height.
2. Measure the ball's radius with the screw gauge. First find the gauge's least count and zero error.
3. Drop the ball gently, near the middle of the jar.
4. Start the clock as the ball passes A, and stop it at B.
5. V = distance AB / time.
6. Repeat, either with different distances AB (S2) or three times (S3). Write down the liquid's temperature.

AirLab replaces steps 4 and 5. The camera timestamps every frame, finds where the speed is steady, and fits the slope of position against time over that stretch.

## Observation table

Tamil Nadu (S2), finding the terminal velocity:

| S.No. | Distance covered by the ball, d (m) | Time taken, t (s) | Terminal velocity V = d / t (m s⁻¹) |
| --- | --- | --- | --- |
| … | | | |
| | | | **Mean** |

Below the table come ρ (ball), σ (liquid) and the calculation.

The NCERT-style write-up (S3) also has a screw gauge table for the ball's diameter (least count, zero error, two readings at right angles), but it is an image there and could not be read.

**AirLab record table (proposed):** S.No., ball diameter d (mm), distance fallen at steady speed (cm), time (s), V (cm s⁻¹), η (Pa s). Each drop is one row, then the mean. A row for the screw-gauge readings sits above it.

## Calculation layout (S2)

```
Density of the ball          ρ = ____ kg m⁻³
Density of the liquid        σ = ____ kg m⁻³
Radius of the ball           r = ____ m
Mean terminal velocity       V = ____ m s⁻¹
η = 2 r² (ρ − σ) g / (9 V) = ____ N s m⁻²
```

## Result sentence

- **Tamil Nadu (S2):** "The coefficient of viscosity of the given liquid by Stokes' method η = ____ N s m⁻²."
- **NCERT style (S3):** the coefficient of viscosity of the liquid at temperature θ °C = ____ CGS units.

**AirLab:** "The coefficient of viscosity of the given liquid at θ °C is η = ____ Pa s (____ poise)." The temperature has to be in the sentence: without it the number means little.

## Precautions (S3, S9, and the physics below)

1. The liquid must be clear, so the ball can be seen.
2. The ball must be a true sphere, clean and dry. Hold it with tweezers or tissue (S9).
3. Drop it gently, near the middle of the jar, with no push.
4. Time it only once the speed is steady.
5. Remove air bubbles stuck to the ball. A bubble makes it fall slower.
6. Use a jar much wider than the ball. See the wall effect below: 10 times wider still slows the ball by about 20%.
7. Note the temperature, and keep it steady. Don't hold the jar in your hands.
8. Measure the diameter in two directions at right angles, and take the mean.

## Sources of error (S3, plus what the numbers below show)

1. The liquid may not be the same density all through. Glycerine soaks up water from the air.
2. The ball may not be a perfect sphere.
3. The speed timed may not yet be steady.
4. The jar's walls slow the ball (wall effect).
5. Temperature: a 1 °C change moves glycerine's viscosity by about 8%.
6. Parallax when reading the marks. AirLab avoids this, but its scale can be off if the marks are on the outside of the jar (see calibration).

## Ten common viva questions

Answers are in our own words, at Class 11 level.

1. **What is viscosity?** The internal friction of a liquid: the layers resist sliding over each other.
2. **What is the SI unit of η, and what is a poise?** Pa s, the same as N s m⁻². 1 poise = 0.1 Pa s.
3. **What is terminal velocity?** The steady speed a falling body reaches when the forces on it balance.
4. **Which forces act on the falling ball?** Weight down; buoyancy (upthrust) and viscous drag up.
5. **What is Stokes' law?** Drag F = 6π η r v, for a small sphere moving slowly through a liquid.
6. **Why must the ball be small and slow?** Stokes' law holds only for smooth, slow flow (Reynolds number below about 1). A big or fast ball stirs the liquid.
7. **How does temperature change a liquid's viscosity?** It falls as the temperature rises. That's why hot oil flows easily.
8. **Why must the jar be wide?** The walls slow the ball, so v comes out low and η high.
9. **Why start timing well below the surface?** The ball first speeds up. Only the steady part gives the terminal velocity.
10. **Why does η depend on r²?** The weight minus the buoyancy grows as r³ and the drag grows as r × v, so v grows as r², and the formula carries r².

Extra questions from the brief: why a bubble on the ball spoils the run, and one per mistake rule. Phase 2 writes these.

## Words a Class 11 student may not know

| Word | Plain version for the app |
| --- | --- |
| coefficient of viscosity | how thick (sticky) the liquid is, as a number |
| terminal velocity | the steady speed it settles at |
| buoyancy, upthrust | the liquid pushing the ball up |
| viscous drag | the liquid holding the ball back |
| Reynolds number | a number that says whether the flow is smooth (small) or swirling (large) |
| laminar | smooth, in layers |
| poise | an older unit: 10 poise = 1 Pa s |
| meniscus, parallax | used only in precautions, each explained once |

Students also mix up ρ and σ, especially with Tamil Nadu's δ. They forget to use the radius rather than the diameter, and forget to convert mm to m. Both of those slips give a wrong η by a factor of 4 or 10⁶, so the Setup screen should show r next to d.

## Table values for comparison

### Glycerol: viscosity (S6, Table V), centipoise; 1 cP = 0.001 Pa s

| Glycerol, % by weight | 10 °C | 20 °C | 30 °C | 40 °C |
| --- | --- | --- | --- | --- |
| 100 | 3900 | 1412 | 612 | 284 |
| 99 | 3090 | 1150 | 500 | 235 |
| 98 | 2460 | 939 | 409 | 196 |
| 97 | 1950 | 765 | 340 | 166 |
| 95 | 1270 | 523 | 237 | 121 |

What this table shows:
- **Temperature:** between 20 and 30 °C, pure glycerol's viscosity falls by about 8% per °C. In a 30 °C Chennai room the table value is 0.61 Pa s; at 20 °C it is 1.41 Pa s.
- **Water:** 1% water lowers η by about 19%, and 5% water by about 63%, at 20 °C. Shop glycerine has absorbed water from the air. So AirLab should show the table value for the % on the label and the typed temperature, and say plainly that water in the glycerine is the most likely reason for a low η.
- **Interpolation:** temperatures between the columns: interpolate ln η linearly in temperature. This is the method the paper itself recommends.
- **Accuracy:** the paper gives ±1% below 60 °C.

### Glycerol density

1261 kg/m³ at 20 °C (S7). About 1258 at 25 °C and 1255 at 30 °C (same source; column alignment not checked). The default can be 1260 kg/m³.

### Castor oil (S8, rough)

- Density: 952 to 965 kg/m³ at 20 °C.
- Viscosity: about 0.95 to 1.1 Pa s at 20 °C, and about 0.65 Pa s at 27 °C.
- **Open item:** no proper temperature table found. Either find one in Phase 3, or show castor oil's table value as a range with "approximate".

### Honey

There is no table value: honey's viscosity varies widely with its water content and its type. The result shows η with no % difference and says why.

## What the numbers mean for AirLab

Worked out with the formula above: g = 9.8, glycerol σ = 1261 kg/m³, steel ρ = 7850, glass ρ = 2500.

| Ball | Temp | v (cm/s) | Re | Time to steady speed | 15 cm takes |
| --- | --- | --- | --- | --- | --- |
| 5 mm steel | 20 °C | 6.4 | 0.28 | under 0.1 s | 2.4 s |
| 5 mm steel | 30 °C | 14.6 | **1.5** | under 0.1 s | 1.0 s |
| 3 mm steel | 20 °C | 2.3 | 0.06 | under 0.1 s | 6.6 s |
| 3 mm steel | 30 °C | 5.3 | 0.33 | under 0.1 s | 2.8 s |
| 5 mm glass | 30 °C | 2.8 | 0.28 | under 0.1 s | 5.4 s |

"Time to steady speed" is about 5 × the Stokes time constant 2r²ρ/(9η). The constant is 1 to 18 ms here.

1. **A 5 mm steel ball in a warm Indian room breaks Stokes' law** (Re 1.5). The brief's "4 to 6 mm bead" works for glass beads. For steel at 30 °C it should say 3 mm. The `fast_fall` rule will fire on real home runs, so Setup should warn before the drop, from the typed size, liquid and temperature.
2. **In glycerine the ball reaches its steady speed almost at once.** It takes under 1 cm of fall. The textbook's "first third of the height" is a safe margin, not a need. `not_terminal` will rarely fire in glycerine; it matters in thinner liquids. Phase 3 should decide whether it stays a rule or becomes a check.
3. **The wall effect is large.** A ball 1/10 as wide as the jar falls about 20% slower than in open liquid, by the Ladenburg factor 1 + 2.4 r/R and by Faxén's (S9). At 1/16 it is about 13% slower; at 1/25, about 9%. So a 5 mm ball in the lab's 5 cm jar gives η about 25% too high. Phase 3 must decide between:
   - (a) showing the textbook η, with the wall-corrected η under "Going further", as the pendulum does with its large-angle correction; or
   - (b) correcting by default.

   The `wall_too_close` limit of 10× is not enough on its own to stop this error.
4. **Pixels.** At 320×240 with 25 cm of liquid filling the long side, one pixel is about 0.8 mm. A 5 mm bead is about 6 px, but a 3 mm bead is only about 4 px. Filming only 15 cm of liquid (about 0.5 mm per pixel) keeps a 3 mm bead at 6 px. At 2.3 cm/s that is still about 200 frames. The spike (Phase 4) must check this.
5. **Calibration.** Marks on the front of the jar are closer to the camera than the bead's path. At 30 cm from a 5 cm jar, that makes distances read about 8% short. The cylinder's curve bends sideways distances, not up-and-down ones, so the main error is this depth difference, not refraction. So the brief's ruler inside the liquid is the right default. If the outside marks are used, the phone should be farther back.
6. **Temperature has to be typed in.** It moves the table value more than any other input.

## Open items to settle before Phase 2 or 3

1. Kit manual E11, page 41: the aim wording, its table columns and its symbol for the ball's density. Ask Sarvan for the pages.
2. Whether the 2025-26 CBSE practical list still has this experiment.
3. Wall correction: show it, or correct by default (point 3 above).
4. Castor oil's temperature table, or show a range.
5. Whether `not_terminal` stays a mistake rule, given point 2 above.
