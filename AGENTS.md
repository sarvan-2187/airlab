# AGENTS.md

Instructions for coding agents (Claude Code and others) working on AirLab. Read `CONTEXT.md` first: it holds the product, scope, physics, rules and deadlines. This file says how to work in the repo.

## Two parallel tracks

Three Claude Code accounts work at the same time, on separate machines, in separate folders (split agreed Dec 17; prompts in `docs/prompts-3-accounts.md`).

| Track | Account | Owns | Builds |
| --- | --- | --- | --- |
| **App** | Account A | `apps/web/` | Screens, camera, tracking, PWA, Vercel deploy, Capacitor APK |
| **Core: physics** | Account B | `packages/physics/`, `analysis/` | Physics engine, mistake rules, Python reference, datasets and accuracy |
| **Core: AI and content** | Account C (from Dec 17) | `packages/ai/`, `packages/content/` | AI tiers and voice, copy and viva bank |
| Shared | All accounts, by agreement | `packages/contracts/`, root config, `docs/` | Types, mocks, workspace config, plans |

**From Dec 19: ownership by experiment folder.** The Dec 17 exception is closed. Each experiment's owner works only in its four folders: `packages/physics/src/experiments/<id>/` (and its tests), `packages/content/src/experiments/<id>/`, `apps/web/src/experiments/<id>/`, and `docs/design/<id>/` with `docs/plans/<id>.md`. The platform (registry, Lab home, shared blocks in `apps/web/src/components/exp/` and `apps/web/src/sensors/`, the scaffold) is Sarvan's; the needle reader is Rohith's; contracts need all three to agree. Owners are in `docs/prompts/experiment-standard.md`, section 1. How to add one: `docs/experiment-platform.md`.

**The rule that makes this work:** each track writes only inside its own folders. The two tracks meet only through `packages/contracts/`. The App track never imports a package's internals, only its public `src/index.ts`.

## Ground rules

1. **Scope is frozen until Dec 20, 18:00 IST.** Build only what `CONTEXT.md` section 5 lists in the prototype column. Any new idea, including ones from brainstorming, goes into `docs/FINALE.md` with one line of why. Do not implement it.
2. **No server.** No backend, API routes, serverless functions, databases, API keys, telemetry or analytics. Camera frames never leave the device. The only network calls allowed: loading the app and downloading the model file.
3. **The language model never decides.** Mistake detection, explanation numbers and corrections come from `packages/physics`. The LLM only rewrites text and phrases questions. Every AI feature has a non-AI fallback that works.
4. **Physics changes need tests.** Never change a formula or threshold in `packages/physics` without updating its tests and the fixtures from `analysis/`.
5. **Stay in your folders.** Outside your track's folders, only a one-line fix, named in the commit message. Anything bigger: ask the human.
6. **Contracts change only by agreement.** A change to `packages/contracts` needs both humans to agree, lands in one commit, and the other track is told to pull.
7. **Small, working steps.** One feature per session. `main` always builds.
8. **Ask, don't guess.** If `CONTEXT.md` doesn't answer a product question, stop and ask the human.

## Skills to use

Use these skills for the matching work. If one is not installed in your session, stop and tell the human instead of working without it.

| Work | Skills, in order |
| --- | --- |
| Planning a feature or the build | superpowers brainstorming, then its plan writing |
| Visual direction (once, before any screen) | taste skill |
| Designing, critiquing and polishing screens | impeccable |
| Building and checking UI | antislop (core, always), antislop-ui, antislop-layoutmobile, antislop-human (contrast, focus, states) |
| Any text a person reads: UI strings, explanations, viva, README, deck, video captions | humanizer, antislop-copywriting |

Rules for copy: plain words a Class 11 student understands, short sentences, no em dashes, no hype words, numbers with units. All copy lives in `packages/content`.

## Repo layout

npm workspaces monorepo. Packages export TypeScript source from `src/index.ts`; Vite compiles them for the app, so there is no package build step.

