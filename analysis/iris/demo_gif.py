"""README demo GIF: AirLab's tracker on one real IRIS take, drawn like the app.

Needs the transcoded clip clips/iris/iris_p45_01.mp4 (see check.py), ffmpeg, and
`npm install` at the repo root (the app's Inter font is read from node_modules).
From analysis/:

    python iris/demo_gif.py            # writes ../docs/media/airlab-iris-45.gif

Every number on screen comes from run_clips on this footage: the live angle, the
swing count, the running period and the result card. Nothing is typed in. The
layout copies the app's dark theme (apps/web/src/ui.css) at 2x, from a 390 px
wide phone screen, and is scaled down at the end.
"""

import math
import subprocess
import sys
import tempfile
from pathlib import Path

import cv2
from fontTools.ttLib import TTFont
from PIL import Image, ImageColor, ImageDraw, ImageFont

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE.parent))
sys.path.insert(0, str(HERE))
import run_clips as rc  # noqa: E402
import check  # noqa: E402

TAKE = "iris_p45_01"
OUT = ROOT / "docs" / "media" / "airlab-iris-45.gif"
INTER_WOFF2 = ROOT / "node_modules" / "@fontsource-variable" / "inter" / "files" / "inter-latin-wght-normal.woff2"
FPS = 15
W2, H2 = 780, 1688            # drawing size: a 390x844 phone at 2x
OUT_W = 360                   # GIF width
CARD_HOLD_S = 4.5
LOCAL_G = 9.78                # the app's reference g (Result.tsx)

# Dark theme tokens from apps/web/src/ui.css and index.css
BG, INK, MUTED = "#0f131a", "#f5f7fa", "#b7c0cc"
GLASS_TOP, GLASS_LOW, GLASS_EDGE, LENS = "#2a3345", "#1d2535", "#474e5e", "#444b5a"
TRACK, ACCENT, ACCENT_INK = "#333a49", "#2748a7", "#a9bdff"
TAB_OFF = "#a9b3c4"
DANGER, REC_DOT, OK_DOT = "#d70015", "#ff4d4d", "#34d07a"
TRACK_RING, WARN, WARN_BG = "#3fc56b", "#f5c46b", "#33270f"
OK_BADGE, OK_BADGE_BG = "#8be0ad", "#143021"
WRONG_EDGE = "#d8594b"

_fonts = {}


def font(size, weight=400):
    key = (size, weight)
    if key not in _fonts:
        ttf = Path(tempfile.gettempdir()) / "airlab-inter.ttf"
        if not ttf.exists():
            f = TTFont(str(INTER_WOFF2))
            f.flavor = None
            f.save(str(ttf))
        fnt = ImageFont.truetype(str(ttf), size)
        fnt.set_variation_by_axes([weight])
        _fonts[key] = fnt
    return _fonts[key]


def to_640(p):
    """Analysis-frame (320x180) pixel back to the 640x360 clip; inverse of check.to_analysis."""
    return (p + 0.5) * 2 - 0.5


def live_period(run, pivot, t_now):
    seen = [s for s in run if s.t <= t_now]
    if len(seen) < 3:
        return 0, None
    period, cycles = rc.period_from_crossings(rc.zero_crossings(*rc.angles(seen, pivot)))
    return cycles, period


def paste_rounded(base, img, xy, radius):
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, img.size[0] - 1, img.size[1] - 1), radius, fill=255)
    base.paste(img, xy, mask)


def glass(img, box, radius, top=GLASS_TOP, low=GLASS_LOW):
    """Glass panel from ui.css (--g-fill, --g-rim): a soft vertical gradient with a light rim."""
    x0, y0, x1, y1 = (round(v) for v in box)
    w, h = x1 - x0 + 1, y1 - y0 + 1
    a, b = ImageColor.getrgb(top), ImageColor.getrgb(low)
    grad = Image.new("RGB", (w, h))
    gd = ImageDraw.Draw(grad)
    for y in range(h):
        f = y / max(h - 1, 1)
        gd.line((0, y, w, y), fill=tuple(round(p + (q - p) * f) for p, q in zip(a, b)))
    paste_rounded(img, grad, (x0, y0), radius)
    ImageDraw.Draw(img).rounded_rectangle(box, radius, outline=GLASS_EDGE, width=2)


