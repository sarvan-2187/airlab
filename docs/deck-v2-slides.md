# Pitch deck v2: the approved slide text (Dec 20)

This is the text for the Round 2 deck. It replaces `docs/deck.md` wherever the two differ. 13 slides, same order as the Round 1 deck. Plain words, no em dashes. Every number comes from the README. Speaker notes: one or two short sentences per slide, written by the person making the deck from this text.

## 1. Title
- **AirLab**
- Your phone watches, measures and teaches.
- iQOO Builders Cup 2026 · Smart Education · Team WeLoveIQOO
- Picture: the logo and the Lab home screenshot (`docs/media/screens-light.png`)

## 2. Agenda
1. The problem
2. How AirLab works
3. What it looks like
4. Can it run, and does it work
5. What changes

## 3. Practicals give marks, not feedback
- One teacher watches a full lab. Nobody sees each group's technique.
- A wrong result comes with no reason. Was it technique, measurement or theory?
- CBSE Class 11 physics practicals carry 30 marks, including the record and viva.
- Help is usually in English only.
- Picture: a student writing "g = 9.1" and frowning

## 4. The phone becomes the lab instructor
- She sets up a real experiment. The phone watches through the camera or listens with the mic.
- If the result is off, it says why and shows the corrected value.
- She tries again, then answers a viva on the mistake she made.
- Everything runs on the phone, offline.
- Line under the title: **AI sees. Physics judges. AI teaches.**

## 5. How it works: three layers, all on the phone
- **Sees:** the camera and mic find the bob, the needle or the tone.
- **Judges:** tested TypeScript code works out the number and the mistake. No AI model is involved.
- **Teaches:** a plain explanation with her numbers, then a viva in five languages. A small on-device model can reword it, and a check rejects any number it adds.
- No server, no account, no analytics. Camera frames and voice never leave the phone.
- Picture: the "How it works" diagram from the README

## 6. Six experiments are ready, and the rest follow the NCERT manual
- Ready: pendulum, spring, vernier calipers, screw gauge, Ohm's law, sonometer.
- The Lab home lists the whole NCERT kit manual. What is not built says **Coming soon**.
- Every ready experiment has a 2D and a 3D view, a professor lesson, step-by-step working and a viva.
- Pictures: the Lab home screenshot, and the sonometer in 2D and 3D side by side (`docs/media/sonometer-light.png`)

## 7. Others measure. AirLab examines.

| | phyphox | AirLab |
| --- | --- | --- |
| Watches | The phone's own sensors | The student's real apparatus |
| Mistakes | None | Named, with the figure behind each |
| A wrong result | Shown as measured | Cause found, corrected value shown |
| Viva and record | None | From her own run, in five languages |

## 8. One run, start to finish
- Real lab footage: a pendulum released at about 49°.
- Measured g is 8.88 m/s², too low. AirLab names the mistake: **wide release**.
- It corrects g to 9.34 m/s².
- She swings again below 10°, then answers a viva on that exact mistake, spoken in her language.
- Picture: `docs/media/airlab-iris-45.gif` as a still, or the result screen

## 9. Ask AirLab: a chat that cannot invent a number
- She asks "Why is my g low?" in English, Hindi, Telugu, Tamil or Kannada.
- The answer is built from the lab rules and her own run.
- She can speak the question. Her voice becomes text on the phone.
- Picture: `docs/media/ask-light.png`

## 10. It works on real footage, and we say what is not tested
- 80 runs of real lab footage we did not film: the bob was lost in under 0.1% of frames.
- The angle correction cut the drift in g from 4.4% to 1.1%.
- Synthetic clips with known answers: the right main mistake on 17 of 20.
- Over [TESTS] automated tests check the physics, the rules and all five languages. (Run `npm test` at the repo root and use the total it prints, rounded down to the nearest 50.)
- **Honest limits:** the new experiments are demo-tested. Tests with real apparatus on a phone are still to do. Hindi, Telugu, Tamil and Kannada text awaits native review.

## 11. Free to run, nothing to set up
- Any Android phone with a camera. Open the link or install the APK.
- Works offline after the first visit. No server bill, no internet needed in class.
- Three AI sizes, picked by the phone. With none, everything still works on templates.
- A new experiment is a new physics module, not new hardware.

## 12. Who it helps
- A student in a crowded lab who never learned why g came out wrong.
- A teacher with a full class and one period. One phone on a projector runs a demo.
- A learner who thinks in Telugu, Tamil, Hindi or Kannada.
- A school with weak internet.

## 13. What is next, and thank you
- Now: six experiments ready.
- Next: the resonance tube, viscosity, tangent galvanometer and induction (in progress).
- Then: the rest of the NCERT manual, one module at a time.
- **Thank you.** Team WeLoveIQOO · https://airlab-iqoo-nine.vercel.app · https://github.com/sarvan-2187/airlab/releases/latest
