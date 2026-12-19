# AirLab pitch deck: slide text and speaker notes

Round 2 deck, updated Dec 19 from the Round 1 deck. Same thirteen slides, rewritten to match what the prototype really does. Each slide has its title, its text and the speaker notes.

Numbers in [brackets] come from our own homemade runs. Fill them in after filming, or leave that line out. Every other number is measured, and its source is in `analysis/metrics.md` or `docs/ai-results.md`.

**What changed from Round 1, so nobody repeats the old claims on stage:**

| Round 1 said | The prototype does |
| --- | --- |
| A printed ArUco marker gives scale and the pivot | The student types the length. AirLab finds the pivot and bob, or the student taps them. The marker is a finale item |
| Hand tracking catches a pushed release | Not built. It is first on the finale list |
| Kotlin, CameraX, OpenCV, Room | A web app (React, TypeScript) that also installs as an Android APK. Our own colour tracker. IndexedDB on the phone |
| Gemma 2B | Gemma 3 1B (Lite) and Gemma 4 E2B (Full), or no model at all (Basic) |
| English, Hindi and Telugu | English, Hindi, Telugu, Tamil and Kannada |
| Mistakes: angle, push, conical swing, shaky camera | Bob lost, too few swings, out of plane, wide release, length suspect |
| Pendulum only | Pendulum and spring |

Screens to use: `docs/media/screens-light.png` (slide 4), `docs/media/live-assist-light.png` (slide 7), one frame of `docs/media/airlab-iris-45.gif` (slide 8).

---

## 1. Title

**AirLab**
Your phone watches, measures and teaches.

Set up a real experiment. AirLab watches it through the camera, tells you why your result is off, corrects it, and asks you about the mistake you made. All on the phone, offline.

iQOO Builders Cup 2026 · Smart Education · Team WeLoveIQOO

> **Notes:** AirLab turns a phone into a physics practical instructor. You set up a real pendulum, the phone watches it, and when your g comes out wrong it tells you why, fixes the number, and then quizzes you on that exact mistake. Nothing goes to a server. I'll go through the problem, how it works, what we built this week, whether it works, and what it costs to run.

## 2. Agenda

Five stops.

1. **The problem.** Who gets left behind in practicals, and why it's hard to fix.
2. **How AirLab works.** For the student, and under the hood.
3. **What's built.** Two example runs, and what's new.
4. **Does it work, and what does it cost.** Our test results and running costs.
5. **What changes.** For students and teachers, with a case study.

> **Notes:** The problem, how it works, what we built with two example runs, the test results and the costs, then what changes in a real lab.

## 3. The problem

**Practicals give marks, not feedback**
*In plain words: students do the experiment, get a wrong answer, and nobody tells them why.*

**For students**
- One teacher, a full lab. Nobody watches each group's technique.
- A wrong result with no reason. Was it the technique, the measurement or the theory?
- Real marks at stake. The CBSE Class 11 physics practical is worth 30 marks, with the record and the viva.
- Help is mostly in English.

**Why it's hard to build**
- The phone has to watch real apparatus, not just read its own sensors.
- A low g has several possible causes. A number isn't a diagnosis.
- Small on-device models are bad physics judges. They can't be trusted to decide.
- Classroom video is messy: uneven light, busy walls, a tilted phone.

> **Notes:** In most Indian schools one teacher runs the whole lab. A student gets 9.1 for g, has no idea whether the swing, the ruler or the formula was the problem, and often just copies a friend's value. That costs real marks. Building a fix is hard too, for four reasons, and AirLab is designed around all four.

## 4. How AirLab works

**The phone becomes a lab instructor**
*In plain words: set up a real pendulum, and the phone watches, explains and quizzes you.*

**For the student**
1. Type the string length. Point the phone at the pendulum.
2. AirLab finds the pivot and the bob. Tap to fix them if it's off.
3. Before you let go, it checks the light, the background and your angle. Too wide, and it says "bring it lower".
4. Let go. The swing draws live and AirLab counts ten swings.
5. If g is off, it says why, shows the corrected value, and works out every step.
6. Swing again the right way, then answer a spoken viva on your own mistake.

**Under the hood**
- The camera tracks the bob by its colour, 30 times a second.
- A physics engine works out the period and g, corrects for a wide swing, and finds the main mistake.
- A small on-device language model rewrites the explanation in plain words.
- The practical record fills itself from the student's own run.

*Screen: `screens-light.png`.*

> **Notes:** For the student it takes about a minute. Type the length, point the phone, let go. AirLab warns before the release if the angle is too wide, then tracks the swing. When the result is off it tells you why, corrects it, and shows the whole calculation. You swing again, and the viva asks about the mistake you made. Underneath it's colour tracking, a physics engine, and a small language model that only rewrites words.

## 5. Tech stack

