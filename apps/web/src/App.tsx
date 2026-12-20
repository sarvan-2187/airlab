import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { WIDE_RELEASE_DEG, analyseRun, analyseSpring } from '@airlab/physics';
import type { SpringResult as SpringRun } from '@airlab/physics';
import { detectTier } from '@airlab/ai';
import type { AskAction, AskContext } from '@airlab/ai';
import type { ExperimentId, ExpRun, RunResult } from '@airlab/contracts';
import { Welcome } from './screens/Welcome';
import { finishWelcome, showWelcome } from './state/welcome';
import { CameraTest } from './screens/CameraTest';
import { Live } from './screens/Live';
import { Record } from './screens/Record';
import { Result } from './screens/Result';
import { Settings as SettingsScreen } from './screens/Settings';
import { Setup } from './screens/Setup';
import { SpringResult } from './screens/SpringResult';
import { LengthGraph } from './screens/LengthGraph';
import { Runs } from './screens/Runs';
import type { SpringRunRow } from './screens/Runs';
import { Viva } from './screens/Viva';
import { ExperimentHost } from './experiments/ExperimentHost';
import { LabHome } from './experiments/LabHome';
import { DEV, find } from './experiments/registry';
import { UndoBar } from './components/ask/UndoBar';
import { useLastRun } from './components/exp/LastRunCard';
import { TabBar } from './components/TabBar';
import type { Tab } from './components/TabBar';
import type { Step } from './components/StepStrip';
import { DEMO_LENGTH_M, DEMO_RELEASE_DEG } from './camera/demoPendulum';
import { loadAiPref, saveAiPref } from './state/ai';
import { clearDecline } from './state/aiDownload';
import type { AiPref } from './state/ai';
import { newRunId, saveRun } from './state/db';
import type { RecordedRun } from './state/run';
import { DEFAULT_MASS_G, loadSettings, saveSettings } from './state/settings';
import { countsForSpringGraph, saveSpringRun } from './state/springRuns';
import { matchBrowserBars } from './state/theme';
import type { Experiment, Settings } from './state/settings';

// The chat and its phrase lists load on the first tap of Ask, not with the app.
const AskSheet = lazy(() => import('./components/ask/AskSheet').then((m) => ({ default: m.AskSheet })));

/** The run before this one, when the student pressed Swing again: for the before and after card. */
type Previous = { run: RecordedRun; result: RunResult };
type Analysed = { runId: string; run: RecordedRun; result: RunResult; previous?: Previous };

type MainScreen =
  | { name: 'home' }
  | { name: 'setup'; experiment: Experiment }
  | { name: 'exp'; id: ExperimentId; saved?: ExpRun }
  | { name: 'runs' }
  | { name: 'graph'; which?: 'pendulum' | 'spring' }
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
  return { name: 'home' };
}

