// Tangent galvanometer: Setup, readings (camera, typed or demo), Result, Viva, Record.
// The physics is in packages/physics, the words in packages/content.
// Design: docs/design/tangent-galvanometer/research.md and docs/plans/tangent-galvanometer.md.
import { useCallback, useLayoutEffect, useState } from 'react';
import { labT } from '@airlab/content';
import { tangentGalvanometerT as T, tangentGalvanometerVivaFor } from '@airlab/content/experiments/tangent-galvanometer';
import type { ExpRun, Lang } from '@airlab/contracts';
import { TG_PLACES, analyseTangent } from '@airlab/physics/experiments/tangent-galvanometer';
import type { TgChecks, TgReading, TgResult } from '@airlab/physics/experiments/tangent-galvanometer';
import { ExpScreen } from '../../components/exp/ExpScreen';
import { RecordPage, canPrintRecord } from '../../components/exp/RecordPage';
import { VivaRunner } from '../../components/exp/VivaRunner';
import { saveExpInterpretation, saveExpRun } from '../../state/expRuns';
import type { ExperimentAppProps } from '../types';
import { Capture } from './Capture';
import { isCoil, loadCoil, readCoil, saveCoil } from './coil';
import type { CoilText } from './coil';
import { DEMO_COIL, DEMO_PLACE } from './demo';
import { Demo } from './DemoBench';
import { Graph } from './Graph';
import { Result } from './Result';
import { measured } from './session';
import { Setup } from './Setup';
import './tangent-galvanometer.css';
import { Typed } from './Typed';
import { HEAD, cells, headline, points, recordResult, working } from './working';

type Screen = 'setup' | 'capture' | 'typed' | 'demo' | 'result' | 'viva' | 'record';
type Saved = { id: string; demo: boolean; text: CoilText; result: TgResult; note: string };

const DEMO_TEXT: CoilText = { turns: String(DEMO_COIL.turns), radiusCm: String(DEMO_COIL.radiusM * 100), place: DEMO_PLACE };

/** A saved run; null if it is damaged. */
function reopen(run: ExpRun | undefined): Saved | null {
  const { turns, radiusCm, place } = run?.inputs ?? {};
  const text = { turns, radiusCm, place };
  if (!run || !isCoil(text) || !readCoil(text).ok || !Array.isArray((run.result as TgResult | undefined)?.rows)) return null;
  return { id: run.id, demo: run.demo, text, result: run.result as TgResult, note: run.interpretation };
}

export function App({ lang, run, onExit, onSettings }: ExperimentAppProps) {
  const [saved, setSaved] = useState(() => reopen(run));
  const [screen, setScreen] = useState<Screen>(saved ? 'result' : 'setup');
  const [text, setText] = useState(loadCoil);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  const mistake = saved?.result.mistakes[0]?.id ?? 'none';
  const questionsFor = useCallback((l: Lang) => tangentGalvanometerVivaFor(mistake, l), [mistake]);

  function finish(demo: boolean, readings: TgReading[], checks: TgChecks) {
    const used = demo ? DEMO_TEXT : text;
    const read = readCoil(used);
    if (!read.ok) return setScreen('setup');
    const result = analyseTangent(readings, read.coil, { ...checks, expectedT: used.place ? TG_PLACES[used.place] : undefined });
    const entry: ExpRun<TgResult> = {
      id: crypto.randomUUID(),
      experiment: 'tangent-galvanometer',
      savedAt: new Date().toISOString(),
      demo,
      lang,
      headline: headline(result),
      mainMistake: result.mistakes[0]?.id,
      inputs: used,
      result,
      interpretation: '',
    };
    // Private mode or full storage: the student still sees the result.
    saveExpRun(entry).catch(() => undefined);
    setSaved({ id: entry.id, demo, text: used, result, note: '' });
    setScreen('result');
  }

  function view() {
    const toSetup = () => setScreen('setup');
    const read = readCoil(text);
    if (screen === 'demo') return <Demo lang={lang} onDone={(s) => finish(true, measured(s).readings, measured(s))} onBack={toSetup} />;
    if (screen === 'typed') return <Typed onDone={(readings, checks) => finish(false, readings, checks)} onBack={toSetup} />;
    if (screen === 'capture' && read.ok) {
      return <Capture lang={lang} coil={read.coil} onDone={(s) => finish(false, measured(s).readings, measured(s))} onType={() => setScreen('typed')} onDemo={() => setScreen('demo')} onBack={toSetup} />;
    }
    const old = saved && readCoil(saved.text);
    if (saved && old?.ok) {
      const { result, demo } = saved;
      const { place } = saved.text;
      if (screen === 'result') {
        return <Result lang={lang} result={result} coil={old.coil} place={place} demo={demo} onStep={setScreen} onBack={() => (run ? onExit() : toSetup())} onNew={() => setScreen(demo ? 'demo' : 'setup')} />;
      }
      if (screen === 'viva') {
        return <VivaRunner lang={lang} questionsFor={questionsFor} subtitle={points(result, lang)[0]?.title} onDone={() => setScreen('record')} onBack={() => setScreen('result')} onStep={setScreen} />;
      }
      if (screen === 'record') {
        return (
          <ExpScreen
            lang="en"
            title={T('record.title')}
            step="record"
            onStep={setScreen}
            onBack={() => setScreen('result')}
            demoNote={demo ? labT('lab.demo') : undefined}
            dock={
              <>
                {canPrintRecord() && (
                  <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
                    {T('record.print')}
                  </button>
                )}
                <button type="button" className="btn btn-primary" onClick={onExit}>
                  {T('record.done')}
                </button>
              </>
            }
          >
            <RecordPage
              key={saved.id}
              lang={lang}
              note={saved.note}
              hint={T('hint', lang)}
              onNote={(note) => {
                setSaved({ ...saved, note });
                saveExpInterpretation(saved.id, note).catch(() => undefined);
              }}
              content={{
                aim: T('aim', lang),
                apparatus: T('apparatus', lang).split(', '),
                formula: T('formula', lang),
                table: { head: HEAD, rows: cells(result) },
                working: working(result, old.coil, place, lang),
                result: recordResult(result, lang),
                precautions: ([1, 2, 3, 4, 5] as const).map((i) => T(`precaution.${i}`, lang)),
                errors: ([1, 2, 3, 4] as const).map((i) => T(`error.${i}`, lang)),
              }}
            />
            {result.rows.length > 1 && (
              <section className="sheet-paper print-keep" lang={lang}>
                <h2>{T('graph', lang)}</h2>
                <Graph result={result} />
              </section>
            )}
          </ExpScreen>
        );
      }
    }
    return (
      <Setup
        lang={lang}
        text={text}
        onText={(t) => {
          setText(t);
          saveCoil(t);
        }}
        onStart={() => setScreen('capture')}
        onType={() => setScreen('typed')}
        onDemo={() => setScreen('demo')}
        onBack={onExit}
        onSettings={onSettings}
      />
    );
  }
  return <div className="tg">{view()}</div>;
}