**AI sees, physics judges, AI teaches**
*In plain words: everything runs on the phone. No server, no upload, works offline.*

| AI sees | Physics judges | AI teaches |
| --- | --- | --- |
| Back camera, 30 fps, every frame timed | Period from where the swing crosses the middle | Gemma 3 1B or Gemma 4 E2B, on the phone's GPU |
| Our own colour tracker, about 6 to 9 ms a frame | g from the period and the length | Rewrites the explanation; never picks the mistake |
| Finds the pivot and the bob by itself | Exact large-angle correction | Viva bank in five languages, spoken by the phone |
| Checks light, background and steadiness | Five mistake rules, in a fixed order | Practical record from the student's own run |

One app, two ways in: a web link, or an Android APK. Runs and records stay on the phone. Over 700 automated tests.

**The language model never decides what went wrong.**

> **Notes:** Three layers, all on the phone. The tracker is ours: it follows the bob by colour and takes about 6 to 9 milliseconds a frame on the phones we tried. The physics engine does every number and picks the mistake. The language model only rewrites the explanation so it reads well. If there's no model, or it's slow, the app uses the written template and nothing breaks. That's on purpose: a small model can't invent a cause if it never gets to choose one.

## 6. Examples

**Two runs, two mistakes, two languages**
*In plain words: the same app catches different mistakes and explains each one in the student's language.*

**Wide release · Telugu**
- The camera reads a 45° release.
- Measured g: 9.08 m/s².
- AirLab says the angle explains a 7% low g, and corrects it to 9.77 m/s².
- Viva: "You release the bob from 45° instead of 5°. What happens to the period?"

**Length measured wrong · Hindi**
- The swing is clean, but the student typed a length 10 cm too long.
- g comes out outside 9.4 to 10.2 m/s², with no other mistake to explain it.
- AirLab names it: "Check the string length. Measure pivot to bob centre, then swing again."
- Viva: where should the length be measured to?
- Smaller slips, a few cm, stay inside that range. Across three lengths, the L–T² graph catches them and says how far off the typed lengths are.

*First run: AirLab's demo pendulum. The second mistake is real: in lab footage we didn't film (IRIS), g fits a string about 2 cm longer than the one listed, most likely measured to the top of the ball.*

> **Notes:** First run: a 45-degree release. Measured g is 9.08. AirLab shows that the angle alone explains the gap, corrects it to 9.77, and the viva, in Telugu, asks what happened to the period. Second run: the swing is fine, but the length was typed 10 centimetres too long, so g lands outside the range a real pendulum gives. With nothing else to blame, AirLab says check the length, and the viva in Hindi asks where it should be measured to. This mistake is real: in lab footage we didn't film, g fit a string 2 centimetres longer than listed. A slip that small doesn't trip the alarm on one run, so the L–T² graph catches it across three lengths.

## 7. What's new

**Others measure. AirLab examines.**
*In plain words: phyphox turns the phone into the instrument. AirLab turns it into the examiner.*

| | phyphox | AirLab |
| --- | --- | --- |
| What it watches | The phone's own sensors | The student's real pendulum, through the camera |
| Mistakes | None | Bob lost, too few swings, out of plane, wide release, length suspect |
| A wrong result | Shown as measured | Cause found, corrected value shown, every step worked out |
| Before the swing | Nothing | Checks light, background, steadiness and angle; "bring it lower" |
| After the swing | Data export | Her bob beside an ideal one, and "what if I let go lower?" |
| Viva | Worksheets | Questions on the student's own mistake |
| Spoken help | None | English, Hindi, Telugu, Tamil, Kannada |

*Screen: `live-assist-light.png`.*

> **Notes:** The closest tool is phyphox, and it's good. Its pendulum experiment uses the phone's own sensors to measure the swing. The difference is what the phone looks at. AirLab watches the student's real pendulum, catches what they did wrong, fixes the number and explains it, and builds the viva from their own mistake in their own language. After the run, they can watch their bob race an ideal one and see the gap grow.

## 8. Feasibility

**Built in five days, tested on real footage**
*In plain words: no model training, no server. One experiment done properly, plus a second.*

**Why it holds up**
- Tracking is colour thresholding. No training data needed.
- Mistakes are physics rules, each with its own test.
- The language model only writes words, so it can't spoil a result.
- Speed: 30 fps, under 10 ms a frame on the phones we tried. Both models run at about 20 tokens a second on the OPPO K13 Turbo Pro.

**What the tests say**

| Source | Result |
| --- | --- |
| Our own pendulum, OPPO | [Corrected g within X% of 9.78 m/s² on N runs; right mistake on A of B] |
| 80 runs of real lab footage we didn't film (IRIS) | As the swing dies down, raw g drifts 4.4%; corrected g drifts 1.1%. Under 0.1% of frames lost. Wide release called on all 20 first runs |
| 20 synthetic clips with known answers | Right main mistake on 17 of 20 |