def tabbar(img, active):
    glass(img, (32, 1538, 748, 1660), 61, "#2b3446", "#232b3d")
    d = ImageDraw.Draw(img)
    xs = {"Lab": 123, "Runs": 301, "Viva": 479, "Record": 657}
    ax = xs[active]
    d.rounded_rectangle((ax - 81, 1546, ax + 81, 1652), 53, fill=LENS, outline="#596070", width=2)
    for name, x in xs.items():
        c = ACCENT_INK if name == active else TAB_OFF
        y = 1580
        if name == "Lab":
            d.line((x - 11, y - 18, x + 11, y - 18), fill=c, width=4)
            d.line((x, y - 18, x - 12, y + 16), fill=c, width=4)
            d.line((x, y - 18, x + 12, y + 16), fill=c, width=4)
            d.line((x - 8, y + 6, x + 8, y + 6), fill=c, width=4)
        elif name == "Runs":
            for dx, top in ((-10, y - 2), (0, y - 16), (10, y - 8)):
                d.line((x + dx, top, x + dx, y + 12), fill=c, width=4)
            d.line((x - 16, y + 16, x + 16, y + 16), fill=c, width=3)
        elif name == "Viva":
            d.rounded_rectangle((x - 16, y - 16, x + 16, y + 8), 6, outline=c, width=4)
            d.polygon([(x - 8, y + 6), (x - 12, y + 17), (x, y + 6)], fill=c)
            d.line((x - 8, y - 7, x + 8, y - 7), fill=c, width=3)
            d.line((x - 8, y, x + 3, y), fill=c, width=3)
        else:
            d.rounded_rectangle((x - 12, y - 18, x + 12, y + 16), 4, outline=c, width=4)
            for yy in (y - 4, y + 4):
                d.line((x - 6, yy, x + 6, yy), fill=c, width=3)
        d.text((x, 1622), name, fill=c, font=font(22, 650), anchor="mm")


def camera_card(frame, s, pivot640, crop):
    x0, y0, x1, y1 = crop
    img = cv2.resize(frame[y0:y1, x0:x1], (732, 548), interpolation=cv2.INTER_AREA)
    pil = Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
    d = ImageDraw.Draw(pil)
    k = 732 / (x1 - x0)

    def sc(px, py):
        return ((px - x0) * k, (py - y0) * k)

    px, py = sc(*pivot640)
    if s is not None and s.found:
        bx, by = sc(to_640(s.x), to_640(s.y))
        d.line([(px, py), (bx, by)], fill="#1a1d22", width=9)       # outlined string, as in the app
        d.line([(px, py), (bx, by)], fill="white", width=4)
        d.ellipse([bx - 25, by - 25, bx + 25, by + 25], outline="#1a1d22", width=4)
        d.ellipse([bx - 22, by - 22, bx + 22, by + 22], outline=TRACK_RING, width=6)
    for w, c in ((9, "#1a1d22"), (4, "white")):                       # pivot cross
        d.line([(px - 20, py), (px + 20, py)], fill=c, width=w)
        d.line([(px, py - 20), (px, py + 20)], fill=c, width=w)
    return pil


def live_screen(cam, cycles, period, recording, theta_deg):
    img = Image.new("RGB", (W2, H2), BG)
    d = ImageDraw.Draw(img)
    label = "Recording" if recording else "Analysing"
    pw = 94 + d.textlength(label, font=font(26, 650)) + 30
    glass(img, (32, 32, 32 + pw, 120), 44)
    d.ellipse((63, 67, 81, 85), fill=REC_DOT if recording else OK_DOT)
    d.text((94, 76), label, fill=INK, font=font(26, 650), anchor="lm")

    paste_rounded(img, cam, (24, 342), 48)

    glass(img, (24, 1087, 756, 1383), 56)
    for x, lab, val in (
        (58, "Full swings", f"{cycles}/10"),
        (285, "Angle now", f"{abs(theta_deg):.1f}°"),
        (512, "Period", f"{period:.2f} s" if period else "–"),
    ):
        d.text((x, 1138), lab, fill=MUTED, font=font(24, 450), anchor="lm")
        d.text((x, 1196), val, fill=INK, font=font(46, 700), anchor="lm")
    d.rounded_rectangle((58, 1250, 722, 1262), 6, fill=TRACK)
    if cycles:
        d.rounded_rectangle((58, 1250, 58 + 664 * min(cycles, 10) / 10, 1262), 6, fill=INK)
    d.text((58, 1297), "Real lab footage from the IRIS dataset,", fill=MUTED, font=font(25), anchor="lm")
    d.text((58, 1332), "a 0.50 m rope released at about 45°.", fill=MUTED, font=font(25), anchor="lm")

    d.rounded_rectangle((24, 1405, 756, 1515), 55, fill=DANGER)
    d.rounded_rectangle((234, 1447, 262, 1475), 6, fill="white")
    d.text((278, 1461), "Stop and analyse", fill="white", font=font(32, 700), anchor="lm")
    tabbar(img, "Lab")
    return img


