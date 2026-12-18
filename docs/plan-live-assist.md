# Live assist: plan

Date: Dec 18, 2026. Owner of this plan: Sarvan.
Screens: the "AirLab live assist: new screens" canvas (Simple, Detailed and dark rows).

## 1. What we are building

Five additions that make the phone watch the setup, not only the swing, and one setting that keeps the screens quiet.

| # | Feature | In frozen scope? |
| --- | --- | --- |
| 1 | Live angle curve and a motion trail on the bob | Curve: yes (C-8, owed). Trail: no |
| 2 | Setup checks before Start: light, bob found, background, phone steady, release angle | No |
| 3 | Tracking dot: green, amber, red from the share of recent frames with the bob found | No |
| 4 | Ideal pendulum on the swing chart, with the lag after 10 swings | No |
| 5 | Phone-steady check from the gyroscope (the "sensor fusion" idea) | No, folded into 2 |
| 6 | Simple / Detailed setting, Simple by default | No |

Only the curve is in the frozen prototype column. The rest is past the Dec 20 scope freeze. You chose to build it anyway. Commit messages will say so.

## 2. Brainstorm: the decisions and why

The superpowers skill is not installed in this session, so I followed its steps by hand: context, questions, approaches, a recommendation, then the design. Your earlier messages answered the questions.

### 2.1 Where do the setup checks live?

| Option | Good | Bad |
| --- | --- | --- |
| A. A pill floating over the camera | Close to what it describes | Covered the bob in the first draft. Hides the swing you are lining up |
| B. A full checklist screen before Live | Clear | One more step in every run. People skip it |
| **C. The bottom panel, before Start only (picked)** | The camera stays clear. The panel has nothing better to show before Start (swings 0/10 and period "–" mean nothing yet) | The panel changes between phases, so it has to feel like one card |

Before Start, the panel shows the checks and Start. After Start, the same panel shows the live curve, the stats and Stop.

### 2.2 Do checks block Start?

No. They only warn, and the panel says so: "Checks only warn. Start always works." The thresholds are guesses until they are tuned on the OPPO. Blocking on a guessed light level would stop real runs. The physics rules after the run still judge the result.

### 2.3 Simple vs Detailed: what goes where

| Thing | Simple (default) | Detailed |
| --- | --- | --- |
| Setup checks | One line: the first problem, or "All checks pass". Tap it for the list | List open, with each reading (light level, stray pixels, turning rate) |
| Tracking | A coloured dot | Dot plus "Tracking 97%" |
| Frame time | Hidden | "8.2 ms a frame · 30 fps" under the stats |
| Live curve and trail | Shown | Shown |
| Ideal curve on the result | Shown, with the lag line | Plus the note explaining the dashed line |
| Step-by-step working | Folded | Open |
| "Your phone" card in Settings | Hidden | Shown |

Rule: Simple never removes a feature. It folds figures behind one tap. The curve, the trail and the ideal line show in both modes because they explain without numbers.

### 2.4 The ideal pendulum chart

The first draft plotted all 21 seconds. The 0.76 s lag was 24 px at the edge and unreadable. Picked: two panels, "Swings 1 and 2" and "Swings 9 and 10", with a bracket marked "0.76 s later". The start panel shows the two curves together. The end panel shows the real swing smaller and late.

Ideal curve: period T₀ = 2π√(L / 9.78), no damping, amplitude and phase taken from the first measured peak. The lag is 10 × (T − T₀). A negative lag (faster than ideal) points at a wrong length, and the lag line says so.

### 2.5 Sensor fusion: what it honestly is

The gyroscope tells us only whether the phone moved. It does not improve g. So it ships as the "Phone steady" check and nothing else. The deck should say "uses the gyroscope to check the phone is still", not "sensor fusion".

- Android Chrome gives `devicemotion` without asking. iPhone Safari needs a permission tap; we skip the check there rather than add a prompt.
- Laptops and a video file give no readings, so the check is left out of the list instead of showing a fake pass.
- In the demo, the check reads the phone's own gyroscope. The student is still holding a real phone, so moving it shows the warning live. That makes it easy to show a judge.

### 2.6 The demo shows all of it

The demo draws its pendulum into the same frame the tracker reads, so the features work there with no special code:

| Feature | In the demo |
| --- | --- |
| Setup checks | Light, bob and background run on the drawn scene; phone steady from the real gyroscope; release angle from the demo slider |
| Trail and live curve | From the tracked demo bob, as on camera |
| Tracking dot | Green; it turns amber if the slider hides the bob |
| Ideal curve | On the result, from the demo run |
| Simple / Detailed | Same setting |

