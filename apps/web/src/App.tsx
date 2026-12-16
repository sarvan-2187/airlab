import { useCallback, useState } from 'react';
import { analyseRun } from '@airlab/physics';
import type { RunResult } from '@airlab/contracts';
import { CameraTest } from './screens/CameraTest';
import { Live } from './screens/Live';
import { Record } from './screens/Record';
import { Result } from './screens/Result';
import { Setup } from './screens/Setup';
import { Viva } from './screens/Viva';
import type { RecordedRun } from './state/run';
import { loadSettings, saveSettings } from './state/settings';
import type { Settings } from './state/settings';

type Analysed = { run: RecordedRun; result: RunResult };

type Screen =
  | { name: 'setup' }
  | { name: 'live'; settings: Settings }
  | ({ name: 'result' } & Analysed)
  | ({ name: 'viva' } & Analysed)
  | ({ name: 'record' } & Analysed);

export function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'setup' });
  const [saved, setSaved] = useState<Partial<Settings>>(loadSettings);

  const toSetup = useCallback(() => setScreen({ name: 'setup' }), []);
  const onRecorded = useCallback(
    (run: RecordedRun) => setScreen({ name: 'result', run, result: analyseRun(run.samples, run.calibration) }),
    [],
  );
  const vivaDone = useCallback(() => setScreen((s) => (s.name === 'viva' ? { ...s, name: 'record' } : s)), []);

  // The camera test page stays as a developer check (docs/plan.md risk table).
  if (window.location.pathname.replace(/\/+$/, '') === '/camera-test') return <CameraTest />;

  switch (screen.name) {
    case 'setup':
      return (
        <Setup
          initial={saved}
          onContinue={(settings) => {
            saveSettings(settings);
            setSaved(settings);
            setScreen({ name: 'live', settings });
          }}
        />
      );
    case 'live':
      return <Live settings={screen.settings} onRecorded={onRecorded} onBack={toSetup} />;
    case 'result': {
      const { run, result } = screen;
      return (
        <Result
          run={run}
          result={result}
          onViva={() => setScreen({ name: 'viva', run, result })}
          onRecord={() => setScreen({ name: 'record', run, result })}
          onAgain={() => setScreen({ name: 'live', settings: run.settings })}
          onSetup={toSetup}
        />
      );
    }
    case 'viva': {
      const { run, result } = screen;
      return (
        <Viva
          lang={run.settings.lang}
          mistake={result.mistakes[0]?.id ?? 'none'}
          onDone={vivaDone}
          onBack={() => setScreen({ name: 'result', run, result })}
        />
      );
    }
    case 'record': {
      const { run, result } = screen;
      return (
        <Record
          run={run}
          result={result}
          onBack={() => setScreen({ name: 'result', run, result })}
          onAgain={() => setScreen({ name: 'live', settings: run.settings })}
        />
      );
    }
  }
}
