// vernier: Setup → Capture → Result → Viva → Record, built from the shared
// blocks. The capture here is a readings table; a camera or microphone
// experiment swaps it for src/sensors (cameraFrames, audioInput, tapPoints).
import { useCallback, useState } from 'react';
import { experimentTitle, labT, t } from '@airlab/content';
import { vernierT, vernierVivaFor } from '@airlab/content/experiments/vernier';
import type { VernierKey } from '@airlab/content/experiments/vernier';
import type { ExpRun } from '@airlab/contracts';
import { analyseVernier } from '@airlab/physics/experiments/vernier';
import type { VernierResult } from '@airlab/physics/experiments/vernier';
import { ExpScreen } from '../../components/exp/ExpScreen';
import { MistakeCard } from '../../components/exp/MistakeCard';
import { ReadingsTable } from '../../components/exp/ReadingsTable';
import { completeRows } from '../../components/exp/readings';
import type { ReadingColumn } from '../../components/exp/readings';
import { RecordPage } from '../../components/exp/RecordPage';
import { ResultHero } from '../../components/exp/ResultHero';
import { VivaRunner } from '../../components/exp/VivaRunner';
import { WorkingSteps } from '../../components/exp/WorkingSteps';
import type { Step } from '../../components/StepStrip';
import { saveExpInterpretation, saveExpRun } from '../../state/expRuns';
import type { ExperimentAppProps } from '../types';
import { demoReadings } from './demo';

type Screen = 'setup' | 'result' | 'viva' | 'record';
type Saved = { id: string; result: VernierResult; demo: boolean; interpretation: string };

const COLUMNS: ReadingColumn[] = [{ key: 'x', label: vernierT('inputLabel'), unit: vernierT('inputUnit'), min: 0, max: 1000 }];

export function App({ lang, run, onExit }: ExperimentAppProps) {
  const say = (key: VernierKey) => vernierT(key, lang);
  const [screen, setScreen] = useState<Screen>(run ? 'result' : 'setup');
  const [rows, setRows] = useState<Record<string, string>[]>([{}, {}, {}]);
  const [saved, setSaved] = useState<Saved | null>(
    run ? { id: run.id, result: run.result as VernierResult, demo: run.demo, interpretation: run.interpretation } : null,
  );

  async function analyse(demo: boolean, input = rows) {
    const values = completeRows(COLUMNS, input).map((r) => r.x ?? 0);
    const result = analyseVernier(values.map(msrMm => ({ msrMm, vsc: 0 })), 0, 0.1);
    const entry: ExpRun<VernierResult> = {
      id: crypto.randomUUID(),
      experiment: 'vernier',
      savedAt: new Date().toISOString(),
      demo,
      lang,
      headline: `${result.meanMm.toFixed(2)} ${say('unit')}`,
      mainMistake: result.mistakes[0]?.id,
      inputs: { readings: values.join(' ') },
      result,
      interpretation: '',
    };
    await saveExpRun(entry);
    setSaved({ id: entry.id, result, demo, interpretation: '' });
    setScreen('result');
  }

  function demo() {
    const values = demoReadings(false).map((x) => ({ x }));
    setRows(values);
    void analyse(true, values);
  }

  const onStep = (s: Step) => setScreen(s);
  const questionsFor = useCallback((l: typeof lang) => vernierVivaFor(saved?.result.mistakes[0]?.id ?? 'none', l), [saved]);
  const working = saved
    ? [
        { label: say('working.mean'), line: `${saved.result.meanMm.toFixed(3)} ${say('unit')}` },
        { label: say('working.error'), line: `± ${saved.result.errorMm.toFixed(3)} ${say('unit')}` },
      ]
    : [];

  if (screen === 'setup' || !saved) {
    return (
      <ExpScreen
        lang={lang}
        title={experimentTitle('vernier')}
        onBack={onExit}
        dock={
          <>
            <button type="button" className="btn btn-secondary" onClick={demo}>
              {say('demo')}
            </button>
            <button type="button" className="btn btn-primary" onClick={() => void analyse(false)}>
              {say('analyse')}
            </button>
          </>
        }
      >
        <ReadingsTable columns={COLUMNS} rows={rows} onChange={setRows} hint={() => say('inputHint')} addLabel={say('addRow')} />
      </ExpScreen>
    );
  }

  const { result } = saved;
  const main = result.mistakes[0];
  const demoNote = saved.demo ? labT('lab.demo') : undefined;

  if (screen === 'viva') {
    return <VivaRunner lang={lang} questionsFor={questionsFor} onDone={() => setScreen('record')} onBack={() => setScreen('result')} onStep={onStep} />;
  }

  if (screen === 'record') {
    return (
      <ExpScreen lang={lang} title={t('record.title')} step="record" onStep={onStep} onBack={() => setScreen('result')} demoNote={demoNote}>
        <RecordPage
          key={saved.id}
          lang={lang}
          note={saved.interpretation}
          onNote={(text) => void saveExpInterpretation(saved.id, text)}
          hint={say('interpretationHint')}
          content={{
            aim: say('aim'),
            apparatus: say('apparatus').split(','),
            formula: say('formula'),
            table: { head: ['#', `${say('inputLabel')} (${say('inputUnit')})`], rows: rows.map((r, i) => [String(i + 1), r.x ?? '']) },
            working,
            result: say('result'),
            precautions: [say('precaution1')],
            errors: [say('error1')],
          }}
        />
      </ExpScreen>
    );
  }

  return (
    <ExpScreen
      lang={lang}
      title={t('result.title')}
      step="result"
      onStep={onStep}
      onBack={() => setScreen('setup')}
      demoNote={demoNote}
      dock={
        <>
          <button type="button" className="btn btn-secondary" onClick={() => setScreen('setup')}>
            {labT('lab.again')}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setScreen('viva')}>
            {t('result.toViva')}
          </button>
        </>
      }
    >
      <ResultHero label={say('resultLabel')} value={result.readings ? result.meanMm.toFixed(2) : '–'} error={`± ${result.errorMm.toFixed(2)}`} unit={say('unit')} />
      <MistakeCard
        lang={lang}
        cleanText={say('clean')}
        mistake={main ? { title: say(`${main.id}.title` as VernierKey), severity: main.severity, advice: say(`${main.id}.advice` as VernierKey) } : null}
      />
      <WorkingSteps steps={working} />
    </ExpScreen>
  );
}
