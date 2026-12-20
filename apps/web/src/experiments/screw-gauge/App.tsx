import { ExperimentSetup } from '../../components/exp/ExperimentSetup';
import { ExpCoach } from '../../components/exp/ExpCoach';
import { screwGaugeCoach } from '@airlab/physics/expCoach';
// screw-gauge: Setup → Result → Viva → Record, built from the shared blocks.
// Mode 2, "Check my readings": the student types the manual's table and AirLab
// redoes every row with the physics (packages/physics screw-gauge).
import { useCallback, useLayoutEffect, useState } from 'react';
import { experimentTitle, labT, t } from '@airlab/content';
import {
  SCREW_GAUGE_ERRORS,
  SCREW_GAUGE_PRECAUTIONS,
  screwGaugeAgent,
  screwGaugeReel,
  screwGaugeT,
  screwGaugeVivaFor,
} from '@airlab/content/experiments/screw-gauge';
import type { ScrewGaugeKey } from '@airlab/content/experiments/screw-gauge';
import type { ExpRun, Lang } from '@airlab/contracts';
import { analyseScrewGauge } from '@airlab/physics/experiments/screw-gauge';
import type { ScrewGaugeResult, ScrewGaugeSetup, ScrewGaugeTrial } from '@airlab/physics/experiments/screw-gauge';
import { PlayWorking } from '../../components/PlayWorking';
import { ExpScreen } from '../../components/exp/ExpScreen';
import { MistakeCard } from '../../components/exp/MistakeCard';
import { ReadingsTable } from '../../components/exp/ReadingsTable';
import { parseReading } from '../../components/exp/readings';
import type { ReadingColumn } from '../../components/exp/readings';
import { RecordPage } from '../../components/exp/RecordPage';
import { ResultHero } from '../../components/exp/ResultHero';
import { VivaRunner } from '../../components/exp/VivaRunner';
import { WorkingSteps } from '../../components/exp/WorkingSteps';
import type { WorkingLine } from '../../components/exp/WorkingSteps';
import type { Step } from '../../components/StepStrip';
import { saveExpInterpretation, saveExpRun } from '../../state/expRuns';
import type { ExperimentAppProps } from '../types';
import { demoTable } from './demo';
import { GaugePreview } from './GaugePreview';
import { Practice } from './Practice';

type Screen = 'readings' | 'model' | 'setup' | 'result' | 'viva' | 'record';
type Measured = 'wire' | 'sheet';
type Saved = { id: string; result: ScrewGaugeResult; measured: Measured; demo: boolean; interpretation: string; pitchMm: number; divisions: number };

const S = (key: ScrewGaugeKey) => screwGaugeT(key);
const GAUGE: ReadingColumn[] = [
  { key: 'pitch', label: S('pitchLabel'), unit: 'mm', min: 0.05, max: 2 },
  { key: 'divisions', label: S('divisionsLabel'), unit: 'div', min: 10, max: 200 },
  { key: 'closed', label: S('closedLabel'), unit: 'div', min: 0, max: 199 },
  { key: 'lc', label: S('lcLabel'), unit: 'mm', min: 0.0005, max: 1 },
  { key: 'ze', label: S('zeLabel'), unit: 'mm', min: -1, max: 1 },
];
const TABLE: ReadingColumn[] = [
  { key: 'psr', label: S('psrLabel'), unit: 'mm', min: 0, max: 25 },
  { key: 'csr', label: S('csrLabel'), unit: 'div', min: 0, max: 199 },
  { key: 'reading', label: `${S('readingLabel')} (${S('optional')})`, unit: 'mm', min: 0, max: 26 },
  { key: 'corrected', label: `${S('correctedLabel')} (${S('optional')})`, unit: 'mm', min: -1, max: 27 },
];

function num(row: Record<string, string> | undefined, col: ReadingColumn): number | undefined {
  const c = parseReading(row?.[col.key] ?? '', col);
  return c.ok ? c.value : undefined;
}
const colOf = (cols: ReadingColumn[], key: string) => cols.find((c) => c.key === key) as ReadingColumn;

