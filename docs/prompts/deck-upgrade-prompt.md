# Prompt: upgrade the pitch deck (PPTX)

For Codex, run on the laptop that has the current PowerPoint file. The repo holds the text (`docs/deck.md`) and the pictures (`docs/media/`), not the PPTX itself.

The deck lives in Google Slides as **"AirLab by Team WeLoveIQOO"** (last edited Dec 14, the Round 1 version). Codex cannot edit Google Slides directly. In Slides choose **File, Download, Microsoft PowerPoint (.pptx)**, save it, and put that path in your message, for example `C:\Users\you\Documents\AirLab-deck.pptx`. Paste this to Codex:

```text
Read docs/prompts/deck-upgrade-prompt.md in this repo and do exactly what it says. My current deck is at: <PATH TO THE PPTX>
```

---

```text
You are upgrading the pitch deck of AirLab for the iQOO Builders Cup 2026 Round 2 portal (due Dec 20, 23:59 IST). The deck file already exists and its design must stay. You edit the file, you do not rebuild it from scratch.

SET UP
git checkout main && git pull origin main
Work on a COPY of the deck: copy it to airlab-deck-v2.pptx in a folder outside the repo (for example next to the original). Never edit the original, never commit the PPTX, and never commit a PDF or images you export. Do not push anything: this job produces files, not commits.

READ FIRST
1. docs/deck-v2-slides.md: THE APPROVED SLIDE TEXT for all 13 slides. Use it word for word. Where it differs from docs/deck.md, deck-v2-slides.md wins. docs/deck.md is only for speaker-note ideas and for what Round 1 claimed that is no longer true; do not repeat the old claims.
2. README.md: the source of truth for what AirLab does today, with the numbers. 
3. CONTEXT.md sections 2, 4, 5 and 14: the problem, the learning loop, scope, metrics.
4. docs/research/ncert-kit-manual.md and docs/demo-video-v2.md: the lab-manual story and the demo.
5. docs/media/*.png and *.gif: the screenshots and animations. docs/brand/: the logo files.

STEP 1: LOOK BEFORE YOU TOUCH
Open the original deck and list, for each slide: the layout, the title, the text boxes, the images. Export it to PDF and images (LibreOffice: soffice --headless --convert-to pdf, then pdftoppm -r 80 -png) and LOOK at every slide. Report the slide count and anything already broken (overflow, cut-off text, blurry images, low contrast). Keep the same 13-slide structure and the same template, fonts, colours and slide size.

WHAT IS WRONG IN THE CURRENT DECK (found by reading the Google Slides file on Dec 20; fix every one)
- Slides 3 and 11: "Place the printed marker", "printed ArUco marker gives scale and the pivot", "On-device hand tracking catches a pushed release". Not built. The student types the string length and taps the pivot and the bob. ArUco and hand tracking are finale ideas.
- Slides 3 and 11: "Pushed release" example, and "Wide release in Telugu". Keep the wide-release example; drop the pushed-release one.
- Slide 4 (tech stack): "CameraX", "OpenCV", "Kotlin physics engine", "Room", "Gemma 2B", "MediaPipe Hands". The app is a React and TypeScript web app (also an Android APK through Capacitor). Frames go through requestVideoFrameCallback to a colour-threshold tracker; the physics is a tested TypeScript module; storage is IndexedDB; the on-device model runs in the browser with MediaPipe on WebGPU in three sizes; speech is the browser's own. Use the README's "How it works" and "Tech stack" for the right words.
- Slide 6 (What's new): the table lists "pushed release", "conical swing" and "shaky camera" as mistakes, and speech in "English, Hindi and Telugu". The mistakes are bob lost, too few swings, out of plane, wide release, length suspect (plus per-experiment rules). Languages are English, Hindi, Telugu, Tamil and Kannada.
- Slide 7 (Feasibility): "The prototype is five focused days" and the Dec 16 to 20 day plan. Replace it with what was built and tested.
- Slide 8: "A printed ArUco marker on plain paper" as the setup. Replace it: a string, a bob wrapped in coloured tape, a phone.
- Slide 12 (Conclusion): the roadmap says "Speed of sound timed with the phone's mic" and "Free fall measured with the accelerometer" as future. Speed of sound (resonance tube) is in progress; the sonometer already listens with the mic. Free fall is not planned. Replace the roadmap with the real list: six experiments ready, the NCERT kit manual list as Coming soon.
- The deck says only one experiment ("The hero experiment, built in depth"). Six are ready now.

STEP 2: UPDATE THE CONTENT
Put the text of docs/deck-v2-slides.md on the matching slides, replacing the old text. Do not add bullets, claims or numbers of your own. If a slide's text does not fit, shorten the layout or the font a little (never below the minimums in step 3); do not cut a sentence without telling me. The only placeholder is [TESTS] on slide 10: run npm test at the repo root and use the total it prints, rounded down to the nearest 50, written as "Over 800", for example. Check the other facts against README.md and tell me if any is wrong.
Background on what changed since the old deck: What has changed since the old deck:
- Six experiments are ready, not one: pendulum, spring, vernier calipers, screw gauge, Ohm's law and sonometer. The Lab home follows the NCERT physics lab kit manual and shows the rest as Coming soon. Say "Coming soon" for what is not built. Do not list anything as built that is not.
- Every ready experiment has a 2D and a 3D view, a "Learn with the professor" lesson, a step-by-step working and a "Play the working" reel, a viva in five languages (English, Hindi, Telugu, Tamil, Kannada) and a practical record.
- Ask AirLab: a chat that answers from the lab rules and the student's own run, in five languages, with voice questions. The speech is turned into text on the phone.
- On-device AI in three sizes (Full, Lite, Basic) and a Mini model for phones with 2 to 5 GB of RAM. The phone picks its own.
- Works offline, no server, no account, no analytics. Camera frames and voice never leave the phone.
- Use only these figures, and only as written in the README table "Does it work?": real lab footage (IRIS, 80 runs): bob lost in under 0.1% of frames; the drift in g falls from 4.4% to 1.1% with the angle correction; synthetic clips: right main mistake on 17 of 20; spring within 0.04% on synthetic runs. For the number of automated tests, run npm test at the repo root and use the total it prints. Do not invent a number, a user count, a pilot, a school, a quote or a market size. Where the old deck had one, delete it or mark it "[to confirm]" and list it in your report.
- Keep honest labels. If the README says "not yet tried on a phone" or "demo tested, not tried with real apparatus", the slide says the same in plain words.

STEP 3: THE LOOK
- Use real screenshots from docs/media (the light and dark pairs, the GIFs only if the deck is shown on screen: static PNG for export). No stock photos, no AI-generated art, no clip-art.
- One idea per slide. A title that says the point ("Her g came out low. Nobody told her why."), not a label. At most 4 bullets, at most 12 words each. Big readable numbers.
- Body text at least 18 pt, a title at least 28 pt, contrast of at least 4.5:1, nothing closer than 0.4 inch to the slide edge. Images sharp at full size, never stretched. The same logo and footer on every slide.
- Plain words a Class 11 student would understand, short sentences, no em dashes, no hype words ("revolutionary", "game-changing", "seamless", "cutting-edge"). Numbers carry units.
- Speaker notes on every slide, taken from docs/deck.md, updated to match.
- The story arc: the problem (one teacher, thirty students, wrong g, nobody says why) -> the idea (AI sees, physics judges, AI teaches) -> the demo -> proof -> what is next.

STEP 4: CHECK, AND FIX WHAT YOU FIND
Render the new deck to PDF and to PNGs. Open every slide image and check: nothing overflows or is cut off; no text on a busy part of an image; every image is sharp; fonts did not fall back to a different font; slide numbers and the order are right; every number matches the README. Fix and render again. Do this at least twice. Do not tell me it looks fine without having looked at each slide image.

Also export a PDF (airlab-deck-v2.pdf) in the same folder: the portal link may need it.

REPORT
- The paths of airlab-deck-v2.pptx and airlab-deck-v2.pdf, the slide count and the file size (aim for under 25 MB).
- A table: each slide, what changed, in one line.
- Every claim you removed or marked "[to confirm]", and why.
- What you could not check (for example a font that is not installed here).
- Anything you want me to decide.
```

## After Codex finishes

Open the PDF yourself and read every slide once, out loud. Then upload the PPTX or PDF to Google Drive or Slides and set sharing to "Anyone with the link can view".
