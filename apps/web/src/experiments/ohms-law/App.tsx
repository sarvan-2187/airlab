// Ohm's law: Setup, Readings (or the demo circuit), Result, Viva, Record. The
// student reads the meters and types. The physics is in packages/physics, the
// words in packages/content. Design: docs/design/ohms-law/spec.md.
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import type { ComponentProps } from 'react';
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
import type { Draft, SavedAs } from './draft';
import './ohms-law.css';
import { Problem } from './Problem';
import { Record } from './Record';
import { Result } from './Result';
import { fromInputs, toInputs } from './runs';
import { Setup } from './Setup';
import { readingsOf, startTable, table } from './table';
import type { Row, Table } from './table';
import { blankSetup, nextWire, readSetup, withUnit } from './wire';
import type { Run } from './wire';
import { headline, mainPoint } from './working';

type Screen = 'setup' | 'thin' | 'capture' | 'result' | 'viva' | 'record';
/** `key` is everything the result depends on: unchanged, the run is not saved again. Corrected, it keeps its id and the student's note. */
type Saved = SavedAs & { run: Run; result: OhmsResult };

/** Under this a school voltmeter barely moves. */
const TOO_LITTLE_OHMS = 0.5; // tune

const analyse = (rows: Row[], run: Run) => analyseOhms(readingsOf(rows, run.unit).readings, run.wire, run.lc);

const keyOf = (d: Draft) => JSON.stringify({ setup: d.setup, rows: d.rows });

/** The run a draft was saved as, worked out again from what was typed. */
function savedOf(d: Draft | null): Saved | null {
  const read = d?.saved && readSetup(d.setup);
  return d?.saved && read && read.ok ? { ...d.saved, run: read.run, result: analyse(d.rows, read.run) } : null;
}

/** No line, or a scattered one, has no rule of its own: ask how the meters are connected and read. */
function vivaKey(s: Saved): string {
  return s.result.mistakes[0]?.id ?? (mainPoint(s.result, s.run.wire, 'en') ? 'outlier' : 'none');
}

function reopen(old: ExpRun | undefined): { draft: Draft; saved: Saved } | null {
  const draft = old && fromInputs(old.inputs);
  if (!old || !draft) return null;
  const saved = savedOf({ ...draft, saved: { id: old.id, key: keyOf(draft), note: old.interpretation } });
  return saved && { draft, saved };
}

type VivaProps = { mistake: string } & Omit<ComponentProps<typeof VivaRunner>, 'questionsFor'>;

function Viva({ mistake, ...rest }: VivaProps) {
  const questionsFor = useCallback((l: Lang) => ohmsLawVivaFor(mistake, l), [mistake]);
  return <VivaRunner {...rest} questionsFor={questionsFor} />;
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
  const [savedReal, setSavedReal] = useState<Saved | null>(() => (demo ? null : (old?.saved ?? savedOf(start))));
  const [savedDemo, setSavedDemo] = useState<Saved | null>(demo && old ? old.saved : null);
  const [saved, setSaved] = demo ? [savedDemo, setSavedDemo] : [savedReal, setSavedReal];

  // Each screen opens at its top.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  // Looking at a reopened run must not push out a draft. Changing it must be kept.
  useEffect(() => {
    if (keyOf({ setup, rows: typed.rows }) === old?.saved.key) return;
    const as = savedReal && { id: savedReal.id, key: savedReal.key, note: savedReal.note };
    saveDraft({ setup, rows: typed.rows, ...(as ? { saved: as } : {}) });
  }, [old, setup, typed.rows, savedReal]);

  const now: Draft = demo ? { setup: demoSetup(faults), rows: demoRows } : { setup, rows: typed.rows };
  const read = readSetup(now.setup);

  function pickLang(l: Lang) {
    setLang(l);
    saveSettings({ lengthM: 1, ...loadSettings(), lang: l });
  }

  function onTable(t: Table) {
    setTyped(t);
    // Every reading gone: what comes next is another run.
    if (readingsOf(t.rows, setup.unit).readings.length === 0) setSavedReal(null);
  }

  function type(at: number | null) {
    setFix(at);
    setScreen('capture');
  }

  function see() {
    if (!read.ok) return setScreen('setup');
    const tidy = table(typed, { type: 'tidy' });
    if (!demo) setTyped(tidy);
    const rows = demo ? demoRows : tidy.rows;
    const key = keyOf({ setup: now.setup, rows });
    // Nothing changed since the last result: show it again.
    if (saved?.key !== key) {
      const result = analyse(rows, read.run);
      const entry: ExpRun<OhmsResult> = {
        id: saved?.id ?? crypto.randomUUID(),
        experiment: 'ohms-law',
        savedAt: new Date().toISOString(),
        demo,
        lang,
        headline: headline(result),
        mainMistake: result.mistakes[0]?.id,
        inputs: toInputs(now.setup, rows),
        result,
        interpretation: saved?.note ?? '',
      };
      // Private mode or full storage: the student still sees the result.
      saveExpRun(entry).catch(() => undefined);
      setSaved({ id: entry.id, key, run: read.run, result, note: entry.interpretation });
    }
    setScreen('result');
  }

  function done() {
    // A finished run leaves the draft, so the next visit is the next wire.
    if (!demo && !unchangedOld) saveDraft({ setup: nextWire(setup), rows: [] });
    onExit();
  }

  function startAgain() {
    setSaved(null);
    if (demo) {
      setDemoRows([]);
      return setScreen('capture');
    }
    setTyped(startTable());
    setScreen('setup');
  }

  const unchangedOld = old !== null && saved?.id === old.saved.id && saved.key === old.saved.key;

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
              // Another fault, or a fresh set of readings, is another run.
              if (f !== faults || rows.length <= demoRows.length) setSavedDemo(null);
              setFaults(f);
              setDemoRows(rows);
            }}
            onSee={see}
            onBack={back}
          />
        );
      }
      return <Capture lang={lang} run={read.run} table={typed} onTable={onTable} onUnit={(u) => setSetup(withUnit(setup, u))} fix={fix} onSee={see} onBack={back} />;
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
        <Viva
          lang={lang}
          mistake={vivaKey(saved)}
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
            onDone={done}
          />
        );
      }
      return (
        <Result
          {...common}
          onBack={() => (unchangedOld ? onExit() : type(null))}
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
        onClear={() => onTable(startTable())}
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