> **Notes:** Every part is something we could test. Colour tracking needs no training data. Each mistake rule has a test that fires it and one that doesn't. The model only writes words. On footage we didn't film, the correction cut the drift in g from 4.4% to 1.1%, and it called the wide release every time. [If filmed: on our own pendulum, corrected g landed within X% of Chennai's value.] We report each source on its own, because mixing them would hide the weak spots.

## 9. Viability

**Free to run, nothing extra to buy**
*In plain words: a phone, a string and some tape. No server bill.*

| | |
| --- | --- |
| Hardware | Any Android phone with a camera. One per class is enough for a teacher's demo |
| Apparatus | About 1 m of string, a bob in bright tape, a plain wall |
| Server | None. The app is static files; one more school costs us nothing |
| AI | Open models, downloaded once (700 MB or 2 GB), only after the app asks. Without one, everything still works |
| Internet | Only for the first visit. Then airplane mode is fine |
| Grows by | New experiments are new physics modules. The spring took one day on the same tracker |

> **Notes:** Running costs are close to zero. The app is a set of static files, so there's no server to pay for as schools join. The models are open and run on the phone, so there's no bill per question. A school needs a phone, some string and tape. And adding an experiment is adding physics, not hardware: the spring reused the same tracker and was built in a day.

## 10. Benefits

**Better for students and teachers**
*In plain words: students learn from their own mistakes; teachers get a second pair of eyes.*

**For the student**
- Feedback on technique, not just a number.
- The reason the result is off, the corrected value, and the full working.
- Viva practice on the mistakes they actually made.
- Spoken in English, Hindi, Telugu, Tamil or Kannada.
- Works offline. Their data stays on their phone.

**For the teacher**
- Every group gets watched, even in a full lab.
- A practical record built from each student's own run.
- One phone on a projector runs a class demo.

> **Notes:** Students get told how they did the experiment, not just what number came out. They see why it's off, what it should be, and every step of the sum. The viva is about their own mistakes, in their language. Teachers get a second pair of eyes, records tied to real runs, and a class demo from one phone.

## 11. Impact

**Every practical becomes a lesson**

**30 marks** in the CBSE Class 11 physics practical, including the record and the viva. AirLab helps with both.

**Who it helps**
- A student in a crowded lab who never found out why g came out wrong.
- A teacher with a full class and one period.
- A learner who thinks in Telugu, Tamil, Hindi or Kannada.
- A school with weak internet.

Any Android phone with a camera. No account. Nothing uploaded.

> **Notes:** It's about who finally gets feedback. The practical is 30 marks, and AirLab helps with the record and the viva. It's for the student nobody had time to watch, the teacher with a full class and one period, the student who thinks in their own language, and the school where the internet barely works.

## 12. Case study

**A student in a crowded lab measures g**
*In plain words: same experiment, but this time something is watching. An illustrative case.*

| Today | With AirLab |
| --- | --- |
| She swings the bob wide so she can see it better. | The phone says "bring it lower" before she lets go. She lets go anyway. |
| Her g comes out at 9.1. She doesn't know why. | AirLab shows the 45° release explains her low g, and corrects it. |
| She copies a "correct" value from a friend. | She swings again below 10° and gets about 9.8 herself. The card says "You fixed it." |
| In the viva, she can't explain the formula. | Her viva asks about the mistake she just made, in Telugu. |
| The teacher never saw her technique. | Her record holds her own data and working. |

The teacher still marks the practical. AirLab does the part nobody had time for: watching.

> **Notes:** This is an illustrative case, not a real student. Today she swings wide to see it better, gets 9.1, doesn't know why, and copies a friend. With AirLab, the phone warns her before she lets go. When she ignores it, it shows her the angle caused the low g and fixes it. She tries again below 10 degrees, gets about 9.8 on her own, and the viva asks about exactly that. The teacher still marks it. AirLab just watches.

## 13. Conclusion

**Any practical, one phone**
*In plain words: a lab partner that watches and explains. Underneath: vision, physics and a small on-device language model.*

| Built | Next |
| --- | --- |
| **Pendulum.** g, the large-angle correction, five mistakes, the L–T² graph | **Pushed release.** Catch a bob that was pushed, not dropped |
| **Spring.** k from the period and the mass, on the same tracker | **Speed of sound** with the mic, and **free fall** with the accelerometer |
| | **A printed marker** that measures the length, so the student types nothing |

**Thank you.**
Team WeLoveIQOO · AirLab: a physics lab you carry in your pocket.
Web app · Android APK · GitHub

> **Notes:** AirLab is a lab partner that watches and explains. Underneath it's vision, a physics engine and a small model that only writes words. The pendulum is built in depth and the spring is built on the same tracker. Next comes the pushed release, then the speed of sound and free fall. Each one is a new physics module, not new hardware. Thank you.
