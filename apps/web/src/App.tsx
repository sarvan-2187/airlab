import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { WIDE_RELEASE_DEG, analyseRun, analyseSpring } from '@airlab/physics';
import type { SpringResult as SpringRun } from '@airlab/physics';
import { detectTier } from '@airlab/ai';
import type { RunResult } from '@airlab/contracts';
import { CameraTest } from './screens/CameraTest';
import { Live } from './screens/Live';
import { Record } from './screens/Record';
import { Result } from './screens/Result';
import { Settings as SettingsScreen } from './screens/Settings';
import { Setup } from './screens/Setup';
import { SpringResult } from './screens/SpringResult';
import { LengthGraph } from './screens/LengthGraph';
import { Viva } from './screens/Viva';
import { TabBar } from './components/TabBar';
import type { Tab } from './components/TabBar';
import { DEMO_LENGTH_M, DEMO_RELEASE_DEG } from './camera/demoPendulum';
import { loadAiPref, saveAiPref } from './state/ai';
import { clearDecline } from './state/aiDownload';
import type { AiPref } from './state/ai';
import { newRunId, saveRun } from './state/db';
import type { RecordedRun } from './state/run';
import { loadSettings, saveSettings } from './state/settings';
import { countsForSpringGraph, saveSpringRun } from './state/springRuns';
import { matchBrowserBars } from './state/theme';
import type { Settings } from './state/settings';

/** The run before this one, when the student pressed Swing again: for the before and after card. */
type Previous = { run: RecordedRun; result: RunResult };
type Analysed = { runId: string; run: RecordedRun; result: RunResult; previous?: Previous };

type MainScreen =
  | { name: 'setup' }
  | { name: 'graph' }
  | { name: 'live'; settings: Settings; video?: File }
  | ({ name: 'result' } & Analysed)
  | ({ name: 'viva' } & Analysed)
  | ({ name: 'record' } & Analysed)
  | { name: 'springResult'; run: RecordedRun; spring: SpringRun; toRecord?: boolean }
  | { name: 'springViva'; run: RecordedRun; spring: SpringRun };

type Screen = MainScreen | { name: 'settings'; from: MainScreen };

/** A judge's link straight into the demo: /?demo=wide or /?demo=careful. */
function firstScreen(saved: Partial<Settings>): MainScreen {
  const demo = new URLSearchParams(window.location.search).get('demo');
  if (demo === 'wide' || demo === 'careful') {
    return { name: 'live', settings: { lengthM: DEMO_LENGTH_M, lang: saved.lang ?? 'en', demo } };
  }
  return { name: 'setup' };
}

