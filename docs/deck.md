# Pitch deck outline

Draft, Dec 19. Twelve slides. Each has a headline (what the slide says), what goes on it, and the speaker's line. Numbers in [brackets] come from the homemade runs; every other number is already measured and its source is named.

Screens to use: `docs/media/screens-light.png`, `docs/media/live-assist-light.png`, `docs/media/play-working.gif` (first frame), `docs/media/airlab-iris-45.gif` (one frame). Retake any screen that shows old copy.

---

### 1. AirLab: your phone watches, measures and teaches

- Logo, tagline, team WeLoveIQOO, Smart Education track.
- One photo: a phone propped in front of a homemade pendulum.
- **Say:** "AirLab turns a phone into a physics practical instructor that runs fully on the phone."

### 2. One teacher, a whole lab, and nobody watching your swing

- Three facts: one teacher per lab; the CBSE Class 11 practical is worth 30 marks, viva included; help is mostly in English.
- The student's real problem: g comes out 9.1, she doesn't know if it was her technique, her measurement or the theory, so she copies a friend's value.
- **Say:** "The result is wrong, and nobody can tell her why."

### 3. phyphox turns the phone into the instrument. AirLab turns it into the examiner.

- Two columns. Sensor apps: measure with the phone's own sensors. AirLab: watches the student's own apparatus, finds the mistake, corrects the result, tests understanding.
- **Say:** "No app today watches the student's real experiment and tells them what they did wrong."

### 4. One loop: observe, detect, explain, correct, reattempt, assess

- The six-step loop from `CONTEXT.md` section 4, with the pendulum example under each step.
- **Say:** "AI sees, physics judges, AI teaches."

### 5. The app

- `screens-light.png` across the slide: Lab, Live, Result, Play the working, Viva, Record.
- **Say:** walk the strip left to right in one sentence each.

### 6. The language model never decides what went wrong

- Diagram: camera → tracker → physics (period, g, correction, five rules) → template → on-device model rewrites only.
- Callout: every AI feature has a written fallback; the app is complete with no model at all.
- **Say:** "The numbers and the mistake come from physics, so the AI cannot invent a cause."

### 7. A wide swing makes g low. AirLab corrects it exactly.

- The two formulas: g = 4π²L/T², corrected with AGM(1, cos(θ₀/2))².
- The table: 5° → 9.80, 10° → 9.77, 30° → 9.48, 45° → 9.07, 60° → 8.52 m/s², for a true g of 9.81 m/s².
- **Say:** "At 45 degrees the textbook formula gives 9.07. AirLab names the cause and puts it back to about 9.8."

### 8. Five mistakes, named with their own number

- The rule chain: bob lost → too few swings → out of plane → wide release → length suspect. First one that fires is the main mistake.
- Example card: "Wide release · 45°. Your release explains a 7.0% low g."
- **Say:** "Every mistake comes with the figure behind it."

### 9. Help before and during the swing, and a twin after it

- `live-assist-light.png`: setup checks, live curve, ideal-pendulum chart, replay, what-if.
- **Say:** "It warns before she lets go, shows the swing as it happens, and afterwards lets her race her own bob against an ideal one."

### 10. Five languages, offline, on any Android phone

- Viva and voice in English, Hindi, Telugu, Tamil, Kannada.
- AI tiers: Full (Gemma 4 E2B, 2 GB), Lite (Gemma 3 1B, 700 MB), Basic (no model). Both models about 20 tokens a second on the OPPO K13 Turbo Pro.
- No server, no login, no analytics; camera frames never leave the phone. Works in airplane mode after the first visit.
- **Say:** "One more school costs us nothing to serve."

### 11. Does it work? Three sources, each reported on its own

| Source | Result |
| --- | --- |
| Our own runs, homemade pendulum, OPPO | Corrected g within [X]% of 9.78 m/s² on [N] runs; right mistake on [A] of [B] |
| IRIS real lab footage, 80 runs we did not film | Correction cuts g's drift from 4.4% to 1.1% as the swing dies down; ≤ 0.1% frames lost; wide release called on all 20 first runs |
| Synthetic clips with known answers | Right main mistake on 17 of 20 |
| Code | 700+ automated tests |

- **Say:** the line from our own runs if we have it. If not, the IRIS line, and say plainly that the homemade runs are next.
- Do not merge the three sources into one number.

### 12. Next, and the ask

- Finale list, in order: pushed release, period against release angle, mass test, damping, printed marker for automatic length (`docs/FINALE.md`). Spring is already built.
- The Full tier on the iQOO 16.
- **Ask:** a slot in the top 15 to take AirLab into real school labs.
- Links: web app, APK, repo.

---

## Rules for the deck

- Plain words a Class 11 student understands. No em dashes, no hype words, numbers with units.
- Every number either from the run we filmed or from `analysis/metrics.md`, with its source on the slide.
- If the homemade runs are not done, slide 11's first row says "next", not a made-up figure.
