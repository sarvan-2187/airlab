# Rohith: pending work (handoff, Dec 19 evening)

Rohith's account is nearly out of usage. Anyone can pick these up. Branch: `exp/viscosity`.

## R-1 Viscosity

| Phase | State |
| --- | --- |
| 1 Research | Done: `docs/design/viscosity/research.md` |
| 2 Screens (Gate A) | Approved. Canvas: https://claude.ai/artifact/W87qcbTLqYF1WqaFkuVupz (ask Rohith to share it) |
| 3 Spec and plan (Gate B) | Spec `docs/design/viscosity/spec.md` and plan `docs/plans/viscosity.md` written. Approved by Sarvan on 19 December 2026. |
| 4 Spike | **Not run.** Needs a jar, thick liquid and coloured 4 to 5 mm beads, filmed on the OPPO. |
| 5 Build | Tasks 1 to 4 and 6 to 11 complete. Setup, camera, tracked demo, results, reel, viva, record and error states are in the branch. The four translations need native review. |
| 6 Ship gate | Open. `ready: false`. |

Main design change from the brief: default to coloured glass beads of 4 to 5 mm, not steel (reasons in spec.md).

Open questions from research.md: NCERT kit manual p.41 (Sarvan has the PDF), the 2025-26 CBSE list, a castor oil temperature table.

### Next checks, in order

1. Task 5 on the OPPO over HTTPS with `?dev=1`. Mount the phone level, show about 15 cm of liquid, excluding the top 5 cm. Tap two ruler marks, enter their separation and sample the colour of a 4 to 5 mm glass bead. Film three separate drops in glycerine, castor oil or honey. Log raw frame hits and time tracker.find per frame. Require at least 90% found, under 10 ms per frame and three steady speeds within 3%. Record raw counts, timings and speeds in spec.md. Revisit the untuned thresholds only with that evidence.
2. Task 12 after the spike. Run typecheck, lint, tests and web build. Repeat the demo end to end in both themes without console errors. Check the Android sensor flow, five languages, lazy chunk, under 30 KB gzipped main bundle growth and airplane mode after one visit. Have Sarvan update README, screenshots and docs/plan.md. Keep `ready: false` until the full gate passes.

Browser coverage uses synthetic pixels and a canvas MediaStream. Neither replaces the phone spike.

## R-2 Tangent galvanometer, R-3 EMI

Not started. Both are finale work (after Dec 20) per `docs/prompts/rohith-prompt.md`.

## Older Account A items

A-3 APK and offline, A-4 ten runs, A-5 and A-7 release: see `docs/plan.md`.
