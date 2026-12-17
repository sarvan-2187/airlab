# AirLab design direction

Owner: App track. Applies to `apps/web`. Every value here maps to a CSS custom property in `apps/web/src/index.css`; change both together.

## Reading

AirLab is an app the student operates, not a site they browse. It sits beside a real pendulum, propped about 1.5 m away, in a classroom lit by tube lights and windows. It should feel calm, precise and trustworthy, like a good bench instrument.

Dials (antislop): **ENERGY 1 / RHYTHM 1 / MOTION 1.** Calm, the same layout grammar on every screen, motion only to show state.

**The idea:** two materials from the student's own lab. The **practical record**: a pale page written in blue ballpoint ink, used for Setup, Result, Viva and Record. The **instrument face**: a dark ink panel with large paper-white digits, used only on Live, where the phone is read from across the room.

**What it refuses:** the edtech quiz-app look (mascots, gradients, badges, confetti, cards inside cards) and the "scientific" costume (monospace everywhere, neon on black, grid paper backgrounds).

### How the palette was picked

The taste skill dealt three palettes for a hardware trade. All three were set aside for a functional reason, not taste:

| Dealt | Why not |
| --- | --- |
| White and signal red | Red already means "bob lost" and "strong mistake". A red Start button would read as danger. |
| Graphite and safety orange | The recommended bob tape is orange (`CONTEXT.md` section 13). An orange accent ring vanishes on an orange bob. |
| Green-black and bone | A dark page under bright classroom light reflects the room and loses contrast. Kept the idea of a dark panel for Live only. |

Type pairing dealt: Host Grotesk with JetBrains Mono. Host Grotesk is kept. The mono is dropped: tabular figures in Host Grotesk stop live numbers jittering, which is the only job a mono would do here.

### Light or dark

One sentence of scene: a student standing at a pendulum, glancing at a phone on a stool 1.5 m away, under tube lights and daylight. Dark text on a light page holds up best in that light, so the reading screens are light. The Live screen is mostly camera picture; a dark frame around it keeps the picture the brightest thing on screen and makes the white readout digits the next brightest. No theme toggle: each screen's ground is chosen for its job.

## Palette

Restrained: tinted neutrals plus one accent. Colour only carries state.

| Token | Hex | Job |
| --- | --- | --- |
| `--paper` | `#f3f4f1` | Ground of reading screens. Cool off-white, not cream. |
| `--sheet` | `#ffffff` | Fields, the observation table, the mistake block. |
| `--ink` | `#141b2d` | All text on paper. Blue-black, like ballpoint ink. |
| `--ink-muted` | `#4a5468` | Labels, units, secondary lines. |
| `--rule` | `#d5d8de` | Hairline dividers (decorative, no contrast duty). |
| `--field-edge` | `#6b7385` | Borders of inputs and secondary buttons (UI contrast duty). |
| `--accent` | `#2848a8` | The one accent: primary button, focus ring, selected language, links. Ballpoint blue. |
| `--accent-press` | `#1f3a8a` | Accent hover and pressed. |
| `--ok` | `#1d6b45` | Correct viva answer, "bob found". |
| `--warn` / `--warn-tint` | `#7a4900` / `#fbf0dc` | `warn` mistakes. |
| `--error` / `--error-tint` | `#b42318` / `#fbe9e7` | Errors and `strong` mistakes. |
| `--panel` | `#101625` | Live screen ground: the instrument face. |
| `--panel-raised` | `#1a2236` | Status strip on Live. |
| `--panel-ink` | `#f3f4f1` | Digits and text on the panel. |
| `--panel-muted` | `#a9b1c4` | Labels on the panel. |
| `--live-ok` / `--live-error` | `#4ade80` / `#ff8f85` | Bob ring found or lost, on the camera picture. |
| `--live-focus` | `#9db4ff` | Focus ring on the panel. |

### Contrast (WCAG 2.x, measured)

