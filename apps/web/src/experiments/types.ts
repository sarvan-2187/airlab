import type { ComponentType } from 'react';
import type { AgentHooks, ExperimentId, ExpRun, Lang } from '@airlab/contracts';

/** What the phone uses, shown on the Lab card. */
export type Sensor = 'camera' | 'mic' | 'readings' | 'practice';

/** One line of the fixed catalogue: everything the Lab home needs, even before the experiment exists. */
export type CatalogEntry = { id: ExperimentId; cls: 11 | 12; sensor: Sensor };

/** Props every experiment's App gets from the host. */
export type ExperimentAppProps = {
  lang: Lang;
  /** true with ?dev=1 */
  dev: boolean;
  /** A saved run to reopen from the Runs tab; absent for a new run. */
  run?: ExpRun;
  /** Back to the Lab home. */
  onExit(): void;
  onSettings(): void;
};

/** What an experiment's lazy chunk exports. */
export type ExperimentModule = {
  App: ComponentType<ExperimentAppProps>;
  hooks: AgentHooks<unknown>;
};

/**
 * An experiment registers itself with apps/web/src/experiments/<id>/def.ts,
 * exporting `def`. Keep def.ts tiny: the real code loads in load().
 */
export type ExperimentDef = {
  id: ExperimentId;
  /** false: Coming soon on the Lab home, unless ?dev=1. Set true only after the ship gate. */
  ready: boolean;
  /** The pendulum and spring keep their own screens (Setup, Live, Result). */
  builtin?: 'pendulum' | 'spring';
  load?: () => Promise<ExperimentModule>;
};

/** A card on the Lab home. */
export type LabCard = CatalogEntry & { status: 'ready' | 'dev' | 'soon'; openable: boolean };