```
airlab/
├── CONTEXT.md                 shared: product truth
├── AGENTS.md                  shared: how to work
├── CLAUDE.md                  imports both
├── package.json               shared: workspaces, root scripts
├── tsconfig.base.json         shared: strict settings
├── docs/
│   ├── plan.md                shared: the build plan, ticked as tasks finish
│   ├── FINALE.md              shared: ideas parked for the finale
│   └── design.md              App: visual direction
│
├── packages/
│   ├── contracts/             SHARED: types and mocks only, no logic
│   │   └── src/
│   │       ├── index.ts
│   │       ├── run.ts         Sample, Calibration, RunResult, Mistake, MistakeId
│   │       ├── ai.ts          AiTier, Lang, TierReport, Explainer
│   │       ├── content.ts     VivaQuestion, StringKey
│   │       └── mocks.ts       mockSamples(), mockRunResult(), mockExplainer
│   │
│   ├── physics/               CORE: pure TypeScript, no DOM
│   │   ├── src/ (index.ts, period.ts, correction.ts, rules.ts, analyseRun.ts)
│   │   └── test/ (*.test.ts, fixtures/ from analysis)
│   │
│   ├── ai/                    CORE: browser only, no React
│   │   ├── src/ (index.ts, detectTier.ts, explainer.ts, models.ts, speech.ts)
│   │   └── playground/        tiny Vite page to test models and voices on the phone
│   │
│   └── content/               CORE: all copy, en / hi / te / ta
│       └── src/ (index.ts, en.ts, hi.ts, te.ts, ta.ts, templates.ts, viva.ts)
│
├── apps/
│   └── web/                   APP: the React PWA
│       ├── src/
│       │   ├── camera/        getUserMedia, frame loop, timestamps, wake lock
│       │   ├── tracking/      HSV threshold, centroid, calibration taps
│       │   ├── screens/       Setup, Live, Result, Viva, Record
│       │   ├── components/
│       │   ├── state/         run state, settings, IndexedDB
│       │   └── main.tsx
│       ├── public/            PWA manifest, icons
│       ├── android/           Capacitor Android project
│       └── vite.config.ts
│
└── analysis/                  CORE: Python reference
    ├── run_clips.py
    ├── labels.csv
    ├── clips/                 (git-ignored videos; share via Drive)
    └── results.csv
```

## Package APIs (the only things the App track imports)

```ts
// @airlab/physics
export function analyseRun(samples: Sample[], cal: Calibration): RunResult;

// @airlab/ai
export function detectTier(): Promise<TierReport>;          // WebGPU check + speed test, cached
export function createExplainer(tier: AiTier): Promise<Explainer>;
export function speak(text: string, lang: Lang): Promise<boolean>; // false if no voice

// @airlab/content
export function t(key: StringKey, lang?: Lang): string;
export function explanationTemplate(result: RunResult, lang: Lang): string;
export function vivaFor(mistake: MistakeId | 'none', lang: Lang): VivaQuestion[];
```

**Day-zero stubs:** in the first commit, every function above exists and returns mock data from `@airlab/contracts/mocks`. The App track builds every screen against the stubs; the Core track replaces stub bodies with real code without changing signatures. Neither track ever waits on the other.

## Shared contracts

```ts
// packages/contracts/src/run.ts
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
```

```ts
// packages/contracts/src/ai.ts
export type AiTier = 'full' | 'lite' | 'basic';
export type Lang = 'en' | 'hi' | 'te' | 'ta';

export type TierReport = {
  tier: AiTier;
  reason: string;           // e.g. "WebGPU missing", "speed test 5.2 tok/s"
  tokensPerSec?: number;
};

export interface Explainer {
  tier: AiTier;
  explain(result: RunResult, lang: Lang): Promise<string>; // must resolve, never throw
}
```

```ts
// packages/contracts/src/content.ts
export type VivaQuestion = {
  id: string;
  mistake: MistakeId | 'none';
  lang: Lang;
  question: string;
  options: [string, string, string];
  correct: 0 | 1 | 2;
  reason: string;           // one line, shown after answering
};
```