| Pair | Ratio | Needs |
| --- | --- | --- |
| ink on paper | 15.5:1 | 4.5 |
| ink-muted on paper | 6.9:1 | 4.5 |
| ink-muted on sheet | 7.6:1 | 4.5 |
| accent on paper (links, focus) | 7.4:1 | 4.5 |
| white on accent (primary button) | 8.1:1 | 4.5 |
| white on accent-press | 10.3:1 | 4.5 |
| ok on paper | 5.9:1 | 4.5 |
| error on paper | 6.0:1 | 4.5 |
| error on error-tint | 5.6:1 | 4.5 |
| warn on warn-tint | 6.7:1 | 4.5 |
| field-edge on sheet (UI) | 4.8:1 | 3.0 |
| panel-ink on panel | 16.4:1 | 4.5 |
| panel-muted on panel | 8.4:1 | 4.5 |
| live-ok on panel | 10.4:1 | 3.0 |
| live-error on panel | 8.2:1 | 3.0 |
| live-focus on panel | 8.9:1 | 3.0 |

Overlay marks drawn on the camera picture cannot rely on the picture's colour, so every mark has a 2 px dark halo (`rgba(16,22,37,.85)`) under a light stroke.

## Type

- **Face:** Host Grotesk, variable 300 to 800, self-hosted from `@fontsource-variable/host-grotesk` so it works offline. Latin only.
- **Indic scripts:** fall through to the phone's own Noto faces: `"Host Grotesk Variable", system-ui, "Noto Sans Devanagari", "Noto Sans Telugu", "Noto Sans Tamil", sans-serif`. Indic text gets `line-height: 1.6` (`:lang(hi|te|ta)`) because the scripts need more room above and below.
- **Numbers:** always `font-variant-numeric: tabular-nums` where they update or line up. Units sit in the same line, never broken from their number (`&nbsp;`), set in `--ink-muted` one step smaller.
- **Case:** sentence case everywhere. No tracked capitals.

Fixed rem scale, ratio about 1.2 for reading screens, plus a separate readout scale for Live.

| Token | Size / line | Weight | Use |
| --- | --- | --- | --- |
| `--t-label` | 14 / 20 | 500 | Field labels, table headers, chips |
| `--t-body` | 17 / 26 | 400 | Body, advice, explanation |
| `--t-lead` | 20 / 28 | 500 | Viva options, instructions |
| `--t-title` | 26 / 32 | 650 | Screen titles |
| `--t-figure` | 40 / 44 | 600 | The key number on Result (corrected g) |
| `--t-readout` | 72 / 72 | 600 | Live swing count, read at 1.5 m |
| `--t-readout-2` | 44 / 48 | 600 | Live period |
| `--t-status` | 22 / 28 | 600 | Live instruction strip |

Why 72 px for the swing count: text read at 1.5 m needs a cap height around 7 mm. On the OPPO's screen a CSS pixel is about 0.16 mm, so 72 px digits are about 8 mm tall.

## Space and shape

- Spacing steps: 4, 8, 12, 16, 24, 32, 48 (`--s-1` to `--s-7`). Groups sit 8 to 12 apart; sections 32 apart; more space above a heading than below it.
- Page padding 20 px at phone width; content max width 34 rem on larger screens, centred.
- Radius: 10 px for buttons, fields and blocks; 999 px only for the small AI chip. One radius family.
- Elevation: none. Blocks are separated by a hairline or a tint, never a shadow.
- Touch targets: 48 px minimum; primary actions 56 px; Live's Start and Stop 64 px, full width, in the thumb zone.

## Components

| Component | Look | States |
| --- | --- | --- |
| Primary button | Accent fill, white label, 56 px, full width on phone | hover/pressed `--accent-press`, focus 3 px ring offset 2 px, disabled 45% opacity with `not-allowed` cursor, busy label with `aria-busy` |
| Secondary button | Sheet fill, `--field-edge` border, ink label | same as primary |
| Quiet button | Text only, underlined on hover, 48 px tall hit area | Back, Recalibrate |
| Panel button (Live) | Paper fill, ink label, 64 px | Stop uses the same shape; only the label changes |
| Text field | Sheet, `--field-edge` border, 56 px, unit shown inside on the right | focus ring, `aria-invalid` turns border and message `--error` |
| Language picker | Four-option radio group, 2 × 2, each 56 px; selected has accent border and tint | keyboard arrows move selection (native radios) |
| Readout | Label above in `--panel-muted`, digits in `--panel-ink` | dash when there is no value yet |
| Swing scale | Ten ticks in a row under the swing count, filled as swings finish | reads like a ruler; no animation beyond the fill |
| Mistake block | Tint by severity (`warn-tint` or `error-tint`), title, the figure behind it, advice | none-mistake variant uses `--ok` text on sheet |
| g scale | A number line from 9.0 to 10.4 m/s² with three marks: measured, corrected, local reference 9.78 | values outside the range pin to the end with an arrow |
| AI chip | Small pill: tier name | Basic is a plain outline; Lite and Full use accent outline |
| Notice | Inline line with a leading icon, tinted by kind | used for every error and missing-capability message |

