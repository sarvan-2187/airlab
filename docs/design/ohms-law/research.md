# Ohm's law: what the board wants

Phase 1, Dec 19 2026. Id `ohms-law`, Class 12.

## Sources

| Source | Kind | Read |
| --- | --- | --- |
| CBSE Physics (042) syllabus, Class XI-XII, 2025-26, Section A | Official | Yes |
| [Careers360, 2026-27 practical list](https://school.careers360.com/boards/cbse/cbse-class-12-physics-practical-experiments-2027) | Third party | Yes, same wording as 2025-26 |
| [Vedantu, resistance per cm of a wire](https://www.vedantu.com/cbse/class-12-physics-to-determine-resistance-per-cm-of-a-given-wire-by-plotting-a-graph-of-potential-difference-versus-current-experiment) | Third party | Yes |
| [BYJU'S viva questions](https://byjus.com/physics/class-12-to-determine-resistance-per-cm-of-a-given-wire-by-plotting-a-graph-of-potential-difference-versus-current-viva-questions) | Third party | Yes |
| [HyperPhysics resistivity table](https://hyperphysics.gsu.edu/hbase/Tables/rstiv.html) | University | Yes |
| `docs/research/ncert-kit-manual.md`, Class XII E1, page 94 | Our index of the NCERT kit manual | Index only |
| NCERT Laboratory Manual and Class 12 textbook PDFs | Official | **No**, the site could not be opened |

**Not confirmed:** the manual's own page 94, any state board's official list, and the NCERT textbook's resistivity values. Someone with the team's PDF should check page 94 against this file. [BYJU'S](https://byjus.com/tn-board/tamil-nadu-board-class-12-physics-practical) lists the Tamil Nadu Class 12 version with a metre bridge, not with two meters.

## The board version

**Aim, CBSE:** "To determine resistivity of two / three wires by plotting a graph for potential difference versus current."

**Aim, NCERT kit manual (shortened in our index):** resistance per unit length of a wire from the V–I graph.

**Apparatus:** wire of about 10 Ω, battery eliminator or two dry cells, voltmeter (0 to 5 V), milliammeter (0 to 500 mA) or ammeter, rheostat, plug key, connecting wires, sandpaper. Screw gauge and metre scale for the resistivity.

**Formula:** V = I R. R = ρ l / A. So ρ = R A / l, with A = π d² / 4.

**Before the table:** range and least count of each meter, length of the wire, its diameter.

**Observation table:** S.No, V (V), I (A or mA), V / I (Ω).

**Graph:** V on the y-axis, I on the x-axis. A straight line through the origin. The slope is R. Some copies plot I against V, where R is 1 / slope, so the screen must name the axes.

**Result:** the V–I graph is a straight line. Resistance per unit length is ___ Ω/m. The resistivity of the wire's material is ___ Ω m.

**Precautions:** voltmeter in parallel, ammeter in series. Current enters each meter at its + terminal. Clean the wire ends. Both needles read zero before starting. Close the key only while reading.

**Sources of error:** heating of the wire, loose contacts, uneven thickness, counting the looped ends in the length, zero error in a meter.

## Where the sources differ

| Point | What we found | Suggested |
| --- | --- | --- |
| Main result | CBSE asks for resistivity, the manual for resistance per unit length | ρ as the main number, with R and R per metre beside it |
| Number of wires | CBSE says two or three | One wire a run, and saved runs listed side by side by ρ. Ask at Gate A |
| Table | The prompt has V, I and V / I | Same as the board |

## Values to compare with, at 20 °C

| Material | ρ (10⁻⁸ Ω m) | Change with heat (per °C) |
| --- | --- | --- |
| Nichrome | 100 (other tables say 110 to 112) | 0.0004 |
| Constantan | 49 | Nearly 0 |
| Manganin | 48.2 | 0.000002 |
| Copper | 1.68 | 0.0039 |

Constantan and manganin are too close to tell apart from ρ. The result must never name the material from the number.

## What the numbers say about the mistake rules

2000 made-up runs each: 1 m of 0.40 mm wire, 6 readings, meters with least counts 0.05 V and 0.02 A read to half a division.

| Test | Result | So |
| --- | --- | --- |
| Clean readings, constantan | R within 0.5% on average, no rule fires | The limits are safe for a 4 Ω wire |
| Clean readings, nichrome | Heating rule fires wrongly in 5% of runs, outlier rule in 4% | Both limits need the least count in them |
| Voltmeter reads 0.1 V high | R is 7% out, but the origin rule fires in only about half the runs | Demo uses 0.2 V, where it fires in 99 to 100%. Fit the line with an intercept, so the zero error does not change R |
| Wire 40 °C hotter at the top | Constantan and manganin: never seen. Nichrome: 10% of runs | Heating hardly shows in these wires |
| Copper | 1 m is only 0.14 Ω. Heating rule fires in 45% of clean runs | Too small for these meters. Warn at setup |
| Diameter typed 0.5 mm for 0.4 mm | ρ 56% too high | The 25% limit catches it |
| Diameter 0.01 mm out | ρ 5% out | Say that d matters most |

**The heating rule** as written (upper half R more than 5% above the lower half) would mostly blame heat for reading errors. `spec.md` has the limits we settled on after 3000 made-up runs each: the least counts are part of every limit, and a bending line is told apart from a shifted one.

## Ten common viva questions

1. State Ohm's law. What must stay constant?
2. What does the slope of the V–I graph give?
3. Why is the ammeter in series and the voltmeter in parallel?
4. What does a rheostat do, and how is it connected here?
5. Why is the key opened between readings?
6. What is resistivity? Its SI unit?
7. How does R change if the wire is twice as long, or twice as thick?
8. Does resistivity depend on length or thickness?
9. How does the resistance of a metal change with temperature?
10. Name a device that does not obey Ohm's law.

## What students find hard

- Resistance and resistivity sound alike. R belongs to this wire, ρ to the metal.
- mA and A. A milliampere value used as amperes makes R 1000 times too small.
- Area from diameter: d is squared and halved, and it is in mm.
- Powers of ten in ρ.
- Reading which division the needle is on.

**Words to explain the first time:** rheostat, resistivity, least count, slope.

## The readings table

Sarvan's `components/exp/ReadingsTable.tsx` has units, ranges and an add button, but no "Next" key between cells, no removal of a chosen row and no undo. Those would be changes to a shared block, so S-2 builds its own table on the same `parseReading` and `completeRows`.

**Typing on a phone, Dec 19:** six pairs typed one-handed on the vivo V29e, on the live site with `?dev=1`. Santhosh reports it passed (limit: 40 s). The exact time was not noted.
