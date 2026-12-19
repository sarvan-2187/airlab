import { Component, Suspense, createElement, lazy } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { labT } from '@airlab/content';
import type { ExperimentId, ExpRun, Lang } from '@airlab/contracts';
import { allDefs } from './registry';
import type { ExperimentAppProps } from './types';

// One lazy component per experiment, made once at start (nothing loads until
// it renders), so React keeps its state between renders.
const APPS = new Map<ExperimentId, ComponentType<ExperimentAppProps>>();
for (const def of allDefs()) {
  const load = def.load;
  if (load) APPS.set(def.id, lazy(() => load().then((m) => ({ default: m.App }))));
}

function Problem({ text, onExit }: { text: string; onExit(): void }) {
  return (
    <main className="lab exp-problem">
      <p role="alert">{text}</p>
      <button type="button" className="btn btn-primary" onClick={onExit}>
        {labT('lab.back')}
      </button>
    </main>
  );
}

class Guard extends Component<{ onExit(): void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? <Problem text={labT('lab.loadError')} onExit={this.props.onExit} /> : this.props.children;
  }
}

type Props = { id: ExperimentId; lang: Lang; dev: boolean; saved?: ExpRun; onExit(): void; onSettings(): void };

/** Opens a registered experiment's own screens, loaded in its own chunk. */
export function ExperimentHost({ id, lang, dev, saved, onExit, onSettings }: Props) {
  if (!APPS.has(id)) return <Problem text={labT('lab.loadError')} onExit={onExit} />;
  return (
    <Guard onExit={onExit}>
      <Suspense fallback={<main className="lab exp-problem" aria-busy="true"><p>{labT('lab.loading')}</p></main>}>
        <ExperimentApp id={id} lang={lang} dev={dev} run={saved} onExit={onExit} onSettings={onSettings} />
      </Suspense>
    </Guard>
  );
}

function ExperimentApp({ id, ...props }: ExperimentAppProps & { id: ExperimentId }) {
  // createElement, not JSX: the component comes from the start-up map, not from this render.
  const app = APPS.get(id);
  return app ? createElement(app, props) : null;
}
