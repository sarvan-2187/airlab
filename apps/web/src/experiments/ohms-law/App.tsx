// Ohm's law: Setup, Readings (or the demo circuit), Result, Viva, Record. The
// student reads the meters and types. The physics is in packages/physics, the
// words in packages/content. Design: docs/design/ohms-law/spec.md.
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { ohmsLawT as T, ohmsLawVivaFor } from '@airlab/content/experiments/ohms-law';
import type { ExpRun, Lang } from '@airlab/contracts';
import { analyseOhms, expectedOhms } from '@airlab/physics/experiments/ohms-law';
import type { OhmsResult } from '@airlab/physics/experiments/ohms-law';
import { VivaRunner } from '../../components/exp/VivaRunner';
import { saveExpInterpretation, saveExpRun } from '../../state/expRuns';
import { loadSettings, saveSettings } from '../../state/settings';
import type { ExperimentAppProps } from '../types';
import { Capture } from './Capture';
import { NO_FAULTS, demoSetup } from './demo';
import { DemoPanel } from './DemoPanel';
import { loadDraft, saveDraft } from './draft';
import type { Draft } from './draft';
import './ohms-law.css';
import { Problem } from './Problem';
import { Record } from './Record';
import { Result } from './Result';
import { fromInputs, toInputs } from './runs';
import { Setup } from './Setup';
import { readingsOf, startTable } from './table';
import type { Row } from './table';
import { blankSetup, nextWire, readSetup, withUnit } from './wire';
import type { Run } from './wire';
import { headline, mainPoint } from './working';

type Screen = 'setup' | 'thin' | 'capture' | 'result' | 'viva' | 'record';
/** `key` is everything the result depends on, so the same run is never saved twice. */
type Saved = { id: string; key: string; run: Run; result: OhmsResult; note: string };

/** Under this a school voltmeter barely moves. */
const TOO_LITTLE_OHMS = 0.5; // tune

const analyse = (rows: Row[], run: Run) => analyseOhms(readingsOf(rows, run.unit).readings, run.wire, run.lc);

function reopen(old: ExpRun | undefined): { draft: Draft; saved: Saved } | null {
  const draft = old && fromInputs(old.inputs);
  const read = draft && readSetup(draft.setup);
  if (!old || !draft || !read || !read.ok) return null;
  return { draft, saved: { id: old.id, key: JSON.stringify(draft), run: read.run, result: analyse(draft.rows, read.run), note: old.interpretation } };
}