## Commands

```bash
npm install                          # from the root, installs all workspaces

# App track
npm run dev -w apps/web -- --host    # HTTPS dev server on the LAN, open on the phone
npm run build -w apps/web
npm run preview -w apps/web -- --host
cd apps/web && npx cap sync android && npx cap open android

# Core track
npm test -w packages/physics         # Vitest
npm run playground -w packages/ai -- --host   # model and voice test page on the phone
cd analysis && pip install -r requirements.txt && python run_clips.py

# Everyone, before merging
npm run typecheck                    # tsc across all workspaces
npm test                             # all workspaces
npm run lint
```

The camera and WebGPU need HTTPS. Dev servers use `@vitejs/plugin-basic-ssl`; accept the certificate warning on the phone once. Vercel deploys `apps/web` as a static site.

## Code conventions

- TypeScript `strict`. No `any` unless commented why.
- `packages/physics`: pure functions, no DOM, no globals. SI units inside (metres, seconds, radians); degrees only for display.
- `packages/ai`: no React; plain async functions. Every call has a timeout (default 8 s) and falls back to the template text.
- Name non-SI units in variable names: `theta0Deg`, `lengthCm`.
- No new dependency without a reason in the commit message. Prefer the platform: Canvas, Web Speech, IndexedDB.
- Mobile first: touch targets at least 48 px, readable at arm's length, works one-handed.
- No hard-coded copy in `apps/web`: every string comes from `@airlab/content`.

## Performance budgets

| What | Budget |
| --- | --- |
| Tracking per frame (320×240) | Under 10 ms on the OPPO K13 Turbo Pro |
| Frame rate during a run | 30 fps steady; log dropped frames |
| `analyseRun` after a run | Under 200 ms |
| App load (cached, offline) | Under 2 s |
| Lite tier explanation | First words in under 3 s |

## Testing

- `packages/physics/test/`: AGM at 5°, 10°, 45°, 60° against the `CONTEXT.md` table; period from a synthetic sine series; zero-crossing interpolation; each rule firing and not firing; rule order; fixture tests matching the Python output within 0.5% for g and exactly for the main mistake.
- `packages/ai`: `detectTier` falls back correctly with WebGPU mocked away; `explain` resolves with template text when the model is missing or times out.
- `packages/content`: every `StringKey` exists in `en`; every `MistakeId` has viva questions in all four languages.
- Before merging: `npm run typecheck`, `npm test`, `npm run build -w apps/web` all pass.

## Git workflow for two parallel accounts

- Branches: `app/<feature>` for Account A, `core/<feature>` for Account B, `contracts/<change>` for agreed contract changes.
- Merge to `main` at least twice a day: around 14:00 and 22:00. Pull `main` before starting each new task.
- Because folders don't overlap, merges should not conflict. The usual exception is `package-lock.json`: whoever merges second runs `npm install` and commits the new lockfile.
- Add dependencies inside your own workspace (`npm install <pkg> -w packages/ai`), never at the root, unless both agree.
- Commit messages start with the area: `physics: add AGM correction with tests`, `web: live screen overlay`.
- Never commit model files, video clips, `.env` files or signing keys.

## Definition of done (per task)

1. Matches `CONTEXT.md`; nothing extra.
2. Stays inside your track's folders.
3. Typecheck, tests and build pass.
4. Tried on the OPPO phone over HTTPS (App track), or in the AI playground on the phone (AI work).
5. Has a fallback if it depends on WebGPU, a model, a voice or the network.
6. Task ticked in `docs/plan.md`.

## What not to do

- Don't add a backend, login, cloud sync or analytics.
- Don't let the LLM produce numbers, causes or corrections.
- Don't change thresholds without rerunning `analysis/run_clips.py`.
- Don't use `Date.now()` for frame timing.
- Don't import from another package's internals; use its `src/index.ts`.
- Don't change `packages/contracts` without both humans agreeing.
- Don't start finale features (ArUco, hand tracking, second experiment, PDF export) before Dec 20, 18:00.