def result_screen(r):
    img = Image.new("RGB", (W2, H2), BG)
    d = ImageDraw.Draw(img)
    top, bottom = (27, 40, 94), (36, 58, 150)                         # blue band, ui.css --band
    for y in range(660):
        f = y / 659
        d.line((0, y, W2, y), fill=tuple(round(a + (b - a) * f) for a, b in zip(top, bottom)))
    d.polygon([(0, 520), (120, 500), (260, 560), (400, 610), (560, 640), (780, 650), (780, 660), (0, 660)], fill="#1e2f78")

    d.ellipse((33, 25, 119, 111), fill="#445282", outline="#6270a0", width=2)
    d.line((84, 52, 68, 68), fill="white", width=4)
    d.line((68, 68, 84, 84), fill="white", width=4)
    d.text((336, 66), f"L = {check.ROPE_M:.2f} m", fill="white", font=font(30, 650), anchor="mm")
    d.rounded_rectangle((553, 25, 748, 111), 43, fill="#445282", outline="#6270a0", width=2)
    d.ellipse((582, 60, 598, 76), fill=OK_DOT)
    d.text((610, 68), "AI: Basic", fill="white", font=font(26, 650), anchor="lm")
    d.text((34, 162), "Your result", fill="white", font=font(42, 750), anchor="lm")

    glass(img, (24, 216, 756, 802), 56, "#1c2746", "#1a212c")
    d.text((66, 276), "Corrected g", fill="#a9b3c4", font=font(26, 450), anchor="lm")
    gtxt = f"{r.g_corrected:.2f}"
    d.text((66, 360), gtxt, fill="white", font=font(78, 750), anchor="lm")
    gx = 66 + d.textlength(gtxt, font=font(78, 750)) + 10
    d.text((gx, 376), f"± {r.g_uncertainty:.2f} m/s²", fill="#a9b3c4", font=font(32, 450), anchor="lm")
    off = abs(r.g_corrected - LOCAL_G) / LOCAL_G * 100
    badge = f"{off:.1f}% from Chennai 9.78"
    fg, bg = (WARN, WARN_BG) if off > 2 else (OK_BADGE, OK_BADGE_BG)
    bw = d.textlength(badge, font=font(24, 650)) + 40
    d.rounded_rectangle((66, 436, 66 + bw, 494), 29, fill=bg)
    d.text((86, 465), badge, fill=fg, font=font(24, 650), anchor="lm")
    for y, lab, g, c in ((543, "Measured g", r.g_measured, "#a7adb8"), (599, "Corrected g", r.g_corrected, ACCENT_INK)):
        d.text((66, y), lab, fill="#a9b3c4", font=font(26, 450), anchor="lm")
        d.rounded_rectangle((250, y - 9, 595, y + 9), 9, fill=TRACK)
        frac = min(max((g - 8.0) / 2.5, 0.02), 1.0)                     # bar scale 8.0 to 10.5 m/s²
        d.rounded_rectangle((250, y - 9, 250 + 345 * frac, y + 9), 9, fill=c)
        d.text((715, y), f"{g:.2f}", fill="white", font=font(26, 650), anchor="rm")
    d.line((66, 647, 715, 647), fill=TRACK, width=2)
    for x, lab, val in ((66, "Period", f"{r.period_s:.3f} s"), (288, "Full swings", f"{r.cycles}"),
                        (510, "Release angle", f"{r.release_deg:.1f}°")):
        d.text((x, 690), lab, fill="#a9b3c4", font=font(24, 450), anchor="lm")
        d.text((x, 735), val, fill="white", font=font(32, 700), anchor="lm")

    d.rounded_rectangle((24, 828, 756, 1125), 48, fill="#1b1f28", outline="#2f3542", width=2)
    d.ellipse((62, 864, 118, 920), fill=WRONG_EDGE)
    d.text((90, 892), "!", fill="white", font=font(34, 800), anchor="mm")
    d.text((135, 892), f"Wide release · {r.release_deg:.0f}°", fill="white", font=font(34, 700), anchor="lm")
    d.rounded_rectangle((62, 937, 340, 1023), 43, fill="#1f2a4d")
    d.polygon([(96, 972), (104, 972), (114, 962), (114, 998), (104, 988), (96, 988)], outline=ACCENT_INK, width=3)
    d.arc((108, 966, 126, 994), -60, 60, fill=ACCENT_INK, width=3)
    d.text((138, 980), "Read it aloud", fill=ACCENT_INK, font=font(28, 650), anchor="lm")
    d.text((62, 1066), "Release the bob below 10° next time.", fill=INK, font=font(28), anchor="lm")

    d.rounded_rectangle((24, 1150, 756, 1520), 48, fill="#1b1f28", outline="#2f3542", width=2)
    d.text((62, 1210), "What happened", fill="white", font=font(32, 700), anchor="lm")
    bias = (1 - r.agm_squared) * 100
    lines = [
        f"Your {r.release_deg:.0f}° release explains a {bias:.1f}% low g. A",
        "wide swing takes longer than the simple",
        "formula expects. Correcting for the angle",
    ]
    for i, line in enumerate(lines):
        d.text((62, 1277 + i * 43), line, fill=INK, font=font(28), anchor="lm")

    glass(img, (32, 1414, 380, 1524), 55, "#323b4e", "#283043")
    d.text((206, 1469), "Start the viva", fill=ACCENT_INK, font=font(32, 700), anchor="mm")
    d.rounded_rectangle((400, 1414, 748, 1524), 55, fill=ACCENT)
    d.text((574, 1469), "Swing again", fill="white", font=font(32, 700), anchor="mm")
    tabbar(img, "Runs")
    return img


