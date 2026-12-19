# Professor reel: asset prompts for Dots

Prompts for generating the art behind **Play the working**, the 9:16 reel on the Result screen. Today the reel shows the swing replay, then one card per step of the sum, read aloud. This pack swaps the plain cards for a "year in review" style story, in the spirit of GitHub Wrapped, hosted by an anime-style professor. Each language has its own professor.

The art holds **no text and no numbers**. The app draws every number from the student's run, and every line in their language, over the art. That keeps the rule that the AI never makes up a figure, and one set of images serves all runs.

---

## 1. Art direction (paste this first, in every session)

> Original anime-style character art for an education app. Clean cel shading with soft two-tone shadows, thin warm-grey line art, gentle rim light. Glossy, calm and modern, like a premium mobile app: frosted glass panels, soft depth, smooth gradients, subtle film grain. Colours: pitch-black #000000 backgrounds, warm orange #FF7A1A as the main accent, soft cream #F4EFE6 highlights, one accent colour per character (given below). Friendly expressive faces, natural proportions (about 6.5 heads tall, not chibi), hands drawn carefully with five fingers. Indian characters drawn with care and warmth, varied skin tones, no caricature. Physics lab props: pendulum, stopwatch, chalk, glass formula boards with blank surfaces.

**Do not use:** neobrutalism, thick black outlines, hard offset drop shadows, flat primary-colour blocks, sticker or comic-book borders, halftone dots, pixel art, chibi bodies, fan service, any existing anime character, studio style or franchise look, logos, watermarks, readable text, letters, numbers or symbols on boards and screens.

**Negative prompt (if Dots takes one):**
`neobrutalism, thick outline, hard drop shadow, flat colour blocks, comic border, halftone, text, letters, numbers, watermark, logo, signature, extra fingers, deformed hands, chibi, oversexualised, stereotype, caricature, blurry, low detail, cluttered background`

---

## 2. The shared mascot: Bob

All five reels share one helper, so the set feels like one family.