export function App() {
  const [saved, setSaved] = useState<Partial<Settings>>(loadSettings);
  const [screen, setScreen] = useState<Screen>(() => firstScreen(saved));
  const [welcoming, setWelcoming] = useState(() => showWelcome(window.location.search));
  const [aiPref, setAiPref] = useState<AiPref>(loadAiPref);
  /** Spring runs are not stored as full runs, so the Runs list keeps this visit's ones here. */
  const [springRuns, setSpringRuns] = useState<SpringRunRow[]>([]);
  // Ask AirLab: the sheet, the newest pendulum run this visit, which experiment ran last, and Undo.
  const [askOpen, setAskOpen] = useState(false);
  const [askLoaded, setAskLoaded] = useState(false);
  const [undo, setUndo] = useState<{ text: string; prev: Screen } | null>(null);
  const storedLast = useLastRun();
  const [recentPendulum, setRecentPendulum] = useState<Analysed | null>(null);
  const [latestKind, setLatestKind] = useState<'pendulum' | 'spring' | undefined>(undefined);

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
  }, [screen.name, welcoming]);

  // Each screen opens at its top, not where the last one was scrolled to.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [screen.name, welcoming]);

  // Set by Swing again; cleared when the student goes back to Setup.
  const againFrom = useRef<Previous | null>(null);
  const toSetup = useCallback((experiment: Experiment = 'pendulum') => {
    againFrom.current = null;
    setScreen({ name: 'setup', experiment });
  }, []);
  const toHome = useCallback(() => {
    againFrom.current = null;
    setScreen({ name: 'home' });
  }, []);
  /** A card on the Lab home: the built-ins open their Setup, the rest their own screens. */
  const openExperiment = useCallback(
    (id: ExperimentId) => {
      const def = find(id);
      if (def?.builtin) toSetup(def.builtin);
      else setScreen({ name: 'exp', id });
    },
    [toSetup],
  );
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
      setSpringRuns((rows) => [{ run, spring, at: new Date() }, ...rows]);
      setLatestKind('spring');
      return;
    }
    const result = analyseRun(run.samples, run.calibration);
    const runId = newRunId();
    const previous = againFrom.current ?? undefined;
    setScreen({ name: 'result', runId, run, result, previous });
    setRecentPendulum({ runId, run, result });
    setLatestKind('pendulum');
    // Saved in the background; if storage is blocked or full the run still shows.
    saveRun({ id: runId, savedAt: new Date().toISOString(), run, result, interpretation: '' }).catch(() => undefined);
  }, []);
  const clearUndo = useCallback(() => setUndo(null), []);
  const vivaDone = useCallback(() => setScreen((s) => (s.name === 'viva' ? { ...s, name: 'record' } : s)), []);
  const openSettings = useCallback(() => setScreen((s) => (s.name === 'settings' ? s : { name: 'settings', from: s })), []);

  // The camera test page stays as a developer check (docs/plan.md risk table).
  if (window.location.pathname.replace(/\/+$/, '') === '/camera-test') return <CameraTest />;

  const main = screen.name === 'settings' ? screen.from : screen;
  const lang =
    main.name === 'live' ? main.settings.lang : 'run' in main ? main.run.settings.lang : (saved.lang ?? 'en');
  function changeLanguage(language: Settings['lang']) {
    const next = { lengthM: 1, ...saved, lang: language };
    saveSettings(next);
    setSaved(next);
    if (screen.name !== 'settings') return;
    // Apply it to the run on screen as well, so its viva and record switch too.
    const from = screen.from;
    if (from.name === 'live') {
      setScreen({ name: 'settings', from: { ...from, settings: { ...from.settings, lang: language } } });
    } else if ('run' in from) {
      setScreen({ name: 'settings', from: { ...from, run: { ...from.run, settings: { ...from.run.settings, lang: language } } } });
    }
  }

  if (welcoming) {
    return <Welcome lang={lang} replay={screen.name === 'settings'} onExit={language => {
      if (language) changeLanguage(language);
      if (screen.name === 'home') finishWelcome();
      const url = new URL(window.location.href);
      if (url.searchParams.get('welcome') === '1') {
        url.searchParams.delete('welcome');
        window.history.replaceState(window.history.state, '', url);
      }
      setWelcoming(false);
    }} />;
  }
  const active: Tab =
    main.name === 'home' || main.name === 'setup' || main.name === 'live' || main.name === 'exp' ? 'lab' : main.name === 'graph' ? 'graph' : 'runs';
  const pickTab = (tab: Tab) => {
    if (tab === 'lab') return toHome();
    setScreen(tab === 'runs' ? { name: 'runs' } : { name: 'graph' });
  };
  // What Ask AirLab knows: the run on screen first, else the newest run of each experiment.
  const onScreenPendulum: Analysed | null =
    main.name === 'result' || main.name === 'viva' || main.name === 'record'
      ? { runId: main.runId, run: main.run, result: main.result, previous: main.previous }
      : null;
  const onScreenSpring = main.name === 'springResult' || main.name === 'springViva' ? { run: main.run, spring: main.spring } : null;
  const pendulumRun: Analysed | null =
    onScreenPendulum ?? recentPendulum ?? (storedLast ? { runId: storedLast.id, run: storedLast.run, result: storedLast.result } : null);
  const springRun = onScreenSpring ?? springRuns[0] ?? null;
  const askContext: AskContext = {
    lang,
    focus: onScreenSpring || (main.name === 'setup' && main.experiment === 'spring') ? 'spring' : onScreenPendulum || main.name === 'setup' ? 'pendulum' : undefined,
    pendulum: pendulumRun ? { result: pendulumRun.result, demo: pendulumRun.run.settings.demo !== undefined } : undefined,
    spring: springRun ? { result: springRun.spring, demo: springRun.run.settings.demo !== undefined } : undefined,
    latest: latestKind ?? (pendulumRun ? 'pendulum' : undefined),
  };
  /** Ask AirLab opens a screen; the student can undo it from the bar. */
  const doAsk = (action: AskAction) => {
    const target = askTarget(action);
    if (!target) return;
    setUndo({ text: action.done, prev: screen });
    setAskOpen(false);
    setScreen(target);
  };
  function askTarget(a: AskAction): MainScreen | null {
    if (a.kind === 'demo') {
      againFrom.current = null;
      return a.experiment === 'spring'
        ? { name: 'live', settings: { lengthM: 1, lang, experiment: 'spring', massG: DEFAULT_MASS_G, springMassG: 0, demo: 'careful' } }
        : { name: 'live', settings: { lengthM: DEMO_LENGTH_M, lang, demo: 'wide', demoDeg: DEMO_RELEASE_DEG.wide } };
    }
    if (a.experiment === 'pendulum') {
      if (!pendulumRun) return null;
      return a.kind === 'viva' ? { name: 'viva', ...pendulumRun } : { name: 'record', ...pendulumRun };
    }
    if (!springRun) return null;
    return a.kind === 'viva'
      ? { name: 'springViva', run: springRun.run, spring: springRun.spring }
      : { name: 'springResult', run: springRun.run, spring: springRun.spring, toRecord: true };
  }
  const openAsk = () => {
    setAskLoaded(true);
    setAskOpen(true);
  };

  /** The step strip inside a pendulum run: Result, Viva, Record. */
  const stepTo = (a: Analysed) => (step: Step) =>
    setScreen(step === 'result' ? { name: 'result', ...a } : step === 'viva' ? { name: 'viva', ...a } : { name: 'record', ...a });

  return (
    <>
      {renderScreen()}
      <TabBar lang={lang} active={active} clear={screen.name === 'live'} onPick={pickTab} />
      {askLoaded && (
        <Suspense fallback={null}>
          <AskSheet open={askOpen} context={askContext} onClose={() => setAskOpen(false)} onAction={doAsk} />
        </Suspense>
      )}
      {undo && (
        <UndoBar
          text={undo.text}
          onUndo={() => {
            setScreen(undo.prev);
            setUndo(null);
          }}
          onGone={clearUndo}
        />
      )}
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
          onLang={changeLanguage}
          onWelcome={() => setWelcoming(true)}
          onVideo={(video) => {
            const s = loadSettings();
            setScreen({ name: 'live', settings: { lengthM: 1, ...s, lang: s.lang ?? saved.lang ?? 'en', demo: undefined }, video });
          }}
          onBack={() => setScreen(screen.from)}
        />
      );
    case 'runs':
      return (
        <Runs
          lang={saved.lang ?? 'en'}
          springRuns={springRuns}
          onOpen={(r) => setScreen({ name: 'result', runId: r.id, run: r.run, result: r.result })}
          onOpenSpring={(r) => setScreen({ name: 'springResult', run: r.run, spring: r.spring })}
          onOpenExp={(r) => setScreen({ name: 'exp', id: r.experiment, saved: r })}
          dev={DEV}
        />
      );
    case 'graph':
      return <LengthGraph lang={saved.lang ?? 'en'} initial={screen.which} />;
    case 'home':
      return (
        <LabHome
          lang={saved.lang ?? 'en'}
          dev={DEV}
          aiPref={aiPref}
          onOpen={openExperiment}
          onAsk={openAsk}
          onOpenRun={(r) => setScreen({ name: 'result', runId: r.id, run: r.run, result: r.result })}
          onSettings={openSettings}
        />
      );
    case 'exp':
      return <ExperimentHost id={screen.id} lang={saved.lang ?? 'en'} dev={DEV} saved={screen.saved} onExit={toHome} onSettings={openSettings} />;
    case 'setup':
      return (
        <Setup
          key={screen.experiment}
          experiment={screen.experiment}
          initial={saved}
          onBack={toHome}
          onSettings={openSettings}
          onOpenRun={(r) => setScreen({ name: 'result', runId: r.id, run: r.run, result: r.result })}
          onContinue={(settings) => {
            if (!settings.demo) {
              saveSettings(settings);
              setSaved(settings);
            }
            setScreen({ name: 'live', settings });
          }}
        />
      );
    case 'live':
      return <Live settings={screen.settings} video={screen.video} onRecorded={onRecorded} onBack={() => toSetup(screen.settings.experiment)} />;
    case 'result': {
      const { name: _name, ...a } = screen;
      return (
        <Result
          runId={a.runId}
          run={a.run}
          result={a.result}
          previous={a.previous}
          aiPref={aiPref}
          onAsk={openAsk}
          onGraph={() => setScreen({ name: 'graph', which: 'pendulum' })}
          onViva={() => setScreen({ name: 'viva', ...a })}
          onRecord={() => setScreen({ name: 'record', ...a })}
          onAgain={() => swingAgain(a)}
          onSetup={() => toSetup('pendulum')}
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
          onStep={stepTo(a)}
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
          onSetup={() => toSetup('spring')}
          onAsk={openAsk}
          onStep={(step) =>
            step === 'viva'
              ? setScreen({ name: 'springViva', run: screen.run, spring: screen.spring })
              : setScreen({ name: 'springResult', run: screen.run, spring: screen.spring, toRecord: step === 'record' })
          }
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
          onStep={(step) => step !== 'viva' && setScreen({ name: 'springResult', run: screen.run, spring: screen.spring, toRecord: step === 'record' })}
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
          onStep={stepTo(a)}
        />
      );
    }
  }
  }
}
