# Screw gauge in 3D

The model is on `exp/screw-gauge-3d`, based on the screw gauge work through `c95f722`. The experiment stays at `ready: false`. In the Lab with `?dev=1`, open **Screw gauge**, then **Explore the 3D screw gauge** on the readings screen.

## What to try

1. Select **Empty** to see the zeros meet. The model has no zero error.
2. Select **Wire** (0.82 mm) or **Sheet** (0.28 mm). Select **Open the screw**, then **Use the ratchet** to stop at the specimen. The display reports the gap while the screw is open.
3. Drag the thimble vertically or use the buttons to move one division at a time. The screw travels 0.5 mm per revolution, with 50 divisions and a least count of 0.01 mm. The magnifier shows the reference line and the neighbouring circular marks.
4. Drag the frame to turn the instrument. Tap the reset icon to restore its angle. On a keyboard, arrows turn the screw, Shift with arrows rotates the view, Home closes and End opens.

The canvas projects the frame, anvil, spindle, sleeve, thimble and ratchet on the device. The rotating scale, its close-up and the calculation use the same physics position. The view is bounded so the scale stays in sight. The instrument is enlarged for the phone. The model uses fixed samples and does not save a run. The existing practice mode handles random wires, signed errors and marked answers.

## Instrument feedback

The 3D thimble and drawn practice gauge request light ticks as the spindle moves. Complete turns and full opening get a stronger pulse. Contact gives two short ratchet taps. Rapid dragging is rate limited. The ratchet stops buzzing when held against the sample. Turning the view is silent.

The [Vibration switch](haptics.png) is available when the browser offers vibration. It shares an on-device preference with the calipers, initially following the swing vibration setting and starting off for reduced motion. The contact indicator works without the motor. With haptics, 891 tests pass. Four new tests cover the feedback timing and pulse choices. The browser test checks the requested patterns and mute across views. Verify strength and Android app support on a real device.

## Integration checks

- The model has its own component and CSS. The entry button opens it without clearing a half-filled table. No new dependencies or external assets.
- Run `python docs/design/screw-gauge/model_smoke.py` against the local HTTPS dev server with Python Playwright. Use `--screenshots` to refresh the [wire](wire-light.png) and [sheet](sheet-dark.png) views. Use `--offline` on the HTTPS production preview at port 5173 to reload offline after service worker activation.
- The physics tests cover the two contact stops, a closed gauge, rollover at 50 and all 251 positions. Projection tests cover viewing limits, thimble picking and alignment. Browser checks cover light and dark themes on phone-sized Chromium. A physical Android check remains open.
