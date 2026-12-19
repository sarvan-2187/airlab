# Experiment platform: design

Dec 19. Screens approved (Gate A): https://claude.ai/artifact/4pVHiKZAVEdL1Cw6AWzYqn. Audit: `audit.md`.
Brainstormed by hand following the superpowers brainstorming steps (the skill is not installed in this session).

## Goal

After this lands, a new experiment is a set of folders that registers itself. Nobody edits `App.tsx`, `Setup.tsx`, `Live.tsx` or `Result.tsx` to add one, and three people can add experiments in parallel without merge conflicts.

## Questions settled

| Question | Options | Choice and why |
| --- | --- | --- |
| How does an experiment register? | (a) one shared `registry.ts` everyone edits; (b) a fixed catalogue plus auto-discovery | **(b)**. `catalog.ts` lists all ten now (title, class, icon, sensor), so it never changes. Each experiment adds `apps/web/src/experiments/<id>/def.ts`; `import.meta.glob` finds it. No shared file to fight over. |
| Who drives an experiment's screens? | (a) App.tsx routes each step; (b) the experiment owns its flow | **(b)**. App knows one route, `{ name: 'exp', id }`. The experiment's lazy `App` component runs Setup → Capture → Result → Viva → Record itself, built from shared blocks. |
| Move the pendulum and spring now? | (a) full move, delete all branches; (b) register as built-ins, keep their screens | **(b)**. 17 branches sit in the 985-line `Live.tsx`, which no new experiment needs. A full move risks the working demo the day before the freeze. The spring and pendulum are listed from the registry and open their current Setup; the full move is a finale task. |
| Where do an experiment's physics and copy live? | (a) re-exported from each package's `index.ts`; (b) a subpath per experiment | **(b)**. `@airlab/physics/experiments/<id>` and `@airlab/content/experiments/<id>`, declared in each package's `exports`. Still a public entry (AGENTS.md rule), no shared index to edit, and the code only enters that experiment's lazy chunk. |
| String keys for new experiments | (a) add to `StringKey` (contract change each time); (b) each experiment's own key set | **(b)**, as `SpringKey` already does. Lab home copy gets its own `LabKey` in `packages/content/src/lab.ts`. |
| Run storage | (a) widen the pendulum store; (b) a second IndexedDB store | **(b)**. New store `expRuns` in the same database (version 2). The pendulum store is untouched, so saved runs keep loading. |
| Hidden experiments | | `def.ready === false` shows "Coming soon"; `?dev=1` shows "In progress" and opens it. Runs from hidden experiments are hidden too. |

## Contracts (needs both humans' yes)

New file `packages/contracts/src/experiment.ts`, additive only:

```ts
export type ExperimentId =
  | 'pendulum' | 'spring' | 'sonometer' | 'ohms-law' | 'resonance-tube'
  | 'viscosity' | 'tangent-galvanometer' | 'emi' | 'vernier' | 'screw-gauge';

/** Any experiment's mistake. Each experiment exports its own id union. */
export type ExpMistake<Id extends string = string> = { id: Id; severity: 'warn' | 'strong'; value: number };

/** One saved run of a registered experiment (not the pendulum, which keeps its own store). */
export type ExpRun<R = unknown> = {
  id: string; experiment: ExperimentId; savedAt: string; demo: boolean; lang: Lang;
  headline: string;        // e.g. "f × l = 98.6 Hz m", shown in Runs
  mainMistake?: string;    // id of the first rule that fired
  inputs: Record<string, number | string>;
  result: R;               // the experiment's own result object
  interpretation: string;
};

/** What the chat and agent read. Pure data, every number from physics. */
export type Fact = { key: string; label: string; value: number; unit: string; digits: number };
export type NextStep = { id: string; text: string };
export type TheoryCard = { id: string; title: string; body: string };
export type ApparatusItem = { name: string; home?: string };
export interface AgentHooks<R> {
  facts(result: R, lang: Lang): Fact[];
  nextSteps(result: R, lang: Lang): NextStep[];
  theory(lang: Lang): TheoryCard[];
  apparatus(lang: Lang): ApparatusItem[];
}
```

One change to an existing type: `VivaQuestion.mistake` widens from `MistakeId | 'none'` to `string`, so other experiments' banks fit without casts. Widening breaks nothing that reads it.

## Web app

```
apps/web/src/experiments/
  catalog.ts          all ten: id, class, icon, sensor, title and line keys
  types.ts            ExperimentDef, ExperimentModule, ExperimentAppProps
  registry.ts         catalog + import.meta.glob('./*/def.ts'); visible(dev), find(id)
  ExperimentHost.tsx  lazy-loads a module's App inside Suspense, with an error card
  LabHome.tsx         the approved Lab home
  pendulum/def.ts     builtin: 'pendulum', ready: true
  spring/def.ts       builtin: 'spring', ready: true
apps/web/src/state/expRuns.ts   saveExpRun, listExpRuns, getExpRun (IndexedDB store expRuns)
```

