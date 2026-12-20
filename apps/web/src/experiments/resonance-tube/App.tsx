// Resonance tube: Setup, the tube (or the demo's), Result, Viva, Record. The
// phone plays one tone and follows how loud it is; the student reads lengths
// and types them. The physics is in packages/physics, the words in
// packages/content. Design: docs/design/resonance-tube/spec.md.
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import type { ComponentProps } from 'react';
import { tubeVivaFor } from '@airlab/content/experiments/resonance-tube';
import type { ExpRun, Lang } from '@airlab/contracts';
import { analyseTube } from '@airlab/physics/experiments/resonance-tube';
import type { TubeResult, TubeSetup } from '@airlab/physics/experiments/resonance-tube';
import { VivaRunner } from '../../components/exp/VivaRunner';
import { saveExpInterpretation, saveExpRun } from '../../state/expRuns';
import type { ExperimentAppProps } from '../types';
import { Capture } from './Capture';
import { DEMO_SETUP, NO_FAULTS, demoRun } from './demo';
import type { DemoFaults } from './demo';
import { Fork } from './Fork';
import { Record } from './Record';
import './resonance-tube.css';
import { Result } from './Result';
import { fromInputs, loadDraft, saveDraft, toInputs } from './runs';
import type { Draft, SavedAs } from './runs';
import { Setup } from './Setup';
import { EMPTY, FIRST_SETUP, countOf, readSetup, readings, retone, runOf } from './tube';
import type { Action, Readings, Step } from './tube';
import { headline, mainPoint } from './working';

type Screen = 'setup' | 'fork' | 'capture' | 'result' | 'viva' | 'record';
/** `key` is everything the result depends on: unchanged, the run is not saved again. Corrected, it keeps its id and the student's note. */
type Saved = SavedAs & { draft: Draft; setup: TubeSetup; result: TubeResult };

const keyOf = (d: Draft) => JSON.stringify([d.setup, d.readings.marks]);

/** A draft with a result, worked out again from what was typed. */
function savedOf(d: Draft | null): Saved | null {
  const read = d?.saved && readSetup(d.setup);
  return d?.saved && read && read.ok ? { ...d.saved, draft: d, setup: read.setup, result: analyseTube(runOf(d.readings), read.setup) } : null;
}

function reopen(old: ExpRun | undefined): Saved | null {
  const draft = old && fromInputs(old.inputs);
  return old && draft ? savedOf({ ...draft, saved: { id: old.id, key: keyOf(draft), note: old.interpretation } }) : null;
}

type VivaProps = { mistake: string } & Omit<ComponentProps<typeof VivaRunner>, 'questionsFor'>;

function Viva({ mistake, ...rest }: VivaProps) {
  const questionsFor = useCallback((l: Lang) => tubeVivaFor(mistake, l), [mistake]);
  return <VivaRunner {...rest} questionsFor={questionsFor} />;
}

