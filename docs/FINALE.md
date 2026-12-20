# Finale ideas

Ideas parked until after Dec 20, 18:00 IST. One line each: the idea and why.

Order if shortlisted: pushed release, spring oscillation, period against release angle, mass test, damping, printed marker. Kannada viva was built early on Dec 18. The pushed-release check (bob path plus optional hand tracking, off by default) was built early on Dec 19. Prompts are in `docs/prompts-3-accounts.md`, "Finale".

- Pushed release: our shortlisting text promised it, so it comes first. Try it from the bob's path before adding hand tracking: a bob let go from rest should not swing higher on the far side than where it was held
- Spring oscillation as the second experiment: it reuses the bob tracker, so it costs less than the mic or accelerometer ones. BUILT Dec 18 at Sarvan's request, ahead of the freeze (analyseSpring, spring demo, result, record, viva). Still to do: homemade spring clips to tune the sideways and too-fast limits, a Python reference, and native review of the hi/te/ta text
- Damping from the pendulum run itself: how fast the swing dies down, from the peak angles AirLab already records (logarithmic decrement and a decay time). It needs no new filming and no new tracker, only a new figure on the result, a line in the record and viva questions on why the swing shrinks. Not a marked practical, so it adds depth to the pendulum rather than a new experiment
- Period against release angle: the student swings the same pendulum at about 5°, 20° and 40°, and AirLab plots T against θ₀ with the exact large-angle curve drawn through. It shows our core claim (a wide release makes g come out low) on a graph instead of only telling it. It reuses runs and the AGM correction, so it needs one chart, a record section and viva questions
- Mass does not change the period: same length, two bobs of different mass (a lemon and a padlock), and a card compares the two periods. A classic viva question, answered by the student's own runs. It needs a mass field on the run and a comparison card. It is a simple activity, not a marked practical
- ArUco marker for automatic pivot and length: it removes the typing step and the length mistake. Not as a replacement yet: estimated 2 to 4% error in g from a 15 cm marker at 1.5 m (corner reading, pixel length, marker off the swing plane), against about 0.5% from a tape measure. Build it first as a check on the typed length (warn when the two disagree by more than about 5%, catching "measured to the top of the bob"), off by default; replace typing only if an A4 marker on the full 640x480 frame tests within 0.5% on real runs. Parked Dec 19
- Speed of sound (mic) or free fall (accelerometer): our shortlisting text mentions both sensors; after the spring
- PDF export of the practical record
- Full AI tier showcase on the iQOO 16
- Tamil (and Hindi, Telugu) for the UI and explanations, not only the viva: the prototype keeps UI and explanations in English to stay in scope
- Kannada viva and voice: built on Dec 18 (viva, spoken feedback, coach, record, spring). Still needs a Kannada speaker to check the text
- Trusted Web Activity instead of Capacitor for the APK: it runs in Chrome itself, so camera and WebGPU behave as on the web link (only becomes a prototype task if A2.4 shows the camera failing in Capacitor)
- AR pendulum in the room: scan the floor or a table with Chrome's AR mode (WebXR), place a life-size stand and swing it there, so a student with no apparatus still gets a practical. Reuses the demo pendulum's motion. The AR mode takes over the camera, so it shows a simulated swing and does not measure a real bob. Where AR is missing, the present 3D view stays. First step: try it on the OPPO K13 Turbo Pro, in Chrome and in the APK
- Vernier calipers: a drawn instrument the student slides and reads. Fixed rules, not the AI, name the mistake (zero error ignored, wrong main scale mark, wrong matching line, least count not applied), then the same viva and record follow. It is in the Class 11 practicals and needs no camera
- Screw gauge: the vernier trainer with a thimble scale, plus backlash and pitch mistakes. Build it second, because it reuses most of the vernier work
- Not planned: reading a real vernier or screw gauge through the camera. The 0.1 mm and 0.01 mm marks need close focus and steady light that a propped phone does not have
- Move the pendulum and spring fully onto the experiment platform (their own folders, `ExpScreen` and the shared blocks, no `builtin` path): Dec 19 kept them on their existing screens so nothing that works could break before the freeze. Needs the parity screenshots again
- Motion service (accelerometer and gyroscope readings at a steady rate, with timestamps) for friction on a tilted board or free fall: no experiment in the Dec 19 plan needs it before the finale
- Ask AirLab with the on-device model (Prompt 1 in full): a JSON planner for questions the rules cannot place, retrieval over theory and viva reasons, a number check on every model answer, and chat history in IndexedDB. Dec 19 shipped the rules-only chat, which answers the same on every phone; the model adds wording, not facts
- Lab agent (Prompt 2): practical planner, run coach card, adaptive viva tutor, record helper. Builds on Ask AirLab's tools
- Ohm's law, reading the ammeter and voltmeter with the camera: the needle reader would remove the typing. Typing is quick and always works, and two meters with glare need real lab footage to test first
- Lab Coach: an agent that runs the pendulum practical in a loop; plan in docs/plans/lab-coach.md
- Institutional compliance: teachers add students, assign experiments and monitor each student's runs and Lab Coach decisions. Needs results to leave the phone, so it waits for a privacy decision; see docs/plans/lab-coach.md section 15