```ts
type ExperimentDef = {
  id: ExperimentId;
  ready: boolean;                       // false: Coming soon, unless ?dev=1
  builtin?: 'pendulum' | 'spring';      // opens the existing Setup
  load?: () => Promise<ExperimentModule>;
};
type ExperimentModule = { App: ComponentType<ExperimentAppProps>; hooks: AgentHooks<unknown> };
type ExperimentAppProps = { lang: Lang; dev: boolean; run?: ExpRun; onExit(): void; onSettings(): void };
```

App.tsx changes, once and for all:
- new first screen `home` (Lab home); the Lab tab goes there;
- `setup` takes the chosen built-in (`pendulum` or `spring`); `Setup.tsx` drops its two radio cards and gains a header with Back, as approved;
- one new screen `{ name: 'exp', id, run? }` rendering `ExperimentHost`;
- `?demo=wide|careful` still opens the pendulum demo; `?dev=1` is read once.

Runs tab: pendulum and spring rows as now, plus rows from `expRuns` for visible experiments (headline, experiment name, time, main mistake). Tapping one opens `{ name: 'exp', id, run }`. Graph tab: unchanged (L–T² and T²–m); new experiments draw their graphs in their own Result.

## Shared blocks (built now, because S-1 and R-1 need them)

| Block | Path | For |
| --- | --- | --- |
| `ExpScreen` (top bar, title, step strip, band) | `components/exp/ExpScreen.tsx` | every experiment |
| `ResultHero` (number, unit, ± and the % gap) | `components/exp/ResultHero.tsx` | every Result |
| `MistakeCard` (title, figure, fix, read aloud) | `components/exp/MistakeCard.tsx` | every Result |
| `WorkingSteps` (lab manual layout, Simple and Detailed) | `components/exp/WorkingSteps.tsx` | every Result |
| `PlayWorking` gains `poses?: number[]` and works with no samples (opens on pose 1 with the title) | `components/PlayWorking.tsx` | reel for every experiment |
| `VivaRunner` (any `VivaQuestion[]`) | `components/exp/VivaRunner.tsx` | every Viva |
| `RecordPage` (aim, apparatus, formula, table, working, result, precautions, errors, interpretation, print) | `components/exp/RecordPage.tsx` | every Record |
| `ReadingsTable` (typed rows, units, ranges, add and delete) | `components/exp/ReadingsTable.tsx` | Ohm's law, vernier, screw gauge, sonometer lengths |
| `useAudioInput` (mic with the three filters off, AudioContext clock, level) | `sensors/audioInput.ts` | sonometer, resonance tube |
| `useCameraFrames` (back camera or a demo stream, 320×240 frames with media time, wake lock) | `sensors/cameraFrames.ts` | viscosity, needle experiments |
| `useTapPoints` (tap points on the preview in frame pixels) | `sensors/tapPoints.ts` | viscosity scale, needle pivot and tip |

Not built now: the motion service (no experiment in the plan uses it before the finale; noted in `docs/FINALE.md`). The needle reader stays Rohith's (R-2).

## Agent hooks

`AgentHooks` for the pendulum and spring live in `packages/content/src/experiments/<id>/agent.ts`, reading the existing result types. English now; the other four languages follow in Prompt 1 (the chat), marked in code. A new experiment's hooks ship with it.

## Scaffold

`npm run new-experiment <id>` (a Node script, no dependency) creates, for an id in the catalogue:
- `packages/physics/src/experiments/<id>/index.ts` (typed `analyse` stub) and `packages/physics/test/experiments/<id>/<id>.test.ts` (`it.todo` placeholders, so `main` stays green);
- `packages/content/src/experiments/<id>/index.ts` (key set, `t`, viva bank stub, `// NEEDS NATIVE REVIEW`);
- `apps/web/src/experiments/<id>/def.ts` (`ready: false`), `App.tsx` (Setup → Capture → Result → Viva → Record with the shared blocks, demo toggle), `demo.ts` stub.
It refuses an id not in the catalogue or one that already exists.

## Done when

- typecheck, lint, all tests and the build pass;
- the 24 baseline screenshots match, except the Lab home and the pendulum and spring Setup (changed by design, Gate A);
- a scaffolded experiment builds, shows as "Coming soon", opens with `?dev=1`, and saves a run that appears in Runs (then deleted);
- the main bundle grows by under 10 KB gzipped;
- `docs/experiment-platform.md`, CONTEXT.md §5, AGENTS.md ownership and `docs/plan.md` updated;
- contracts agreed by both humans before the merge.