export function App() {
  const [saved, setSaved] = useState<Partial<Settings>>(loadSettings);
  const [screen, setScreen] = useState<Screen>(() => firstScreen(saved));
  const [aiPref, setAiPref] = useState<AiPref>(loadAiPref);
  /** The latest analysed run, so the bottom bar can reach its result, viva and record. */
  const [latest, setLatest] = useState<Analysed | null>(null);
  /** The latest spring run, and whether it came after the latest pendulum run: the tabs open whichever is newer. */
  const [latestSpring, setLatestSpring] = useState<{ run: RecordedRun; spring: SpringRun } | null>(null);
  const [springNewer, setSpringNewer] = useState(false);

  // CONTEXT.md section 9: the phone check runs on first launch and is cached.
  // Skipped when the student chose Basic, so no model is downloaded.
  useEffect(() => {
    if (loadAiPref() !== 'basic') detectTier().catch(() => undefined);
  }, []);

  // The phone's status bar takes the colour at the top of the open screen.
  useEffect(() => {
    matchBrowserBars();
    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    dark.addEventListener('change', matchBrowserBars);
    return () => dark.removeEventListener('change', matchBrowserBars);
  }, [screen.name]);

  // Each screen opens at its top, not where the last one was scrolled to.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [screen.name]);

  // Set by Swing again; cleared when the student goes back to Setup.
  const againFrom = useRef<Previous | null>(null);
  const toSetup = useCallback(() => {
    againFrom.current = null;
    setScreen({ name: 'setup' });
  }, []);
  const swingAgain = useCallback((a: Analysed) => {
    againFrom.current = { run: a.run, result: a.result };
    // In the demo the student "fixes" the release: a wide run is followed by a careful one.
    const { settings } = a.run;
    const wide = settings.demo !== undefined && (settings.demoDeg ?? DEMO_RELEASE_DEG[settings.demo]) > WIDE_RELEASE_DEG;
    setScreen({ name: 'live', settings: wide ? { ...settings, demo: 'careful', demoDeg: DEMO_RELEASE_DEG.careful } : settings });
  }, []);
  const onRecorded = useCallback((run: RecordedRun) => {
    if (run.settings.experiment === 'spring') {
      // Not saved with the pendulum runs: the L-T² graph and the run list read those as pendulum runs.
      const spring = analyseSpring(run.samples, {
        pivot: run.calibration.pivot,
        massKg: (run.settings.massG ?? 200) / 1000,
        springMassKg: (run.settings.springMassG ?? 0) / 1000,
      });
      if (countsForSpringGraph(spring, Boolean(run.settings.demo))) {
        saveSpringRun({ id: newRunId(), savedAt: new Date().toISOString(), massKg: spring.massKg, periodS: spring.periodS });
      }
      setScreen({ name: 'springResult', run, spring });
      setLatestSpring({ run, spring });
      setSpringNewer(true);
      return;
    }
    const result = analyseRun(run.samples, run.calibration);
    const runId = newRunId();
    const previous = againFrom.current ?? undefined;
    setScreen({ name: 'result', runId, run, result, previous });
    setLatest({ runId, run, result, previous });
    setSpringNewer(false);
    // Saved in the background; if storage is blocked or full the run still shows.
    saveRun({ id: runId, savedAt: new Date().toISOString(), run, result, interpretation: '' }).catch(() => undefined);
  }, []);
  const vivaDone = useCallback(() => setScreen((s) => (s.name === 'viva' ? { ...s, name: 'record' } : s)), []);
  const openSettings = useCallback(() => setScreen((s) => (s.name === 'settings' ? s : { name: 'settings', from: s })), []);

  // The camera test page stays as a developer check (docs/plan.md risk table).
  if (window.location.pathname.replace(/\/+$/, '') === '/camera-test') return <CameraTest />;

  const main = screen.name === 'settings' ? screen.from : screen;
  const lang =
    main.name === 'live' ? main.settings.lang : 'run' in main ? main.run.settings.lang : (saved.lang ?? 'en');
  const active: Tab =
    main.name === 'setup' || main.name === 'live' || main.name === 'graph'
      ? 'lab'
      : main.name === 'springResult'
        ? main.toRecord
          ? 'record'
          : 'runs'
        : main.name === 'result'
          ? 'runs'
        : main.name === 'springViva'
          ? 'viva'
          : main.name;
  const pickTab = (tab: Tab) => {
    if (tab === 'lab') return toSetup();
    // On a spring screen, or the spring run is the newest: the tabs open the spring run. Its record sits on its result screen.
    const onSpring = main.name === 'springResult' || main.name === 'springViva';
    const onPendulum = 'result' in main;
    if (latestSpring && (onSpring || (springNewer && !onPendulum))) {
      const s = onSpring ? { run: main.run, spring: main.spring } : latestSpring;
      if (tab === 'viva') setScreen({ name: 'springViva', ...s });
      else setScreen({ name: 'springResult', ...s, toRecord: tab === 'record' });
      return;
    }
    // The tab shows the run on screen, else the latest one.
    let a: Analysed | null = latest;
    if ('run' in main && 'result' in main) {
      const { name: _n, ...rest } = main;
      a = rest;
    }
    if (!a) return;
    if (tab === 'runs') setScreen({ name: 'result', ...a });
    else if (tab === 'viva') setScreen({ name: 'viva', ...a });
    else setScreen({ name: 'record', ...a });
  };

  return (
    <>
      {renderScreen()}
      <TabBar lang={lang} active={active} hasRun={latest !== null || latestSpring !== null} clear={screen.name === 'live'} onPick={pickTab} />
    </>
  );

  function renderScreen() {
  switch (screen.name) {
    case 'settings':
      return (
        <SettingsScreen
          lang={screen.from.name === 'live' ? screen.from.settings.lang : 'run' in screen.from ? screen.from.run.settings.lang : (saved.lang ?? 'en')}
          pref={aiPref}
          onChange={(p) => {
            saveAiPref(p);
            if (p !== 'basic') clearDecline();
            setAiPref(p);
          }}
          onLang={(l) => {
            // Saved as the default, and applied to the run on screen, so its viva and record switch too.
            const next = { lengthM: 1, ...saved, lang: l };
            saveSettings(next);
            setSaved(next);
            const from = screen.from;
            const moved: MainScreen =
              from.name === 'live'
                ? { ...from, settings: { ...from.settings, lang: l } }
                : 'run' in from
                  ? { ...from, run: { ...from.run, settings: { ...from.run.settings, lang: l } } }
                  : from;
            setScreen({ name: 'settings', from: moved });
          }}
          onBack={() => setScreen(screen.from)}
        />
      );
    case 'graph':
      return <LengthGraph lang={saved.lang ?? 'en'} onBack={toSetup} />;
    case 'setup':
      return (
        <Setup
          initial={saved}
          aiPref={aiPref}
          onSettings={openSettings}
          onGraph={() => setScreen({ name: 'graph' })}
          onContinue={(settings, video) => {
            if (!settings.demo) {
              saveSettings(settings);
              setSaved(settings);
            }
            setScreen({ name: 'live', settings, video });
          }}
        />
      );
    case 'live':
      return <Live settings={screen.settings} video={screen.video} onRecorded={onRecorded} onBack={toSetup} />;
    case 'result': {
      const { name: _name, ...a } = screen;
      return (
        <Result
          runId={a.runId}
          run={a.run}
          result={a.result}
          previous={a.previous}
          aiPref={aiPref}
          onSettings={openSettings}
          onGraph={() => setScreen({ name: 'graph' })}
          onViva={() => setScreen({ name: 'viva', ...a })}
          onAgain={() => swingAgain(a)}
          onSetup={toSetup}
        />
      );
    }
    case 'viva': {
      const { name: _name, ...a } = screen;
      return (
        <Viva
          lang={a.run.settings.lang}
          mistake={a.result.mistakes[0]?.id ?? 'none'}
          onDone={vivaDone}
          onBack={() => setScreen({ name: 'result', ...a })}
        />
      );
    }
    case 'springResult':
      return (
        <SpringResult
          run={screen.run}
          result={screen.spring}
          onViva={() => setScreen({ name: 'springViva', run: screen.run, spring: screen.spring })}
          onAgain={() => setScreen({ name: 'live', settings: screen.run.settings })}
          onSetup={toSetup}
          toRecord={screen.toRecord}
        />
      );
    case 'springViva':
      return (
        <Viva
          lang={screen.run.settings.lang}
          mistake="none"
          spring={screen.spring.mistakes[0]?.id ?? 'none'}
          onDone={() => setScreen({ name: 'springResult', run: screen.run, spring: screen.spring, toRecord: true })}
          onBack={() => setScreen({ ...screen, name: 'springResult' })}
        />
      );
    case 'record': {
      const { name: _name, ...a } = screen;
      return (
        <Record
          runId={a.runId}
          run={a.run}
          result={a.result}
          onBack={() => setScreen({ name: 'result', ...a })}
          onAgain={() => swingAgain(a)}
        />
      );
    }
  }
  }
}