/** The gauge row and the readings table, parsed. Rows without both PSR and CSR are left out. */
export function parseTable(gaugeRow: Record<string, string>, rows: Record<string, string>[]) {
  const g = (k: string) => num(gaugeRow, colOf(GAUGE, k));
  const setup: ScrewGaugeSetup = { pitchMm: g('pitch'), circularDivisions: g('divisions'), closedDiv: g('closed') };
  const fromPitch = setup.pitchMm && setup.circularDivisions ? setup.pitchMm / setup.circularDivisions : undefined;
  const lcMm = g('lc') ?? fromPitch;
  const zeroErrorMm = g('ze') ?? 0;
  const trials: ScrewGaugeTrial[] = [];
  for (const r of rows) {
    const psrMm = num(r, colOf(TABLE, 'psr'));
    const csrDiv = num(r, colOf(TABLE, 'csr'));
    if (psrMm === undefined || csrDiv === undefined) continue;
    const t: ScrewGaugeTrial = { psrMm, csrDiv };
    const reading = num(r, colOf(TABLE, 'reading'));
    const corrected = num(r, colOf(TABLE, 'corrected'));
    if (reading !== undefined) t.readingMm = reading;
    if (corrected !== undefined) t.correctedMm = corrected;
    trials.push(t);
  }
  return { setup, lcMm, zeroErrorMm, trials };
}

const rangeHint = (c: ReadingColumn) =>
  S('rangeHint').replace('{min}', String(c.min)).replace('{max}', String(c.max)).replace('{unit}', c.unit);
