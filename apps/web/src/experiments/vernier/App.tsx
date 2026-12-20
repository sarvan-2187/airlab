import { ProfessorGuide } from '../../components/exp/ProfessorGuide';
import { useCallback, useState } from 'react';
import { experimentTitle, labT, t } from '@airlab/content';
import { vernierAgent, vernierNarration, vernierPoses, vernierT as say, vernierVivaFor } from '@airlab/content/experiments/vernier';
import type { ExpRun, Lang } from '@airlab/contracts';
import type { Entry, VernierResult } from '@airlab/physics/experiments/vernier';
import { PlayWorking } from '../../components/PlayWorking';
import { ExpScreen } from '../../components/exp/ExpScreen';
import { MistakeCard } from '../../components/exp/MistakeCard';
import { RecordPage } from '../../components/exp/RecordPage';
import { ResultHero } from '../../components/exp/ResultHero';
import { VivaRunner } from '../../components/exp/VivaRunner';
import { WorkingSteps } from '../../components/exp/WorkingSteps';
import type { Step } from '../../components/StepStrip';
import { saveExpInterpretation, saveExpRun } from '../../state/expRuns';
import type { ExperimentAppProps } from '../types';
import { Observations, Readings } from './Readings';
import { board, fields, figure, fixed, headline, mm, signed } from './format';
import { Practice } from './Practice';
import { Viewer } from './Viewer';
import type { Shape } from './camera';
import { Loupe } from './Instrument';
import './vernier.css';

type Screen = Step | 'setup' | 'manual' | 'practice';
type Saved = ExpRun<VernierResult>;

function Checks({ result }: { result: VernierResult }) {
  return (
    <section className="scard">
      <h2 className="card-title">{say('checking')}</h2>
      {result.rows.map((row, i) => (Object.keys(fields) as (keyof Entry)[]).map(key => {
        const ok = row.checks[key];
        if (ok === undefined || (key === 'lcMm' && i > 0)) return null;
        const unit = key === 'vsc' ? '' : say('unit');
        const digits = key === 'vsc' || key === 'msrMm' ? 0 : result.digits;
        return (
          <div key={key} className={ok ? 'v-check' : 'v-check is-off'}>
            <span>{key !== 'lcMm' && `${i + 1}. `}{say(fields[key])}</span>
            <b>{say(ok ? 'right' : 'wrong')} · {Number(row.student[key]!.toPrecision(13))} {unit}</b>
            {!ok && <small>{say('expected')} {fixed(row[key], digits)} {unit}</small>}
          </div>
        );
      }))}
    </section>
  );
}

export function App(props: ExperimentAppProps) {
  return <div className="vernier"><Experiment {...props} /></div>;
}