Screenshots for the README and the deck come from the demo (`?demo=wide` and the calm demo), in Simple and Detailed, light and dark, at 390 px.

### 2.7 Digital twin screens (added after the first review)

- **Replay** (from a Replay button on the result chart): your bob and a dashed ideal bob swing from one pivot, at 4× or 1×, with a time slider and "Behind the ideal by 0.52 s" growing to 0.76 s.
- **What if?**: a release-angle slider from 2° to 60° that shows the period, the g that 4π²L/T² would give, and how far low it is, on the error-against-angle curve with the 10° band.
- Not live during the swing: the gap grows only 0.08 s a swing, too small to see while recording. A ghost bob there would only distract.
- Everything on these screens is the physics package's formulas (T₀ = 2π√(L / 9.78), AGM). The AI writes none of it.

Also drawn: all checks passing, bob lost (red dot, banner, wider search box, a gap in the curve), demo mode, and the spring.

## 3. Critical points and risks

1. **Thresholds are guesses.** Light level 55, 48 stray pixels and 3°/s are not tuned. Tune them on the OPPO with the Dec 17 clips before the demo, or the checks will cry wolf.
2. **Frame budget.** The live curve redraws a 640×112 canvas every frame, and the scene check samples every 4th pixel every 6th frame. Both should fit inside 10 ms, but this is unmeasured. Measure on the OPPO with Detailed on (it shows ms a frame).
3. **Release-angle check repeats the coach.** The coach arc already turns red above 10° and speaks. The check row is there so the list is complete. If it feels like nagging on the phone, drop the row and keep the coach.
4. **Ownership.** Live.tsx, tracker.ts and SwingChart are Rohith's. Result and Settings are Santhosh's. C-8 was Santhosh's task. These edits cross all of that, so the commit names each file and both should pull.
5. **New copy keys.** 22 English keys are added to contracts. Hindi, Telugu, Tamil and Kannada fall back to English for these screens until someone writes them, and each needs a native reader.
6. **The ideal curve can mislead.** It assumes no friction. The lag is mostly the large-angle effect plus damping. The line says "Wide swings and the real string make it slower" and does not claim a single cause.

## 4. Build steps

Already written, not committed: `tracking/tracker.ts` sceneCheck, `live/checks.ts`, `live/motion.ts`, `live/checks.test.ts` (passing), `state/detail.ts`, `content/lag.ts`, the 22 keys, `components/SetupChecks.tsx`, and about half of the Live.tsx wiring.

| Step | Files | Done when |
| --- | --- | --- |
| 1. Live panel by phase: checks plus Start before Start; curve, stats and Stop after | `screens/Live.tsx`, `components/SetupChecks.tsx` | Matches the canvas in both modes |
| 2. Trail and live curve, drawn per frame | `screens/Live.tsx` | Trail fades over 24 frames; curve shows the last 8 s with the ±10° band; spring shows stretch |
| 3. Tracking dot and "Tracking 97%" | `screens/Live.tsx` | Dot colour follows the found share: 90% and up green, 60% and up amber, else red |
| 4. Phone-steady check | `live/motion.ts`, `screens/Live.tsx` | Starts on mount, stops on unmount; works in the demo, left out for a video file |
| 5. Ideal curve, two panels, lag line | `components/SwingChart.tsx`, `screens/Result.tsx` | Lag matches 10 × (T − T₀) in a unit test |
| 6. Simple / Detailed control | `screens/Settings.tsx`, `state/detail.ts` | Segmented control; Result, Live and Settings follow it |
| 7. Styles, light and pitch black | `ui.css` | No new colours outside the current tokens |
| 8. Checks and demo screenshots | all, `docs/media` | Typecheck, tests, lint, build; demo screenshots of each new screen in Simple and Detailed, light and dark, at 390 px, plus a 320 px pass; README strip updated |
| 9. Commit and push to main | | Message names the contract change, the owners' files and C-8 |
| 10. On the OPPO | | ms a frame under 10 with Detailed on; thresholds tuned; numbers written into `live/checks.ts` |

Steps 1 to 9 take about a session. Step 10 needs the phone and a person.

## 5. What I need from you

- Read the canvas and say yes, or what to change, before I finish the code.
- Decide whether the release-angle row stays (point 3 above).
- Someone with the OPPO runs step 10.