const fmt = (v: number, d: number) => v.toFixed(d);
const signed = (v: number, d: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(d)}`;

function workingOf(r: ScrewGaugeResult): WorkingLine[] {
  const d = r.decimals;
  const first = r.rows[0];
  return [
    { label: S('working.lc'), line: `LC = ${fmt(r.lcMm, d + 1)} mm` },
    { label: S('working.ze'), line: `${signed(r.zeroErrorMm, d)} mm` },
    ...(first
      ? [
          { label: S('working.reading'), line: `${fmt(first.psrMm, 2)} + ${first.csrDiv} × ${fmt(r.lcMm, d)} = ${fmt(first.readingMm, d)} mm` },
          { label: S('working.corrected'), line: `${fmt(first.readingMm, d)} − (${signed(r.zeroErrorMm, d)}) = ${fmt(first.correctedMm, d)} mm` },
        ]
      : []),
    { label: S('working.mean'), line: `${fmt(r.meanMm, d)} mm` },
    { label: S('working.error'), line: `± ${fmt(r.uncertaintyMm, d)} mm` },
  ];
}

function mark(ok: boolean | null): string {
  return ok === null ? S('rowBlank') : ok ? S('rowOk') : S('rowWrong');
}

export function App({ lang, run, onExit }: ExperimentAppProps) {
  const say = (key: ScrewGaugeKey) => screwGaugeT(key, lang);
  const [screen, setScreen] = useState<Screen>(run ? 'result' : 'setup');
  const [mode, setMode] = useState<'check' | 'practise'>('check');
  const [playing, setPlaying] = useState(false);
  const [measured, setMeasured] = useState<Measured>('wire');
  const [gauge, setGauge] = useState<Record<string, string>[]>([{}]);
  const [rows, setRows] = useState<Record<string, string>[]>([{}, {}, {}, {}]);
  const [saved, setSaved] = useState<Saved | null>(
    run
      ? {
          id: run.id,
          result: run.result as ScrewGaugeResult,
          measured: run.inputs.measured === 'sheet' ? 'sheet' : 'wire',
          demo: run.demo,
          interpretation: run.interpretation,
          pitchMm: Number(run.inputs.pitchMm) || 0.5,
          divisions: Number(run.inputs.divisions) || 50,
        }
      : null,
  );

  async function analyse(demo: boolean, gaugeRow = gauge[0] ?? {}, input = rows, what = measured) {
    const p = parseTable(gaugeRow, input);
    if (p.lcMm === undefined) return; // ReadingsTable already outlines the empty least count
    const result = analyseScrewGauge(p.trials, p.zeroErrorMm, p.lcMm, p.setup);
    const divisions = p.setup.circularDivisions ?? 50;
    const pitchMm = p.setup.pitchMm ?? result.lcMm * divisions;
    const entry: ExpRun<ScrewGaugeResult> = {
      id: crypto.randomUUID(),
      experiment: 'screw-gauge',
      savedAt: new Date().toISOString(),
      demo,
      lang,
      headline: `${fmt(result.meanMm, result.decimals)} ± ${fmt(result.uncertaintyMm, result.decimals)} mm`,
      mainMistake: result.mistakes[0]?.id,
      inputs: { measured: what, readings: result.trials, lcMm: result.lcMm, zeroErrorMm: result.zeroErrorMm, pitchMm, divisions },
      result,
      interpretation: '',
    };
    await saveExpRun(entry);
    setSaved({ id: entry.id, result, measured: what, demo, interpretation: '', pitchMm, divisions });
    setScreen('result');
  }

  function demo(mistake: boolean) {
    const d = demoTable(mistake);
    setMeasured('wire');
    setGauge([d.gauge]);
    setRows(d.rows);
    void analyse(true, d.gauge, d.rows, 'wire');
  }

  const onStep = (s: Step) => setScreen(s);
  const questionsFor = useCallback((l: Lang) => screwGaugeVivaFor(saved?.result.mistakes[0]?.id ?? 'none', l), [saved]);

  useLayoutEffect(() => { window.scrollTo(0, 0); }, [screen, mode]);
  if (screen === 'model') return <GaugePreview lang={lang} back={() => setScreen('setup')} />;

  const modeSwitch = (
    <div className="seg" role="group" aria-label={say('title')}>
      {(['check', 'practise'] as const).map((m) => (
        <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>
          {say(m === 'check' ? 'modeCheck' : 'modePractise')}
        </button>
      ))}
    </div>
  );

  const toSetup = () => setScreen('setup');
  if (screen === 'setup') {
    return (
      <ExperimentSetup id="screw-gauge" aim={labT('kit.screw')} lang={lang} kit={screwGaugeAgent.apparatus('en')}
        onBack={onExit} onDemo={() => setScreen('model')}
        onStart={() => { setMode('check'); setScreen('readings'); }}>
        <section className="scard">
          <h2 className="card-title">{labT('kit.before')}</h2>
          <p className="text">{labT('kit.ratchet')}</p>
          <p className="text-muted">{labT('kit.screwDemo')}</p>
          <button type="button" className="btn btn-secondary" onClick={() => { setMode('practise'); setScreen('readings'); }}>
            {say('modePractise')}
          </button>
        </section>
      </ExperimentSetup>
    );
  }
  if (screen === 'readings' && mode === 'practise') {
    return (
      <ExpScreen lang={lang} title={experimentTitle('screw-gauge')} onBack={toSetup}>
        {modeSwitch}
        <p className="text-muted">{say('modePractiseLine')}</p>
        <Practice lang={lang} />
      </ExpScreen>
    );
  }

  if (screen === 'readings' || !saved) {
    return (
      <ExpScreen
        lang={lang}
        title={experimentTitle('screw-gauge')}
        onBack={toSetup}
        dock={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => demo(false)}>
              {say('demo')}
            </button>
            <button type="button" className="btn btn-primary" onClick={() => void analyse(false)}>
              {say('analyse')}
            </button>
          </>
        }
      >
        {modeSwitch}
        <section className="scard">
          <h2 className="card-title">{say('modeCheck')}</h2>
          <p className="text-muted">{say('modeCheckLine')}</p>
          <div className="seg" role="group" aria-label={say('objectLabel')}>
            {(['wire', 'sheet'] as const).map((m) => (
              <button key={m} type="button" aria-pressed={measured === m} onClick={() => setMeasured(m)}>
                {say(m === 'wire' ? 'objectWire' : 'objectSheet')}
              </button>
            ))}
          </div>
        </section>
        <section className="scard">
          <p className="text-muted">{say('zeHint')}</p>
          <ReadingsTable columns={GAUGE} rows={gauge} onChange={(g) => setGauge(g.slice(0, 1))} hint={rangeHint} addLabel={say('addRow')} minRows={1} />
        </section>
        <section className="scard">
          <ReadingsTable columns={TABLE} rows={rows} onChange={setRows} hint={rangeHint} addLabel={say('addRow')} minRows={1} />
        </section>
        <button type="button" className="btn btn-secondary btn-block" onClick={() => demo(true)}>
          {say('demoMistake')}
        </button>
      </ExpScreen>
    );
  }

  const { result } = saved;
  const d = result.decimals;
  const main = result.mistakes[0];
  const demoNote = saved.demo ? labT('lab.demo') : undefined;
  const working = workingOf(result);
  const value = result.trials ? fmt(result.meanMm, d) : '–';
  const resultLine = `${say(saved.measured === 'wire' ? 'resultWire' : 'resultSheet')} ${value} ± ${fmt(result.uncertaintyMm, d)} mm.`;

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
            aim: `${say('aim')} ${say('notDone')}`,
            apparatus: say('apparatus').split(',').map((s) => s.trim()),
            formula: say('formula'),
            table: {
              head: [say('tableNo'), say('tablePsr'), say('tableCsr'), say('tableReading'), say('tableCorrected')],
              rows: result.rows.map((r, i) => [String(i + 1), fmt(r.psrMm, 2), String(r.csrDiv), fmt(r.readingMm, d), fmt(r.correctedMm, d)]),
            },
            working,
            result: resultLine,
            precautions: SCREW_GAUGE_PRECAUTIONS.map((k) => say(k)),
            errors: SCREW_GAUGE_ERRORS.map((k) => say(k)),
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
      coach={<ExpCoach id="screw-gauge" lang={lang} summary={screwGaugeCoach(result)}
        point={main ? { title: say(`${main.id}.title`), advice: say(`${main.id}.advice`) } : null}
        onRedo={() => setScreen('readings')} onMore={() => setScreen('readings')} onViva={() => setScreen('viva')} />}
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
      <ResultHero
        label={say(saved.measured === 'wire' ? 'objectWire' : 'objectSheet')}
        value={value}
        error={`± ${fmt(result.uncertaintyMm, d)}`}
        unit={say('unit')}
        stats={[
          [say('lcLabel'), `${fmt(result.lcMm, d + 1)} mm`],
          [say('working.ze'), `${signed(result.zeroErrorMm, d)} mm`],
          ['n', String(result.trials)],
        ]}
      />
      <MistakeCard
        lang={lang}
        cleanText={say('clean')}
        mistake={main ? { title: screwGaugeT(`${main.id}.title`), severity: main.severity, advice: screwGaugeT(`${main.id}.advice`) } : null}
        adviceLocal={main && lang !== 'en' ? say(`${main.id}.advice`) : undefined}
      />
      <section className="scard">
        <h2 className="card-title">{say('rowsTitle')}</h2>
        <ol className="working">
          {result.rows.map((r, i) => (
            <li key={i}>
              <span className="text-muted">
                {fmt(r.psrMm, 2)} + {r.csrDiv} × {fmt(result.lcMm, d)} = {fmt(r.readingMm, d)} · {mark(r.readingOk)}
              </span>
              <span className="num">
                {fmt(r.correctedMm, d)} mm · {mark(r.correctedOk)}
              </span>
            </li>
          ))}
        </ol>
      </section>
      <WorkingSteps steps={working} onPlay={result.rows[0] ? () => setPlaying(true) : undefined} />
      {playing && result.rows[0] && (() => {
        const first = result.rows[0];
        const reel = screwGaugeReel(
          {
            pitchMm: saved.pitchMm,
            divisions: saved.divisions,
            lcMm: result.lcMm,
            zeroErrorMm: result.zeroErrorMm,
            psrMm: first.psrMm,
            csrDiv: first.csrDiv,
            readingMm: first.readingMm,
            correctedMm: first.correctedMm,
            meanMm: result.meanMm,
            uncertaintyMm: result.uncertaintyMm,
            decimals: d,
          },
          lang,
        );
        return <PlayWorking lang={lang} steps={reel.steps} narration={reel.narration} meaning={resultLine} onClose={() => setPlaying(false)} />;
      })()}
    </ExpScreen>
  );
}
