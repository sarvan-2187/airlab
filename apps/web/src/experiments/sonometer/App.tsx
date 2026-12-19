// The sonometer: Setup, Capture, Result, Viva, Record. The sound is measured in
// listen.ts and pluck.ts, the physics is in packages/physics, the words in
// packages/content. Design: docs/design/sonometer/spec.md.
import { useCallback, useLayoutEffect, useState } from 'react';
import { sonometerVivaFor } from '@airlab/content/experiments/sonometer';
import type { ExpRun, Lang } from '@airlab/contracts';
import { analyseSonometer } from '@airlab/physics/experiments/sonometer';
import type { SonometerReading, SonometerResult } from '@airlab/physics/experiments/sonometer';
import { VivaRunner } from '../../components/exp/VivaRunner';
import { saveExpInterpretation, saveExpRun } from '../../state/expRuns';
import { loadSettings, saveSettings } from '../../state/settings';
import type { ExperimentAppProps } from '../types';
import { Capture } from './Capture';
import { DEMO_WIRE } from './demo';
import { Record } from './Record';
import { Result } from './Result';
import { fromInputs, toInputs } from './runs';
import { session, startSession } from './session';
import { Setup } from './Setup';
import './sonometer.css';
import { sameWire, wireTextOf } from './wire';
import { headline, mainPoint } from './working';
import type { Wire } from './working';

type Screen = 'setup' | 'capture' | 'result' | 'viva' | 'record';
type Saved = { id: string; readings: SonometerReading[]; wire: Wire | undefined; result: SonometerResult; note: string };

function reopen(run: ExpRun | undefined): Saved | null {
  if (!run) return null;
  const { readings, wire } = fromInputs(run.inputs);
  return { id: run.id, readings, wire, result: run.result as SonometerResult, note: run.interpretation };
}

export function App({ lang: appLang, run, onExit }: ExperimentAppProps) {
  const [old] = useState(() => reopen(run));
  const [screen, setScreen] = useState<Screen>(old ? 'result' : 'setup');
  const [lang, setLang] = useState<Lang>(run?.lang ?? appLang);
  const [demo, setDemo] = useState(run?.demo ?? false);
  const [wireText, setWireText] = useState(() => wireTextOf(old?.wire));
  const [wire, setWire] = useState<Wire | undefined>(old?.wire);
  const [taken, setTaken] = useState(() => startSession(old?.readings));
  const [saved, setSaved] = useState<Saved | null>(old);

  // Each screen opens at its top.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  function pickLang(l: Lang) {
    setLang(l);
    saveSettings({ lengthM: 1, ...loadSettings(), lang: l });
  }

  function begin(asDemo: boolean, w: Wire | undefined) {
    // Going back to Setup in the middle of a measurement keeps its readings.
    if (asDemo !== demo) setTaken(startSession());
    setDemo(asDemo);
    setWire(w);
    setScreen('capture');
  }

  function see() {
    // Nothing changed since the last result: show it again, do not save it twice.
    if (saved && saved.readings === taken.readings && sameWire(saved.wire, wire)) {
      setScreen('result');
      return;
    }
    const result = analyseSonometer(taken.readings, wire);
    const entry: ExpRun<SonometerResult> = {
      id: crypto.randomUUID(),
      experiment: 'sonometer',
      savedAt: new Date().toISOString(),
      demo,
      lang,
      headline: headline(result),
      mainMistake: result.mistakes[0]?.id,
      inputs: toInputs(taken.readings, wire),
      result,
      interpretation: '',
    };
    // Private mode or full storage: the student still sees the result.
    saveExpRun(entry).catch(() => undefined);
    setSaved({ id: entry.id, readings: taken.readings, wire, result, note: '' });
    setScreen('result');
  }

  const main = saved?.result.mistakes[0];
  const mistake = main?.id ?? 'none';
  const questionsFor = useCallback((l: Lang) => sonometerVivaFor(mistake, l), [mistake]);

  function view() {
    if (screen === 'capture') {
      return (
        <Capture
          key={demo ? 'demo' : 'mic'}
          lang={lang}
          demo={demo}
          session={taken}
          onSession={setTaken}
          onSee={see}
          onBack={() => setScreen('setup')}
          onDemo={() => begin(true, DEMO_WIRE)}
        />
      );
    }
    if (screen === 'setup' || !saved) {
      return <Setup lang={lang} onLang={pickLang} wire={wireText} onWire={setWireText} kept={demo ? 0 : taken.readings.length} onClear={() => setTaken(startSession())} onStart={(w) => begin(false, w)} onDemo={() => begin(true, DEMO_WIRE)} onBack={onExit} />;
    }
    if (screen === 'viva') {
      return (
        <VivaRunner
          lang={lang}
          questionsFor={questionsFor}
          subtitle={saved && mainPoint(saved.result, lang)?.title}
          onDone={() => setScreen('record')}
          onBack={() => setScreen('result')}
          onStep={setScreen}
        />
      );
    }
    const common = { lang, result: saved.result, wire: saved.wire, demo, onStep: setScreen };
    if (screen === 'record') {
      return (
        <Record
          {...common}
          id={saved.id}
          note={saved.note}
          onNote={(note) => {
            setSaved({ ...saved, note });
            saveExpInterpretation(saved.id, note).catch(() => undefined);
          }}
          onBack={() => setScreen('result')}
          onDone={onExit}
        />
      );
    }
    return (
      <Result
        {...common}
        onBack={() => (run ? onExit() : setScreen('capture'))}
        onRedo={(index) => {
          setTaken((s) => session(s, { type: 'redo', index }));
          setScreen('capture');
        }}
        onMore={() => setScreen('capture')}
        onNew={() => {
          setTaken(startSession());
          setScreen(demo ? 'capture' : 'setup');
        }}
      />
    );
  }
  return <div className="sono">{view()}</div>;
}
