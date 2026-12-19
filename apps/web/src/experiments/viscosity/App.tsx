// viscosity: Setup → Capture → Result → Viva → Record, built from the shared
// blocks. The capture here is a readings table; a camera or microphone
// experiment swaps it for src/sensors (cameraFrames, audioInput, tapPoints).
import { useCallback, useState } from 'react';
import { experimentTitle, labT, t } from '@airlab/content';
import { viscosityT, viscosityVivaFor } from '@airlab/content/experiments/viscosity';
import type { ViscosityKey } from '@airlab/content/experiments/viscosity';
import type { ExpRun } from '@airlab/contracts';
import { analyseViscosity } from '@airlab/physics/experiments/viscosity';
import type { ViscosityResult } from '@airlab/physics/experiments/viscosity';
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
type Saved = { id: string; result: ViscosityResult; demo: boolean; interpretation: string };

const COLUMNS: ReadingColumn[] = [{ key: 'x', label: viscosityT('inputLabel'), unit: viscosityT('inputUnit'), min: 0, max: 1000 }];

export function App({ lang, run, onExit }: ExperimentAppProps) {
  const say = (key: ViscosityKey) => viscosityT(key, lang);
  const [screen, setScreen] = useState<Screen>(run ? 'result' : 'setup');
  const [rows, setRows] = useState<Record<string, string>[]>([{}, {}, {}]);
  const [saved, setSaved] = useState<Saved | null>(
    run ? { id: run.id, result: run.result as ViscosityResult, demo: run.demo, interpretation: run.interpretation } : null,
  );

  async function analyse(demo: boolean, input = rows) {
    const values = completeRows(COLUMNS, input).map((r) => r.x ?? 0);
    const result = analyseViscosity(values);
    const entry: ExpRun<ViscosityResult> = {
      id: crypto.randomUUID(),
      experiment: 'viscosity',
      savedAt: new Date().toISOString(),
      demo,
      lang,
      headline: `${result.value.toFixed(2)} ${say('unit')}`,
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
  const questionsFor = useCallback((l: typeof lang) => viscosityVivaFor(saved?.result.mistakes[0]?.id ?? 'none', l), [saved]);
  const working = saved
    ? [
        { label: say('working.mean'), line: `${saved.result.value.toFixed(3)} ${say('unit')}` },
        { label: say('working.error'), line: `± ${saved.result.error.toFixed(3)} ${say('unit')}` },
      ]
    : [];

  if (screen === 'setup' || !saved) {
    return (
      <ExpScreen
        lang={lang}
        title={experimentTitle('viscosity')}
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
      <ResultHero label={say('resultLabel')} value={result.readings ? result.value.toFixed(2) : '–'} error={`± ${result.error.toFixed(2)}`} unit={say('unit')} />
      <MistakeCard
        lang={lang}
        cleanText={say('clean')}
        mistake={main ? { title: say(`${main.id}.title` as ViscosityKey), severity: main.severity, advice: say(`${main.id}.advice` as ViscosityKey) } : null}
      />
      <WorkingSteps steps={working} />
    </ExpScreen>
  );
}
