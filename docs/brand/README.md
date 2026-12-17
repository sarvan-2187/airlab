# AirLab logo

The mark is the angle diagram of one swing, drawn as the letter A. The top is the pivot, the legs are the two ends of the swing, the crossbar is the release-angle arc, and the bob hangs on the right leg.

Colours come from the app's tokens (`docs/design.md`): ink `#141b2d`, accent `#2848a8`, white. The name is set in Host Grotesk Bold and stored as outlines, so no font is needed.

| File | Use |
| --- | --- |
| `airlab-logo.svg` | Mark and name, on light grounds: README, deck, app header |
| `airlab-logo-white.svg` | Mark and name on the dark panel or on the accent blue: video titles, end card |
| `airlab-mark.svg` | Mark alone, where the name is written nearby |
| `airlab-mark-ink.svg` | One colour, for print |
| `airlab-mark-white.svg` | One colour, on dark |
| `favicon.svg` | Browser tab. Heavier strokes for 16 px |
| `icon.svg`, `icon-192.png`, `icon-512.png` | App icon, purpose `any` |
| `icon-maskable.svg`, `icon-maskable-512.png` | App icon, purpose `maskable`. The mark stays inside the Android safe circle |
| `apple-touch-icon.png` | iPhone home screen, 180 px |

## Rules

- Clear space: one bob width on every side.
- Smallest size: 20 px tall. Below that use `favicon.svg`.
- Do not flip, tilt or animate it, recolour the bob, or place it on the camera picture.

## Wiring it into the app (App track)

Copy `favicon.svg`, `apple-touch-icon.png` and the three `icon-*.png` files to `apps/web/public/`. Then, in `apps/web/index.html`:

```html
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
```

In the PWA manifest:

```json
"icons": [
  { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
  { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },
  { "src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
]
```
