import { useCallback, useState } from 'react';
import { CameraTest } from './screens/CameraTest';
import { Live } from './screens/Live';
import { Result } from './screens/Result';
import { Setup } from './screens/Setup';
import type { RecordedRun } from './state/run';
import { loadSettings, saveSettings } from './state/settings';
import type { Settings } from './state/settings';

type Screen =
  | { name: 'setup' }
  | { name: 'live'; settings: Settings }
  | { name: 'result'; run: RecordedRun };

export function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'setup' });
  const [saved, setSaved] = useState<Partial<Settings>>(loadSettings);

  const toSetup = useCallback(() => setScreen({ name: 'setup' }), []);
  const onRecorded = useCallback((run: RecordedRun) => setScreen({ name: 'result', run }), []);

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
    case 'result':
      return (
        <Result
          run={screen.run}
          onAgain={() => setScreen({ name: 'live', settings: screen.run.settings })}
          onSetup={toSetup}
        />
      );
  }
}