Icons: authored SVG, 1.75 px stroke, round joins, 20 px. Only where they add meaning (speaker on the voice button, warning on notices). No icon tiles.

### Glass

One material for everything that floats: the bottom bar, the sheets, the pills, the round buttons and the secondary docked buttons. The owner asked for the iPhone look (Dec 17), so glass is used more widely here than the antislop dose cap allows. Cards that hold long text, the practical record and the answer options stay solid so they read well.

| Token (`ui.css`) | Job |
| --- | --- |
| `--g-fill` | See-through fill. The same on every floating surface, so nothing looks like a separate strip. |
| `--g-rim` | 1 px bright edge, strongest at the top left and bottom right. |
| `--g-shadow` | Inner light and one soft drop shadow. |
| `--g-lens`, `--g-lens-rim` | The highlight behind the open tab. |
| `--g-off` | A main button that is not ready yet. |
| `--live-ground` | Page colour of Lab and Live, with a little blue at the foot for the glass to pick up. |

- Nothing opaque sits behind the bottom bar. The page runs on behind it and fades out.
- The highlight slides to the open tab in 320 ms, and jumps when the phone asks for reduced motion.
- With no blur support, or with reduced transparency on, the glass turns solid.
- The browser's own bars take the colour at the top of the open screen.

## Motion

MOTION 1. Only state changes move: button press (80 ms), tick fill on the swing scale (150 ms), viva answer reveal (180 ms). Everything stops under `prefers-reduced-motion`.

## Screens and the states each needs

### Setup
- Default: length field (empty on first run, last value after), language picker, a small line drawing of the placement (phone about 1.5 m from the swing, square on), Continue.
- Error: length outside 0.2 to 3.0 m or not a number: message under the field, field marked invalid, focus moves to it.
- Loading, empty: none (nothing is fetched).

### Live (the priority)
- Starting: camera is opening (`camera.starting`), dark panel with the status strip only.
- Calibrate: tap the pivot, then tap the bob. The strip says what to tap; a crosshair marks the pivot once tapped.
- Bob not found: the tapped colour is too grey or dark (`live.bobNotFound`), strip turns `--live-error`, the student taps again.
- Ready: preview with pivot crosshair, line and bob ring; Start is enabled.
- Recording: strip shows `live.recording`, swing count and swing scale fill, live period updates; Stop replaces Start.
- Bob lost during a run: the ring turns `--live-error` at the last position; the run carries on.
- Incomplete: the page went to the background mid-run (`live.incomplete`), back to ready.
- Errors: camera denied, not found, in use, unsupported browser. A notice on the panel with what to do and a Try again button (hidden when the browser cannot work at all).

### Result
- Default: corrected g as the main figure, measured g beside it, the g scale, the main mistake block, the explanation, the observation table, actions (viva, record, try again, save samples).
- No mistake: the block says so in `--ok`; viva uses the `none` question set.
- Explanation loading: `ai.thinking` with two skeleton lines; template text replaces it when ready.
- Model not loaded: `ai.notLoaded` notice, and the template text is shown. Never an empty box.

### Viva
- Default: question in the chosen language, speak button, three answer buttons.
- Speaking: the speak button shows it is busy.
- Voice missing: `viva.noVoice` notice; the question stays on screen.
- Answered: chosen option marked correct or wrong, the right one marked correct, the reason line, Next or Done.
- Empty: no questions for this mistake: go straight to the record.

### Record
- Default: aim, apparatus, observation table from this run, result, interpretation box (the student writes it; kept on the phone).
- Empty: interpretation box shows `record.interpretationHint` as its label hint, not as placeholder-only text.
