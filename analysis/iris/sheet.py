"""Contact sheet of the clamp area, for reading pivot taps into iris/taps.json.

    python iris/sheet.py iris_p20_10 iris_p45_02 ... > /dev/null   # writes iris/sheet.png (git-ignored)

Each tile is x 300 to 400, y 0 to 60 of frame 1500 of the 640x360 clip, shown 5x.
Red ticks every 10 px (labelled every 20 in x and 10 in y). Tap the point where
the strings leave the clamp and write it to taps.json in 640x360 pixels.
"""

import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).parent
CLIPS = HERE.parent / "clips" / "iris"
X0, Y0, W, H, ZOOM = 300, 0, 100, 60, 5


def tile(name: str) -> np.ndarray:
    cap = cv2.VideoCapture(str(CLIPS / f"{name}.mp4"))
    cap.set(cv2.CAP_PROP_POS_FRAMES, 1500)
    ok, frame = cap.read()
    cap.release()
    if not ok:
        raise RuntimeError(f"cannot read {name}")
    big = cv2.resize(frame[Y0 : Y0 + H, X0 : X0 + W], (W * ZOOM, H * ZOOM), interpolation=cv2.INTER_NEAREST)
    red = (0, 0, 255)
    for x in range(0, W, 10):
        cv2.line(big, (x * ZOOM, 0), (x * ZOOM, 8 if x % 50 else 20), red, 1)
        if x % 20 == 0:
            cv2.putText(big, str(X0 + x), (x * ZOOM + 2, 32), cv2.FONT_HERSHEY_SIMPLEX, 0.4, red, 1)
    for y in range(0, H, 5):
        cv2.line(big, (0, y * ZOOM), (8 if y % 10 else 20, y * ZOOM), red, 1)
        if y % 10 == 0:
            cv2.putText(big, str(Y0 + y), (22, y * ZOOM + 4), cv2.FONT_HERSHEY_SIMPLEX, 0.4, red, 1)
    cv2.putText(big, name[5:], (380, 290), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)
    return big


def main() -> None:
    tiles = [tile(n) for n in sys.argv[1:]]
    if len(tiles) % 2:
        tiles.append(np.zeros_like(tiles[0]))
    rows = [np.hstack(tiles[i : i + 2]) for i in range(0, len(tiles), 2)]
    cv2.imwrite(str(HERE / "sheet.png"), np.vstack(rows))


if __name__ == "__main__":
    main()
