# Vernier calipers · Class 11 · E1

Branch `exp/vernier` • 19 December 2026 • `ready: false`

Open the Lab with `?dev=1` and choose **Vernier calipers**. This build covers external diameter only. It does not measure an object through the camera.

## Completed

1. **Physics** · Least count, signed zero correction, individual step checks, mean and standard error with a least-count floor. The six rules are deduplicated in the specified priority order. Practice uses one object per round. The three-trial warning applies to lab readings.
2. **Content** · Aim, kit and home alternatives, precautions, errors, result, agent hooks and 15 viva cards per language. English, Hindi, Telugu, Tamil and Kannada share the same answer keys. The four translations need native review.
3. **Check my readings** · Choose 10, 20 or 50 divisions with 1 mm main marks. Enter the signed zero error, LC, MSR and VSC. Turn on **Check my sums too** to compare the fractional, observed and corrected values. Incomplete rows block submission. Results, viva and the printable record use the shared blocks. Runs and notes use the existing device store.
4. **Practise on a drawn vernier** · Use closed jaws to read the signed offset. Tap **With the sphere** and drag, press arrow keys, or tap **Close jaws**. The magnifier stays visible while entering answers. The result highlights the matching mark. **Try a mistake** demonstrates five reading errors. Enter one or two real rows to try the sixth rule.
5. **Professor reel** · **Watch a round** or **Play the working** shows six steps using poses 3, 6, 4, 2, 5 and 7. No camera scene. The example calculation uses the first row, then gives the mean across all rows.

## 3D inspection

- In **Practise on a drawn vernier**, choose **Sphere** or **Cylinder**. Drag the blue carriage or the sliding jaw. Drag elsewhere to rotate. The view buttons turn or reset the camera. Arrow keys step by 0.1 mm, Home closes, End opens, and Shift with arrows rotates.
- Both shapes use the same random diameter and signed offset within a round. **2D** keeps the jaw position and all entries. The magnifier reads the same marks in either view. Saved practice results remember the shape. Older practice runs open with a sphere.
- The canvas projects solid parts on the device and redraws only on input. Rotation is bounded so the scale stays visible. There are no external models or dependencies. The drawings illustrate the mechanism and are not life size.
- On main at `b50265d`, typecheck, lint, 845 tests (including 3 new camera tests), the production build and both phone flows passed. The production app reopened offline at 320 px in both themes. The cylinder, rotation, jaw stop and SVG view all worked. The Vernier chunk is 23.67 kB gzipped plus 1.23 kB of CSS. Physical devices and native-language review remain open.

## Instrument feedback

- In both 2D and 3D, the slider requests a short tick on movement and a stronger one on reaching a whole millimetre or the open limit. First contact gives one firm tap, including **Close jaws**. Holding against the object, rotation, switching views and reviewing results are silent.
- The [Vibration switch](../design/vernier/haptics.png) under the magnified scale saves the instrument preference on this device. Its initial value follows the swing vibration setting and starts off with reduced motion. It does not change swing settings. Without a vibration API the switch is hidden. A green outline and the contact sentence stay available.
- With haptics, 849 tests pass. The Vernier chunk is 24.24 kB gzipped plus 1.33 kB of CSS. Four additional tests cover the pulse choices, fast drags, jitter and rejected requests. The browser test records requests, checks mute and exercises both views. Browser emulation cannot test the motor.

## Earlier verification

- The scaffold passed 794 existing tests before implementation. The first five steps passed 830 tests, including 23 Vernier physics tests and 13 Vernier content and reel tests. All four checks passed before each commit. The initial two steps exercised the scaffold's demo and manual paths. Both finished modes were checked from step 4.
- The drawn scale was tested across 91 diameters and 11 zero offsets, including transitions across a main mark. A negative error of −0.2 mm on 12.3, 12.4 and 12.5 mm returns 12.6 ± 0.1 mm.
- With the local HTTPS server running, use `python docs/design/vernier/smoke.py` in a Python Playwright environment. Chromium passed both themes, pointer and key input, the six poses, viva, record and reopening a saved note. No console errors. [Light](../design/vernier/practice-light.png) · [Dark](../design/vernier/practice-dark.png)
- A production preview worked offline after the service worker installed and the reel had been opened. The saved run, note and cached professor art survived reload. A fresh calculation also worked offline. The four translated reels, viva and record were opened in Chromium. Actual speech depends on installed voices.
- Gzipped production output on the branch measured 19.56 kB of Vernier JavaScript and 0.98 kB of CSS. The main JavaScript bundle changed from 153.49 kB with the scaffold to 153.61 kB. Vite still warns about large shared chunks.
- The GitHub connection supplied the Git objects and updated only the experiment branch. Direct Git credentials were unavailable. A local mirror omitted unrelated `docs/media` files. Main was pulled separately after it advanced to keep the branch free of merge commits. The same Vernier source passed all four checks with main at `c5912d3` (837 tests). The updated Lab home at `759d397` also passed all four checks (842 tests) and the full browser test in both themes.

## Scope and open checks

- The [NCERT Class XI laboratory manual](https://www.ncert.nic.in/pdf/publication/sciencelaboratorymanuals/classXI/physics/kelm102.pdf) supplies the aim in experiment 1(i), the worked zero errors on pp. 26–27, the table and the precautions. Its diameter table has blank observations. The worked fifth-mark example is from the manual. Numerical diameters in tests are synthetic.
- A typed table has no independent view of the instrument. Its MSR, VSC and zero error are observations. The app checks their format, range and arithmetic. Practice has independent scale values and checks all four answers. An unexplained numerical mismatch is marked on the step without inventing a rule. There is no reference diameter for arbitrary real objects.
- A 1 mm main division, diameter up to 150 mm and signed offsets up to 1 mm are assumed for the lab table. Practice uses a 10-division scale, a 7.0 to 16.0 mm sphere or cylinder and offsets from −0.5 to +0.5 mm.
- Android hardware, physical calipers, native-language review and voice quality remain unverified. Browser checks used mobile viewports. The local dev server bound to localhost because unrestricted interface enumeration failed. The team approved using the shared screens and browser checks in place of the unavailable design and copy tools.
- Beaker measurements, volume, density, camera capture and cross-experiment selection are outside this cut. The ship flag remains off.

## Requests for Sarvan

- Check tactile strength in the target phone browser and Android app. The app manifest has no explicit vibration permission. If the packaged WebView needs native support, handle that in the shared Android project. Confirm that the ratchet and contact taps feel distinct before release.

- Check a real caliper on Android and have native speakers review the four translations before enabling the card. Keep the Lab description focused on diameter for this cut.
- Handle the shared README, plan tick and any move to `docs/media/` when shipping. Screenshots here stay within the assigned folders.
- If other experiments should pick a saved diameter, expose a shared picker using `result.value` in metres. The present store already has the result. A generic Runs indicator for `hasMismatch` would also avoid a clean badge when an arithmetic slip has no matching rule.
