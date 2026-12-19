import { Component, Suspense, lazy } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { labT } from '@airlab/content';
import type { ExperimentId, ExpRun, Lang } from '@airlab/contracts';
import { find } from './registry';
import type { ExperimentAppProps } from './types';

// One lazy component per experiment, made once, so React keeps its state between renders.
const cache = new Map<ExperimentId, ComponentType<ExperimentAppProps>>();
function lazyApp(id: ExperimentId): ComponentType<ExperimentAppProps> | null {
  const def = find(id);
  if (!def?.load) return null;
  let app = cache.get(id);
  if (!app) {
    const load = def.load;
    app = lazy(() => load().then((m) => ({ default: m.App })));
    cache.set(id, app);
  }
  return app;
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
  const App = lazyApp(id);
  if (!App) return <Problem text={labT('lab.loadError')} onExit={onExit} />;
  return (
    <Guard onExit={onExit}>
      <Suspense fallback={<main className="lab exp-problem" aria-busy="true"><p>{labT('lab.loading')}</p></main>}>
        <App lang={lang} dev={dev} run={saved} onExit={onExit} onSettings={onSettings} />
      </Suspense>
    </Guard>
  );
}
