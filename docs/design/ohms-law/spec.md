# Ohm's law: design

Dec 19, 2026. Screens approved at Gate A. This design is approved together with the plan at Gate B.
Sources: `docs/prompts/santhosh-prompt.md` (Prompt S-2), `docs/prompts/experiment-standard.md`, `research.md`, the screen pictures in this folder.

## What it is for

A Class 12 student changes the current with a rheostat, types each voltmeter and ammeter reading, and sees the V–I graph draw itself. The app works out resistance from the slope and resistivity from the wire's size, and says which reading or habit spoiled the result.

**Goals:** the whole loop (Setup, Readings, Result, Reel, Viva, Record) with typed readings and with the demo; six readings typed one-handed in under 40 s; numbers a teacher accepts.
**Not goals:** reading the meters with the camera (one line in `docs/FINALE.md`), the metre bridge, more than one wire in one run.
**Would be a failure:** blaming the student for ordinary reading error; changing or dropping a reading without saying so; copy that suggests the phone watched the meters.

## Decided at Gate A

- Main number: resistivity. Beside it: R and resistance per metre (the NCERT kit manual's own result).
- V on the y-axis, I on the x-axis. The slope is R.
- One wire a run. Earlier wires are listed under "Your wires", because CBSE asks for two or three.
- A reading far off the line turns amber at once. It stays in the table, marked, and is left out of the line.
- Copper in short lengths gets a warning at Setup. ρ is never used to name the material.

## Changes from the approved screens

| Change | Why |
| --- | --- |
| Demo voltmeter error is 0.3 V, not 0.2 V | With a 0.1 V voltmeter, 0.2 V is the limit itself and was caught in only 45% of made-up runs. 0.3 V was caught every time |
| Demo heating uses 8 m of 0.20 mm copper wire | A short copper wire has too little resistance to read. Constantan and nichrome do not heat enough to show |
| "See the result" opens from 3 readings, not 5 | A student who stops early must be able to see the "too few" mistake |

## Approaches to the readings table

| Way | For | Against |
| --- | --- | --- |
| **A. A table in our folder, using the shared `parseReading` and `completeRows`** | No change to a shared block the day before the freeze; Next, remove, undo and amber rows built for this screen | Two readings tables in the app for now |
| B. Add these to the shared `ReadingsTable` | One table for all | Screw gauge and vernier use it; needs Sarvan's yes |
| C. Use the shared table as it is | Least code | No Next key, no undo, no amber row: misses the prompt |

**Chosen: A.** It can move into the shared block later.

## Typing readings

- Order: V, then I, then V of a new row. The keyboard's Next key does this. A cell that does not read keeps the focus and says why.
- The row being typed is scrolled clear of the keyboard.
- Remove one row with its ×. "Undo" brings it back in the same place until the next change.
- In A, a current over 10 asks "Is your ammeter in mA?". "Change to mA" keeps the typed readings, changes the unit, and converts the ammeter least count (0.02 A becomes 20 mA).
- Ranges: V 0 to 30, I 0 to 10 A, or 0 to 5000 mA.
- Readings survive going back to Setup and a page reload (session storage on the phone).

## Working out the result

SI units inside. `lv` and `li` are the least counts of the voltmeter and ammeter.

- Line: least squares V = R I + c on the readings not marked as odd. R is the slope. Its uncertainty comes from the scatter about the line.
- R per metre = R / l. ρ = R π d² / (4 l).
- Uncertainty in ρ: the fit's share, and 0.005 mm in d (half a screw gauge's least count), counted twice because d is squared.
- Compared with, at 20 °C: nichrome 100, constantan 49, manganin 48.2, copper 1.68 (10⁻⁸ Ω m, HyperPhysics). "Not sure" compares with nothing.

## Mistake rules, in this order

Every limit is a named constant marked `// tune`.

| Rule | Fires when | Figure | Severity |
| --- | --- | --- | --- |
| `too_few` | fewer than 5 readings | number of readings | strong |
| `narrow_range` | largest I is less than 2 times the smallest | the ratio | warn |
| `outlier` | a reading is off a median line by more than 3 times the middle distance, more than 5% of V, and more than `lv + R li` | volts off the line | strong |
| `not_through_origin` | c is more than 2 `lv`, more than 5% of the largest V, and more than 2 times its own uncertainty | c in volts | warn |
| `heating` | V ÷ I in the upper half is over 5% above the lower half, plus what the least counts could cause, and a bending line fits better than a shifted one | rise % | warn |
| `rho_suspect` | ρ differs from the chosen material by more than 25% | difference % | warn |

Outliers: at least 4 readings, at most a third of them marked, worst first. The same function marks the amber row live.

Two additions to S-2, both from 3000 made-up runs each:
1. **The least counts are part of the limits.** With fixed limits, good nichrome runs were blamed for heating 5% of the time. Now no clean run fired any rule, with three kinds of meter.
2. **Heating is told apart from a zero error.** A heating wire bends the line, so a straight fit misses zero and the app would blame the voltmeter. Asking which shape fits better names heating in 99% of runs with the demo's copper wire at 60 °C hotter.

**What it cannot see:** a wire only 30 °C hotter, or a zero error of less than 2 least counts. `heating` gives heat as the likely cause for copper or an unknown wire. For the alloys it says to check the connections first.

## Demo

- The drawn circuit from the screens: two needle meters, a rheostat slider (drag, or arrow keys), "Take reading", and "Fill in 6 readings" for the video.
- Meters: 0 to 0.6 A by 0.02, 0 to 3 V by 0.1, read to half a division with a little scatter. Wire: constantan, 80.0 cm, 0.40 mm.
- Readings go into the same table and the same analysis as typed ones.
- Switches, one rule each: voltmeter does not rest at zero, +0.3 V (`not_through_origin`); one reading misread by 0.5 V (`outlier`); diameter typed 0.50 (`rho_suspect`); thin copper wire, key left closed (`heating`); stop after 3 (`too_few`). Keeping the slider in a small range gives `narrow_range`.

## Words and languages

- Screens in English. Viva, spoken lines and the record in English, Hindi, Telugu, Tamil, Kannada, machine-written and marked `NEEDS NATIVE REVIEW`.
- Viva per language: 3 for a clean run and 2 for each of the 6 rules, 15 in all, covering every topic in S-2.
- Coach lines are spoken only when the existing coach voice setting is on.

## Shared blocks

No change. `RecordPage` has no place for a drawing, so the circuit diagram and graph follow it on the same sheet, as the sonometer does. `PlayWorking` shows text, so the slope scene writes the sum in words and numbers.

## Left to the builder

File-internal names, drawing details, and the exact wording where the screens show none.