def main():
    video = check.CLIPS / f"{TAKE}.mp4"
    if not video.exists():
        sys.exit(f"missing {video}; see check.py")
    pivot640 = tuple(check.TAPS[TAKE])
    pivot = tuple(check.to_analysis(p) for p in pivot640)
    tap, hsv = check.bob_tap(video)
    samples = rc.track(video, hsv, tap)
    t0 = check.release_time(samples) - check.PRE_ROLL_S
    run = rc.trim_run([s for s in samples if t0 <= s.t < t0 + rc.MAX_SECONDS], pivot)
    r = rc.analyse(run, pivot, check.ROPE_M)
    t_end = run[-1].t
    print(f"{TAKE}: T {r.period_s:.4f} s, release {r.release_deg:.1f}°, "
          f"g {r.g_measured:.3f} -> {r.g_corrected:.3f}, {r.main_mistake}")

    # Crop the swing with the camera card's aspect (732x548), inside the 640x360 clip.
    found = [s for s in run if s.found]
    xs = [to_640(s.x) for s in found] + [pivot640[0]]
    ys = [to_640(s.y) for s in found] + [pivot640[1]]
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    cw = max(max(xs) - min(xs) + 90, (max(ys) - min(ys) + 70) * 732 / 548)
    cw = min(cw, 640, 360 * 732 / 548)             # fit the clip, keep the card's aspect
    ch = cw * 548 / 732
    x0 = int(min(max(cx - cw / 2, 0), 640 - cw))
    y0 = int(min(max(cy - ch / 2, 0), 360 - ch))
    crop = (x0, y0, x0 + int(cw), y0 + int(ch))

    by_frame = iter(samples)                       # one Sample per decoded frame, same order
    cap = cv2.VideoCapture(str(video))
    frames, next_t = [], t0
    out_h = round(H2 * OUT_W / W2)
    while True:
        ok, frame = cap.read()
        s = next(by_frame, None)
        if not ok or s is None or s.t > t_end + 0.4:
            break
        if s.t < next_t:
            continue
        next_t += 1 / FPS
        theta = math.degrees(math.atan2(to_640(s.x) - pivot640[0], to_640(s.y) - pivot640[1])) if s.found else 0.0
        cycles, period = live_period(run, pivot, min(s.t, t_end))
        screen = live_screen(camera_card(frame, s, pivot640, crop), min(cycles, 10), period, s.t <= t_end, theta)
        frames.append(screen.resize((OUT_W, out_h), Image.LANCZOS))
    cap.release()

    card = result_screen(r).resize((OUT_W, out_h), Image.LANCZOS)
    fade = int(0.5 * FPS)
    frames += [Image.blend(frames[-1], card, (i + 1) / fade) for i in range(fade)]
    frames += [card] * int(CARD_HOLD_S * FPS)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for i, f in enumerate(frames):
            f.save(Path(tmp) / f"f{i:04d}.png")
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", str(Path(tmp) / "f%04d.png"),
            # full stats keep the small red and green accents; diff mode lets the grey video take every colour
            "-vf", "split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];"
                   "[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle",
            "-loop", "0", str(OUT),
        ], check=True)
    print(f"wrote {OUT} ({len(frames)} frames, {OUT.stat().st_size / 1e6:.1f} MB)")


if __name__ == "__main__":
    main()
