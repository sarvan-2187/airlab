# Screw gauge (Class XI E2)

Branch `exp/screw-gauge`. Reference: NCERT kit manual, E2, pages 7 to 11. `def.ts` stays `ready: false`; the human decides when it ships.

## Done

1. **Physics** (`packages/physics/src/experiments/screw-gauge/`): `pitchMm`, `leastCountMm`, `zeroErrorFromCircularMm`, `readingMm`, `correctedMm`, `lcDecimals`, `checkTrial` and `analyseScrewGauge`. Zero error sign as the manual words it on page 7: a circular reading more than zero with the screw closed is positive, less than zero is negative (so division 46 of 50 is −4 × LC). The prompt's "positive when the zero of the circular scale is below the reference line" is the same case drawn on a gauge whose numbers rise upward. Rules in order: `zero_error_sign`, `lc_wrong`, `psr_misread`, `csr_misread`, `no_zero_correction`, `too_few_trials`; thresholds marked `// tune`. Uncertainty is the standard error, never below the least count. Backlash is in the viva, not a rule.
2. **Content** (`packages/content/src/experiments/screw-gauge/`): the manual's aim, apparatus with home alternatives, formula, table headers, result sentences, five precautions, three sources of error. Mistake titles and advice for every rule. Viva: 4 for `none` and 2 per rule (16), in en, hi, te, ta and kn. Agent hooks: facts, nextSteps, theory, apparatus.
3. **Mode 2, Check my readings**: the gauge row (pitch, divisions, closed reading, LC, zero error) and the table (M, n, and the student's own reading and corrected value if written). AirLab redoes each row and marks it, then shows the mean with the decimals of the least count, the main mistake, the working, the viva and the record. Two demos, clean and with a mistake.
4. **Mode 1, Practise on a drawn screw gauge**: SVG sleeve and thimble, pitch 0.5 mm, 50 divisions, random wire and zero error each round, a close-up of the closed gauge and of the reference line. Drag, arrow keys or the 48 px buttons; the ratchet stops at the wire. `checkTrial` marks zero error, PSR, CSR and the corrected reading.
5. **Professor reel**: `PlayWorking` without samples and pivot, seven steps: pitch, least count, zero error and its sign, PSR, CSR, correction, result, narrated in five languages.

## Not done

- Part (iii), the volume of an irregular lamina. The record says so in the aim.
- The manual's two readings at right angles per place are typed as separate rows, not as d₁ and d₂ columns with their mean.
- No browser in the session that built this, so Mode 1 and the screens were not seen in light or dark mode. Please look at the drawing on the phone: tick spacing, numbers on the thimble, and the close-ups.

## Tests

26 physics tests, 7 content tests (copy, viva coverage and answer key, agent hooks, reel), 7 web tests (both demos end to end, table parsing, the drawn gauge's readings). All workspaces pass `npm run typecheck`, `npm run lint`, `npm test` and `npm run build -w apps/web`.

## Requests for Sarvan

- Native speakers for hi, te, ta and kn (all marked NEEDS NATIVE REVIEW).
- The Lab home already lists the screw gauge from `manual.ts`; nothing to change outside these folders.
- Mode 1 is not saved as a run and has no viva of its own; say if you want its first mistake to open the viva.
