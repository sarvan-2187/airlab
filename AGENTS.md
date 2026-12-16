# AGENTS.md

Instructions for coding agents (Claude Code and others) working on AirLab. Read `CONTEXT.md` first: it holds the product, scope, physics, rules and deadlines. This file says how to work in the repo.

## Ground rules

1. **Scope is frozen until Dec 20, 18:00 IST.** Build only what `CONTEXT.md` section 5 lists in the prototype column. Any new idea, including ones from brainstorming, goes into `docs/FINALE.md` with one line of why. Do not implement it.
2. **No server.** No backend, API routes, serverless functions, databases, API keys, telemetry or analytics. Camera frames never leave the device. The only network calls allowed: loading the app and downloading the model file.
3. **The language model never decides.** Mistake detection, explanation numbers and corrections come from `src/physics/`. The LLM only rewrites text and phrases questions. Every LLM feature must have a non-LLM fallback that works.
4. **Physics changes need tests.** Never change a formula or threshold in `src/physics/` without updating its Vitest tests and the fixtures from `analysis/`.
5. **Small, working steps.** One feature per session. After each change, the app must still build and run on the phone.
6. **Ask, don't guess.** If `CONTEXT.md` doesn't answer a product question, stop and ask the human. Don't invent behaviour.

## Commands

```bash
npm install
npm run dev -- --host     # HTTPS dev server on the LAN, open on the phone
npm run build             # production build
npm run preview -- --host # test the built PWA, including offline
npm test                  # Vitest
npm run typecheck         # tsc --noEmit
npm run lint

# Android APK (after npm run build)
npx cap sync android
npx cap open android

# Python reference and accuracy report
cd analysis
pip install -r requirements.txt
python run_clips.py       # writes results.csv and src/physics/__fixtures__/*.json
```

The camera only works over HTTPS. The dev server uses `@vitejs/plugin-basic-ssl`; accept the certificate warning on the phone once.

## Repo layout and ownership

Two people work in parallel, each with their own Claude session. To avoid merge conflicts, each area has one owner. Touch another owner's area only for a one-line fix, and say so in the commit message.

| Path | What | Owner |
| --- | --- | --- |
| `src/app/` | Routes, layout, state, settings | App lead |
| `src/camera/` | getUserMedia, frame loop, timestamps, wake lock | App lead |
| `src/tracking/` | HSV threshold, centroid, calibration taps | App lead |
| `src/ui/` | Screens and components: Setup, Live, Result, Viva, Record | App lead |
| `src/physics/` | Period, g, AGM correction, rules (pure functions) | Physics lead |
| `src/physics/__fixtures__/` | Expected outputs from the Python reference | Physics lead |
| `src/ai/` | Tier check, model loading, prompts, fallbacks | Product lead (via a borrowed session) |
| `src/content/` | Templates and question bank (en, hi, te) | Product lead |
| `analysis/` | Python reference, labels.csv, results | Physics lead |
| `android/` | Capacitor Android project | App lead |
| `public/` | PWA manifest, icons | App lead |
| `docs/` | plan.md, FINALE.md, screenshots, demo GIF | Anyone |

## Shared contracts

These types are the boundary between owners. Change them only with both owners agreeing, in one commit that updates every use.

```ts
// src/physics/types.ts
export type Sample = {
  t: number;      // seconds, from requestVideoFrameCallback media time
  x: number;      // bob centre, pixels in the 320x240 analysis frame
  y: number;
  found: boolean; // false if no bob was found in this frame
};

export type Calibration = {
  pivot: { x: number; y: number }; // pixels, same frame as Sample
  lengthM: number;                  // string length to bob centre, metres
};

export type MistakeId =
  | 'bob_lost' | 'too_few' | 'out_of_plane' | 'wide_release' | 'length_suspect';

export type Mistake = {
  id: MistakeId;
  severity: 'warn' | 'strong';
  value: number;  // the figure behind it, e.g. release angle in degrees
};

export type RunResult = {
  periodS: number;
  cycles: number;
  theta0Deg: number;       // mean peak angle across cycles
  gMeasured: number;       // m/s^2
  gCorrected: number;      // m/s^2
  agmSquared: number;      // correction factor
  biasPercent: number;     // (1 - agmSquared) * 100
  radiusVariation: number; // (max - min) / mean
  lostFraction: number;
  mistakes: Mistake[];     // in rule order; mistakes[0] is the main mistake
};

export function analyseRun(samples: Sample[], cal: Calibration): RunResult;
```

```ts
// src/ai/types.ts
export type AiTier = 'full' | 'lite' | 'basic';
export type Lang = 'en' | 'hi' | 'te';

export interface Explainer {
  tier: AiTier;
  explain(result: RunResult, lang: Lang): Promise<string>; // must resolve, never throw
}
```

## Code conventions

- TypeScript `strict`. No `any` unless commented why.
- Physics: pure functions, no DOM, no globals. SI units inside (metres, seconds, radians); convert to degrees only for display.
- Name units in variable names when not SI: `theta0Deg`, `lengthCm`.
- No new dependency without a reason in the commit message. Prefer the platform: Canvas, Web Speech, IndexedDB.
- Mobile first: touch targets at least 48 px, readable at arm's length, works one-handed.
- All user-facing strings live in `src/content/`, keyed by language. No hard-coded copy in components.
- Every async AI call has a timeout (default 8 s) and falls back to the template text.

## Performance budgets

| What | Budget |
| --- | --- |
| Tracking per frame (320×240) | Under 10 ms on the OPPO K13 Turbo Pro |
| Frame rate during a run | 30 fps steady; log dropped frames |
| Analysis after a run | Under 200 ms |
| App load (cached, offline) | Under 2 s |
| LLM explanation, Lite tier | First words in under 3 s |

## Testing

- `src/physics/` has Vitest tests for: AGM values (5°, 10°, 45°, 60° against the table in `CONTEXT.md`), period from a synthetic sine series, zero-crossing interpolation, each rule firing and not firing, rule order.
- Fixture tests: for each clip in `analysis/`, the TypeScript `analyseRun` output matches the Python output within 0.5% for g and exactly for the main mistake.
- Before marking a feature done: `npm test`, `npm run typecheck`, `npm run build` all pass, and it was tried on the phone.

## Git workflow

- `main` always builds and runs. Work on short branches: `app/<feature>`, `physics/<feature>`, `ai/<feature>`.
- Small commits, present tense: `physics: add AGM correction with tests`.
- Merge to `main` at least twice a day so both sessions stay in sync. Pull before starting a new feature.
- Never commit model files, `.env` files or signing keys. Model files are downloaded at runtime; the APK signing key stays on the App lead's machine.

## Definition of done (per feature)

1. Matches `CONTEXT.md`; nothing extra.
2. Tests pass, typecheck passes, build passes.
3. Works on the OPPO phone over HTTPS, and offline if it is part of a run.
4. Has a fallback if it depends on WebGPU, a model, a voice or the network.
5. `docs/plan.md` task ticked.

## What not to do

- Don't add a backend, login, cloud sync or analytics.
- Don't let the LLM produce numbers, causes or corrections.
- Don't change thresholds without rerunning `analysis/run_clips.py`.
- Don't use `Date.now()` for frame timing.
- Don't start finale features (ArUco, hand tracking, second experiment, PDF export) before Dec 20, 18:00.
- Don't edit another owner's folder beyond a one-line fix.
