# L–T² graph precision (simulated)

Simulated, not measured. 20,000 random graphs per row, true g = 9.78 m/s², small swings, one reading per length. Made by `analysis/lt2.py` with the rules of `fitLengthGraph` (`packages/physics/src/lengthGraph.ts`).

Correct lengths go in first: the **false call** column is how often a right set of lengths is called too short or too long. Then every typed length is made 1.5, 2.5 or 4 cm too short, and the last columns show how often the graph says so.

| Lengths (m) | Error per reading | False call | Cannot tell (right lengths) | Spread in g (m/s²) | Median ± shown (m/s²) | Caught 1.5 cm short | Caught 2.5 cm short | Caught 4.0 cm short |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.40, 0.60, 0.80, 1.00 | 2 mm, 2 ms | 1.3% | 25% | ± 0.06 | ± 0.06 | 66% | 74% | 74% |
| 0.50, 0.75, 1.00 | 2 mm, 2 ms | 0.0% | 100% | ± 0.07 | ± 0.07 | 0% | 0% | 0% |
| 0.40, 0.60, 0.80, 1.00 | 5 mm, 2 ms | 6.8% | 71% | ± 0.11 | ± 0.10 | 20% | 27% | 28% |
| 0.80, 0.90, 1.00 | 2 mm, 2 ms | 0.0% | 100% | ± 0.19 | ± 0.19 | 0% | 0% | 0% |
| 0.40, 0.70, 1.00 | 2 mm, 2 ms | 1.5% | 28% | ± 0.06 | ± 0.06 | 63% | 73% | 73% |

Worst false call: 6.8% (limit 5%).

Reading the table: with three lengths from 0.50 to 1.00 m, or lengths bunched near 1 m, the graph always says "cannot tell": it cannot see 1 cm there. Lengths from 0.40 to 1.00 m are what the app should suggest. Even then it says "cannot tell" in about a quarter of graphs, because with 3 or 4 points the scatter often comes out above the known errors and pushes twice the intercept error past 1 cm. With 5 mm length errors it calls right lengths wrong more often than the 5% limit, because the known-error floor assumes 2 mm.