export function App({ lang: appLang, run: oldRun, onExit }: ExperimentAppProps) {
  const [old] = useState(() => reopen(oldRun));
  const [screen, setScreen] = useState<Screen>(old ? 'result' : 'setup');
  const [lang, setLang] = useState<Lang>(oldRun?.lang ?? appLang);
  const [demo, setDemo] = useState(old !== null && oldRun?.demo === true);
  const [start] = useState<Draft>(() => (old && !oldRun?.demo ? old.draft : null) ?? loadDraft() ?? { setup: blankSetup(), rows: [] });
  const [setup, setSetup] = useState(start.setup);
  const [typed, setTyped] = useState(() => startTable(start.rows));
  const [faults, setFaults] = useState(NO_FAULTS);
  const [demoRows, setDemoRows] = useState<Row[]>([]);
  const [fix, setFix] = useState<number | null>(null);
  const [saved, setSaved] = useState<Saved | null>(old?.saved ?? null);

  // Each screen opens at its top.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  // A reopened run is already saved; only a new one needs the draft.
  useEffect(() => {
    if (!old) saveDraft({ setup, rows: typed.rows });
  }, [old, setup, typed.rows]);

  const now: Draft = demo ? { setup: demoSetup(faults), rows: demoRows } : { setup, rows: typed.rows };
  const read = readSetup(now.setup);

  function pickLang(l: Lang) {
    setLang(l);
    saveSettings({ lengthM: 1, ...loadSettings(), lang: l });
  }

  function type(at: number | null) {
    setFix(at);
    setScreen('capture');
  }

  function see() {
    if (!read.ok) return setScreen('setup');
    const key = JSON.stringify(now);
    // Nothing changed since the last result: show it again, do not save it twice.
    if (saved?.key !== key) {
      const result = analyse(now.rows, read.run);
      const entry: ExpRun<OhmsResult> = {
        id: crypto.randomUUID(),
        experiment: 'ohms-law',
        savedAt: new Date().toISOString(),
        demo,
        lang,
        headline: headline(result),
        mainMistake: result.mistakes[0]?.id,
        inputs: toInputs(now.setup, now.rows),
        result,
        interpretation: '',
      };
      // Private mode or full storage: the student still sees the result.
      saveExpRun(entry).catch(() => undefined);
      setSaved({ id: entry.id, key, run: read.run, result, note: '' });
    }
    setScreen('result');
  }

  function startAgain() {
    if (demo) {
      setDemoRows([]);
      return setScreen('capture');
    }
    setTyped(startTable());
    setScreen('setup');
  }

  const mistake = saved?.result.mistakes[0]?.id ?? 'none';
  const questionsFor = useCallback((l: Lang) => ohmsLawVivaFor(mistake, l), [mistake]);

  function view() {
    if (screen === 'capture' && read.ok) {
      const back = () => setScreen('setup');
      if (demo) {
        return (
          <DemoPanel
            run={read.run}
            faults={faults}
            rows={demoRows}
            onDemo={(f, rows) => {
              setFaults(f);
              setDemoRows(rows);
            }}
            onSee={see}
            onBack={back}
          />
        );
      }
      return <Capture lang={lang} run={read.run} table={typed} onTable={setTyped} onUnit={(u) => setSetup(withUnit(setup, u))} fix={fix} onSee={see} onBack={back} />;
    }
    if (screen === 'thin' && read.ok) {
      const change = () => setScreen('setup');
      return (
        <Problem
          title={T('copper.title')}
          text={T('copper.text', 'en', { ohms: (expectedOhms(read.run.wire) ?? 0).toPrecision(2) })}
          steps={[T('copper.1'), T('copper.2')]}
          main={[T('copper.change'), change]}
          other={[T('goOn'), () => type(null)]}
          onBack={change}
        />
      );
    }
    if (saved && screen === 'viva') {
      return (
        <VivaRunner
          lang={lang}
          questionsFor={questionsFor}
          subtitle={mainPoint(saved.result, saved.run.wire, lang)?.title}
          onDone={() => setScreen('record')}
          onBack={() => setScreen('result')}
          onStep={setScreen}
        />
      );
    }
    if (saved && (screen === 'result' || screen === 'record')) {
      const common = { id: saved.id, lang, run: saved.run, result: saved.result, demo, onStep: setScreen };
      if (screen === 'record') {
        return (
          <Record
            {...common}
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
          onBack={() => (oldRun ? onExit() : type(null))}
          onFix={(reading) => type(readingsOf(typed.rows, setup.unit).from[reading] ?? null)}
          onAdd={() => type(null)}
          onCheckWire={() => setScreen('setup')}
          onNew={startAgain}
          onNextWire={() => {
            setSetup(nextWire(setup));
            startAgain();
          }}
        />
      );
    }
    return (
      <Setup
        lang={lang}
        onLang={pickLang}
        setup={setup}
        onSetup={setSetup}
        kept={readingsOf(typed.rows, setup.unit).readings.length}
        onClear={() => setTyped(startTable())}
        onStart={(run) => {
          setDemo(false);
          const ohms = expectedOhms(run.wire);
          if (ohms !== null && ohms < TOO_LITTLE_OHMS) setScreen('thin');
          else type(null);
        }}
        onDemo={() => {
          setDemo(true);
          setScreen('capture');
        }}
        onBack={onExit}
      />
    );
  }
  return <div className="ohm">{view()}</div>;
}