function Experiment({ lang, run, onExit }: ExperimentAppProps) {
  const prior = run as Saved | undefined;
  const [saved, setSaved] = useState(prior?.result.rows?.length ? prior : undefined);
  const [screen, setScreen] = useState<Screen>(saved ? 'result' : 'setup');
  const [playing, setPlaying] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const main = saved?.result.mistakes[0];
  const questionsFor = useCallback((language: Lang) => vernierVivaFor(main?.id ?? 'none', language), [main?.id]);
  function open(next: Screen) {
    setScreen(next);
    window.scrollTo(0, 0);
  }
  function finish(result: VernierResult, shape?: Shape) {
    const entry: Saved = {
      id: crypto.randomUUID(), experiment: 'vernier', savedAt: new Date().toISOString(),
      demo: !!shape, lang, headline: headline(result), mainMistake: result.mistakes[0]?.id,
      inputs: { ...(shape && { shape }), zeroErrorMm: result.zeroErrorMm, lcMm: result.lcMm, readings: JSON.stringify(result.rows.map(r => [r.msrMm, r.vsc])) },
      result, interpretation: '',
    };
    setSaved(entry);
    setStorageError(false);
    void saveExpRun(entry).catch(() => setStorageError(true));
    open('result');
  }
  const back = () => open('setup');
  if (screen === 'practice') return <Practice lang={lang} back={back} finish={finish} watch={(r, shape) => { finish(r, shape); setPlaying(true); }} />;
  if (screen === 'manual') return <Readings lang={lang} back={back} finish={finish} />;
  if (screen === 'setup' || !saved) {
    return (
      <ExpScreen lang={lang} title={experimentTitle('vernier')} onBack={onExit}>
        <ProfessorGuide id="vernier" lang={lang} />
        <section className="scard">
          <p className="text">{say('aim', lang)}</p>
          <button className="btn btn-primary" onClick={() => open('practice')}>{say('practice')}</button>
          <p className="text-muted">{say('practiceIntro')}</p>
          <button className="btn btn-secondary" onClick={() => open('manual')}>{say('manual')}</button>
          <p className="text-muted">{say('labIntro')}</p>
        </section>
        <section className="scard">
          <h2 className="card-title">{say('kit')}</h2>
          {vernierAgent.apparatus(lang).map(item => <div key={item.name}><strong>{item.name}</strong><p className="text-muted">{item.home}</p></div>)}
        </section>
        <section className="scard">
          <h2 className="card-title">{say('setup')}</h2>
          <p className="text">{say('intro')}</p>
          <p className="text-muted">{say('phone')}</p>
        </section>
      </ExpScreen>
    );
  }

  const { result } = saved;
  const { working, table, result: sentence } = board(result, lang);
  const demoNote = saved.demo ? labT('lab.demo') : undefined;
  const warning = storageError && <p role="alert" className="field-error">{say('savedError')}</p>;
  if (screen === 'viva') return (
    <VivaRunner lang={lang} questionsFor={questionsFor} subtitle={main && say(`${main.id}.title`)}
      onDone={() => open('record')} onBack={() => open('result')} onStep={open} />
  );
  if (screen === 'record') return (
    <ExpScreen lang={lang} title={t('record.title')} step="record" onStep={open} onBack={() => open('result')} demoNote={demoNote}>
      {warning}
      <RecordPage key={saved.id} lang={lang} note={saved.interpretation} hint={say('interpretationHint', lang)}
        onNote={text => {
          setSaved({ ...saved, interpretation: text });
          void saveExpInterpretation(saved.id, text).catch(() => setStorageError(true));
        }}
        content={{
          aim: say('aim', lang), apparatus: vernierAgent.apparatus(lang).map(item => item.name),
          formula: `${say('principle', lang)} ${say('formula')}`, table, working, result: sentence,
          precautions: [say('precaution1', lang), say('precaution2', lang)], errors: [say('error1', lang)],
        }} />
    </ExpScreen>
  );
  const clean = say(result.hasMismatch ? 'recheck' : 'clean', lang);
  return (
    <ExpScreen lang={lang} title={t('result.title')} step="result" onStep={open} onBack={back} demoNote={demoNote}
      dock={<>
        <button className="btn btn-secondary" onClick={() => open(saved.demo ? 'practice' : 'manual')}>{saved.demo ? say('next') : labT('lab.again')}</button>
        <button className="btn btn-primary" onClick={() => open('viva')}>{t('result.toViva')}</button>
      </>}>
      <ResultHero label={say('resultLabel', lang)} value={fixed(result.meanMm, result.digits)}
        error={`± ${fixed(result.errorMm, result.digits)}`} unit={say('unit')}
        stats={[[say('count'), String(result.readings)], [say('lc'), mm(result.lcMm, result.digits)],
          [say('zero'), signed(result.zeroErrorMm, result.digits)]]} />
      {warning}
      <section className="scard"><p className="text">{sentence}</p>
        {!saved.demo && <p className="text-muted">{say('fromScale')}</p>}
      </section>
      <MistakeCard lang={lang} cleanText={clean}
        mistake={main ? { title: say(`${main.id}.title`), figure: figure(main), severity: main.severity, advice: say(`${main.id}.advice`) }
          : result.hasMismatch ? { title: say('checkAgain'), severity: 'warn', advice: say('recheck') } : null}
        adviceLocal={main ? say(`${main.id}.advice`, lang) : result.hasMismatch ? clean : undefined} />
      {saved.demo && (
        <section className="scard">
          <h2 className="card-title">{say('match')} · {result.rows[0]!.vsc}</h2>
          <Viewer round={{ diameterMm: result.meanMm, zeroErrorMm: result.zeroErrorMm }}
            gapMm={result.meanMm} closed={false} shape={saved.inputs.shape === 'cylinder' ? 'cylinder' : 'sphere'} />
          <Loupe gapMm={result.meanMm} zeroErrorMm={result.zeroErrorMm} reveal />
        </section>
      )}
      <Checks result={result} />
      <Observations result={result} lang={lang} />
      <WorkingSteps steps={working} onPlay={() => setPlaying(true)} />
      {playing && (
        <PlayWorking lang={lang} steps={working} poses={vernierPoses}
          narration={vernierNarration(result, lang)} onClose={() => setPlaying(false)} />
      )}
    </ExpScreen>
  );
}