export function App({ lang: appLang, run: oldRun, onExit, onSettings }: ExperimentAppProps) {
  const [old] = useState(() => reopen(oldRun));
  const [screen, setScreen] = useState<Screen>(old ? 'result' : 'setup');
  const lang = oldRun?.lang ?? appLang;
  const [demo, setDemo] = useState(old !== null && oldRun?.demo === true);
  const [start] = useState<Draft>(() => (old && !oldRun?.demo ? old.draft : null) ?? loadDraft() ?? { setup: FIRST_SETUP, readings: EMPTY });
  const [setup, setSetup] = useState(start.setup);
  const [typed, setTyped] = useState(start.readings);
  const [faults, setFaults] = useState(NO_FAULTS);
  const [demoRead, setDemoRead] = useState(EMPTY);
  const [savedReal, setSavedReal] = useState<Saved | null>(() => (demo ? null : (old ?? savedOf(start))));
  const [savedDemo, setSavedDemo] = useState<Saved | null>(demo ? old : null);
  const [saved, setSaved] = demo ? [savedDemo, setSavedDemo] : [savedReal, setSavedReal];
  const [read, setRead] = demo ? [demoRead, setDemoRead] : [typed, setTyped];
  const text = demo ? DEMO_SETUP : setup;
  const ready = readSetup(text);

  // Each screen opens at its top.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  // Looking at a reopened run must not push out a draft. Changing it must be kept.
  useEffect(() => {
    if (keyOf({ setup, readings: typed }) === old?.key) return;
    saveDraft({ setup, readings: typed, ...(savedReal ? { saved: { id: savedReal.id, key: savedReal.key, note: savedReal.note } } : {}) });
  }, [old, setup, typed, savedReal]);

  const unchangedOld = old !== null && saved?.id === old.id && saved.key === old.key;

  function see(r: Readings, s: TubeSetup) {
    const draft = { setup: text, readings: r };
    const key = keyOf(draft);
    // Nothing changed since the last result: show it again.
    if (saved?.key !== key) {
      const result = analyseTube(runOf(r), s);
      const entry: ExpRun<TubeResult> = {
        id: saved?.id ?? crypto.randomUUID(),
        experiment: 'resonance-tube',
        savedAt: new Date().toISOString(),
        demo,
        lang,
        headline: headline(result),
        mainMistake: result.mistakes[0]?.id,
        inputs: toInputs(text, r),
        result,
        interpretation: saved?.note ?? '',
      };
      // Private mode or full storage: the student still sees the result.
      saveExpRun(entry).catch(() => undefined);
      setSaved({ id: entry.id, key, note: entry.interpretation, draft, setup: s, result });
    }
    setScreen('result');
  }

  function act(a: Action) {
    let next = readings(read, a);
    // The demo's student who never looks for the second loud point.
    if (demo && faults.single && next.step === 2) next = readings(next, { type: 'finish' });
    setRead(next);
    if (next.step === 'done' && ready.ok) see(next, ready.setup);
  }

  /** What comes next is another run. */
  function clear() {
    setSaved(null);
    setRead(EMPTY);
  }

  function startAgain() {
    clear();
    setFaults(NO_FAULTS);
    setScreen(demo ? 'capture' : 'setup');
  }

  function toSetup() {
    setDemo(false);
    setScreen('setup');
  }

  function second() {
    // The first loud point stays; both readings of the second are taken again.
    setRead(readings(readings(read, { type: 'redo', step: 3 }), { type: 'redo', step: 2 }));
    setScreen('capture');
  }

  function fill(f: DemoFaults, s: TubeSetup) {
    const run = demoRun(f);
    const r: Readings = { marks: [0, 1, 2, 3].map((i) => (i < 2 ? run.first[i] : run.second[i - 2]) ?? null) as Readings['marks'], step: 'done' };
    setDemoRead(r);
    see(r, s);
  }

  function done() {
    // A finished run leaves the draft, so the next visit is the next tone.
    if (!demo && !unchangedOld) saveDraft({ setup, readings: EMPTY });
    onExit();
  }

  function toDemo() {
    setDemo(true);
    setDemoRead(EMPTY);
    setSavedDemo(null);
    setFaults(NO_FAULTS);
    setScreen('capture');
  }

  function view() {
    if (screen === 'fork') {
      return (
        <Fork
          onUse={(hz) => {
            const next = { ...setup, hz: String(hz) };
            if (retone(typed, setup, next) !== typed) clear();
            setSetup(next);
            setScreen('setup');
          }}
          onDemo={toDemo}
          onBack={toSetup}
        />
      );
    }
    if (screen === 'capture' && ready.ok && read.step !== 'done') {
      const { setup: s } = ready;
      return (
        <Capture
          // Each demo or real session starts with its own water and microphone.
          key={demo ? 'demo' : 'real'}
          lang={lang}
          setup={s}
          from={text.from}
          readings={{ ...read, step: read.step as Step }}
          onAction={act}
          demo={demo ? { faults, onFaults: setFaults, onFill: () => fill(faults, s) } : undefined}
          onDemo={toDemo}
          onBack={toSetup}
        />
      );
    }
    if (saved && screen === 'viva') {
      return (
        <Viva
          lang={lang}
          mistake={saved.result.mistakes[0]?.id ?? 'none'}
          subtitle={mainPoint(saved.result, lang)?.title}
          onDone={() => setScreen('record')}
          onBack={() => setScreen('result')}
          onStep={setScreen}
        />
      );
    }
    if (saved && (screen === 'result' || screen === 'record')) {
      const common = { id: saved.id, lang, setup: saved.setup, readings: saved.draft.readings, result: saved.result, demo, onStep: setScreen };
      if (screen === 'record') {
        return (
          <Record
            {...common}
            from={saved.draft.setup.from}
            note={saved.note}
            onNote={(note) => {
              setSaved({ ...saved, note });
              saveExpInterpretation(saved.id, note).catch(() => undefined);
            }}
            onBack={() => setScreen('result')}
            onDone={done}
          />
        );
      }
      return (
        <Result
          {...common}
          onBack={() => (unchangedOld ? onExit() : toSetup())}
          onSecond={second}
          onMeasure={() => {
            setRead(EMPTY);
            setScreen('capture');
          }}
          onSetup={toSetup}
          onNew={startAgain}
        />
      );
    }
    return (
      <Setup
        lang={lang}
        setup={setup}
        onSetup={(next) => {
          if (retone(typed, setup, next) !== typed) {
            setTyped(EMPTY);
            setSavedReal(null);
          }
          setSetup(next);
        }}
        kept={countOf(typed)}
        onClear={() => {
          setTyped(EMPTY);
          setSavedReal(null);
        }}
        onStart={(s) => {
          if (typed.step === 'done') see(typed, s);
          else setScreen('capture');
        }}
        onFork={() => setScreen('fork')}
        onDemo={toDemo}
        onBack={onExit}
        onSettings={onSettings}
      />
    );
  }
  return <div className="rt">{view()}</div>;
}
