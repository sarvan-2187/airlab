# Pendulum and spring against the NCERT kit manual

Branch `align/manual`. Closes the gaps in `docs/research/ncert-kit-manual.md`, "What the built experiments still differ on". Reference: NCERT kit manual, E6 (pages 23 to 26) and E9 (pages 33 to 36). No formula or threshold changed; the pendulum and spring demos give the same numbers as on main.

## Done

1. **Pendulum record (E6).** The manual's aim (both graphs and the second's pendulum, g as the extra result), its apparatus, L = l + r + e, the five precautions, and a note that AirLab times 10 swings from the camera instead of 20 to 25 by stopwatch. The result lists the L–T curve, the L–T² line and the second's pendulum length once 3 or more lengths are in. The setup hint explains L = l + r + e. The 10° warning stays; the viva reason for `wide-best-angle` now says the manual allows 15° (g about 0.9% low) and AirLab asks for below 10° (about 0.4% low). Copy in `packages/content/src/experiments/pendulum/manual.ts`, so `packages/contracts` is untouched.
2. **L–T graph.** `apps/web/src/screens/GraphLT.tsx` draws L against T from the same points as the L–T² graph: the same fitted line plotted against T (a parabola), labelled as a curve, with a mark at T = 2 s. Shown on the record and on the Graph tab. Both pendulum graphs now put L across, as the manual does (Sarvan's call, Dec 19); `components/LtChart.tsx` changed for that, plotting only.
4. **Spring record (E9).** The manual's aim and apparatus, the columns of Table E 9.1 that AirLab measures (m, mₛ, n, t, T = t/n), the three precautions, and the camera-timing note. The pointer position x is left out: the camera does not read the scale.

## Not done, for the finale

3. **Spring, the manual's three-mass method.** With readings for three masses: K from each pair, K = 4π²(m₁ − m₂)/(T₁² − T₂²), their mean, and the T²–m line whose slope gives K and whose intercept gives the effective mass. Needs new pure functions in `packages/physics` with tests (a synthetic spring with known K and spring mass gives both back within 0.5%), then SpringResult and the record when three or more masses exist. Skipped for the Dec 20 code freeze.

## Checks

`npm run typecheck`, `npm run lint`, `npm test` (72, 472, 4, 135, 162 passing) and `npm run build -w apps/web` pass on each commit. Not checked in a browser: no browser in this session, so light and dark mode need a look on the phone.

## Requests for Sarvan

- `en.ts`, `SpringResult.tsx` and `experiments/pendulum/index.ts` changed on main today. The edits here are small and additive (one hint string, one viva reason, two export lines, the spring table and two sections). Review for conflicts with your other session.
- All hi, te, ta and kn copy is marked NEEDS NATIVE REVIEW.
- `record.aimText` and `record.apparatusText` in contracts are no longer shown on the record; they can go when contracts next change.
