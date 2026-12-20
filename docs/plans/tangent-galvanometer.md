# Tangent galvanometer: status

Status: demo tested, not tried with real apparatus. Live on the Lab home since Dec 20, by the team's choice, before the real apparatus test.

## Done
- [x] 2D and 3D views of the coil and compass, with the two fields and their sum
- [x] Professor lesson (3 scenes, 5 languages)
- [x] Step-by-step working, with a test
- [x] Reel, 6 steps
- [x] Demo: drawn frames go through the real needle reader, the same session and the same physics. Current slider, reverse button, one toggle for each rule
- [x] Six mistake rules
- [x] Viva: 16 questions, 5 languages
- [x] Practical record, print, saved runs
- [x] Agent hooks
- [x] Offline, in its own lazy chunk
- [x] Camera screen: tap the pivot and the tip, set zero, type each current, readings taken when the needle settles
- [x] Typed readings when there is no camera

## Needle reader, measured on drawn frames
Synthetic 240 × 240 frames with sensor noise and taps about 2 px out. Error in the angle:

| Needle | Median | Worst |
| --- | --- | --- |
| Compass, 45 px, red half | 0.6° | 1.2° |
| Compass, 45 px, red tip only | 0.3° | 0.6° |
| Compass, 70 px | 0.4° | 0.6° |
| Meter needle, 140 px | 0.2° | 0.9° |
| Compass, dim light | 1.1° | 3.2° |

The app asks for more light when the picture is dark. The camera screen was also run in Chrome on a made-up video of a needle: 40°, 48° and 55° read as 40.1°, 48.1° and 55.2°.

## Not done
- [ ] Try it with a real compass, coil and phone. Check one angle by eye, and tune `SETTLE`, `DARK_LUMA` and the 2× zoom
- [ ] Native speakers check hi, te, ta and kn
- [ ] A teacher checks the record against the state manual