> **Bob**: a small glossy orange sphere (#FF7A1A) the size of a tennis ball, with a thin cream string rising from its top that fades out. Two simple dot eyes and a tiny curved mouth. A soft specular highlight on the upper left. It floats beside the professor and reacts: bounces when happy, wobbles when worried, spins when thinking. No arms, no legs.

---

## 3. The professors

Generate a turnaround sheet first for each one and keep the same seed or reference image for everything after, so faces stay consistent.

| Lang | Professor | Accent colour | Voice and manner |
| --- | --- | --- | --- |
| English (`en`) | **Prof. Ira** | Teal #2EC4B6 | Calm, curious, asks "what do you notice?" |
| Hindi (`hi`) | **Prof. Arjun** | Saffron gold #F4B400 | Warm, big laugh, explains with chalk in the air |
| Telugu (`te`) | **Prof. Lasya** | Jasmine pink #FF8FB1 | Quick and cheerful, loves a neat diagram |
| Tamil (`ta`) | **Prof. Kathir** | Deep blue #3D7BFF | Patient and gentle, dry jokes |
| Kannada (`kn`) | **Prof. Nila** | Leaf green #3CCB7F | Practical, hands-on, "let's measure it" |

### Character prompts

**Prof. Ira (English)**
> Original anime character, woman in her early 40s, light-brown skin, short silver-streaked bob haircut, round thin-rimmed glasses, warm smile. Teal knit cardigan over an open white lab coat, cream shirt, dark trousers. A silver pocket stopwatch on a chain in one hand. Accent colour teal #2EC4B6 in small details (glasses rim, cardigan, cuff lining).

**Prof. Arjun (Hindi)**
> Original anime character, man in his 50s, medium-brown skin, salt-and-pepper short hair, neat full beard, thick eyebrows, broad friendly face. Collared kurta-style cream shirt under a white lab coat with sleeves pushed up, saffron-gold #F4B400 scarf loosely around the neck. Holds a stick of chalk, a little chalk dust on his fingers.

**Prof. Lasya (Telugu)**
> Original anime character, woman in her early 30s, brown skin, long thick braid over one shoulder with a small jasmine flower clip, small round bindi, bright eyes. Fitted white lab coat with jasmine-pink #FF8FB1 piping, soft pink kurti underneath, a slim glass tablet in one hand showing only a glowing pendulum curve, no text.

**Prof. Kathir (Tamil)**
> Original anime character, man in his 60s, deep-brown skin, white swept-back hair, thick black-framed spectacles, gentle crinkled eyes, clean-shaven. Crisp white shirt, sleeves rolled, white lab coat with deep-blue #3D7BFF lining, a fine dark-blue border on his cuffs. Holds a small brass plumb bob on a string.

**Prof. Nila (Kannada)**
> Original anime character, woman in her mid-40s, warm-brown skin, short curly hair, small hoop earrings, a pencil tucked behind one ear. Leaf-green #3CCB7F utility jacket over a white lab coat collar, sleeves rolled, a steel measuring tape clipped to her belt. Confident half-smile.

---

## 4. Asset list (per professor)

Replace `{PROF}` with the character prompt above and `{ACCENT}` with their colour. Every image: transparent background unless it says scene, PNG, character about 2048 px tall, full body unless it says bust.

### 4.1 Character sheet

1. **Turnaround**: `{PROF}. Character turnaround sheet, front, three-quarter, side and back views, neutral standing pose, plain dark grey background, same outfit and proportions in every view.`
2. **Expressions (bust, 6 images)**: `{PROF}. Bust portrait, facing three-quarter left, expression: {E}.` with `{E}` each of: gentle smile; thinking, hand on chin; surprised, eyebrows up; proud, eyes closed, smiling; concerned, small frown; cheering, fist raised.
3. **Mouth shapes (bust, 5 images, same pose and framing)**: `{PROF}. Bust portrait, identical pose and lighting, mouth shape: {M}.` with `{M}` each of: closed and relaxed; open "ah"; wide "ee"; round "oh"; lips pressed "mm". The app swaps these while the voice plays.

### 4.2 Reel poses (one per scene, full body)

These line up with the reel's scenes in order. Leave the empty side clear: the app puts the big number and the subtitle there.

| # | Scene | Pose prompt (`{PROF}. ...`) | Clear area |
| --- | --- | --- | --- |
| 1 | Hello, here is your swing | Waving with one hand, other hand gesturing to an empty glass panel, Bob floating beside them | Right 55% |
| 2 | Time for the full swings | Holding up their signature prop as if timing, looking at it, focused | Left 55% |
| 3 | Period | Pointing upward with one finger, "one swing there and back" gesture, Bob swinging on its string | Left 55% |
| 4 | Period squared | Both hands framing an empty square in the air, playful | Right 55% |
| 5 | Measured g | Writing on a blank glass board with a glowing orange stroke (the board stays blank) | Left 55% |
| 6 | Angle correction | Tilting a hand to show an angle, Bob swinging wide, slightly concerned face | Right 55% |
| 7 | Corrected g | Proud pose, arms folded, Bob bouncing happily | Left 55% |
| 8 | What it means | Sitting on a lab stool, leaning in, kind face, as if talking to the student | Right 55% |
| 9 | You fixed it (shown after a better retry) | Cheering, fist raised, Bob spinning with tiny sparkles | Centre-top 40% |

### 4.3 Bob, shared (transparent, 1024 px)

`Bob mascot, {STATE}.` with `{STATE}` each of: neutral floating; happy bounce with motion lines; worried wobble, sweat drop; thinking, spinning slightly; swinging wide on its string; sparkle celebration.

---

## 5. Scene backgrounds (Wrapped style, shared)

1080 × 1920 px, no characters, no text. One set in the professor's accent, so 5 × 3 images, plus 2 shared.

**Per professor (3 images):**
1. `Vertical 9:16 abstract background, pitch black with a soft glowing gradient mesh of {ACCENT} and warm orange #FF7A1A in one corner, frosted glass panel shapes floating at different depths, subtle film grain, calm and premium, large empty dark area for text.`
2. `Vertical 9:16 abstract background, pitch black, a faint glowing pendulum arc drawn in thin {ACCENT} light across the frame, soft bokeh, lots of empty space.`
3. `Vertical 9:16 abstract background, pitch black, soft {ACCENT} spotlight from above onto an empty glossy floor, faint lab silhouettes (bench, stand) far in the background, out of focus.`

**Shared (2 images):**
4. Swing replay frame: `Vertical 9:16 pitch-black background with a thin glowing orange frame inset 40 px, rounded corners, soft inner glow, empty centre.`
5. Celebration: `Vertical 9:16 pitch-black background with soft orange and cream confetti streaks and glowing particles drifting upward, empty centre.`

---

## 6. Delivery

- **Format:** PNG with transparency from Dots. We convert to WebP in the repo.
- **Names:** `{lang}-{asset}-{n}.png`, for example `ta-pose-03.png`, `hi-mouth-ah.png`, `shared-bob-happy.png`, `kn-bg-2.png`.
- **Folder:** drop them in the team Drive under `professor-assets/{lang}/`, not in git until they are converted and sized.
- **Size budget:** each WebP under 80 KB at 1080 px wide. Only the chosen language's set is cached for offline use, about 1.5 MB per professor.
- **Licence:** check that Dots allows commercial use of its output and keep a note of the plan and date with the files.

## 7. Checklist before accepting a professor

- [ ] Same face, hair, outfit and accent colour across all images
- [ ] Hands have five fingers and hold the prop naturally
- [ ] No text, letters or numbers anywhere, boards and screens blank
- [ ] Clear area in each pose is truly empty
- [ ] Looks respectful to a native speaker of that language (ask the teammate who checks that language's viva)
- [ ] Does not resemble any existing anime character
