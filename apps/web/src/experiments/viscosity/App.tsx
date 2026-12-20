import {useEffect,useState,useCallback,type CSSProperties} from 'react';
import { ExpCoach } from '../../components/exp/ExpCoach';
import { dropsCoach } from '@airlab/physics/expCoach';
import {PlayWorking} from '../../components/PlayWorking';
import {VivaRunner} from '../../components/exp/VivaRunner';
import {RecordPage} from '../../components/exp/RecordPage';
import type {Step} from '../../components/StepStrip';
import {lesson} from './lesson';
import {labT,t as common} from '@airlab/content';
import {viscosityT as t,viscosityVivaFor,advice} from '@airlab/content/experiments/viscosity';
import {defaults,type Measurement} from '@airlab/physics/experiments/viscosity';
import {ExpScreen} from '../../components/exp/ExpScreen';
import {Result} from './Result';
import {entry} from './report';
import {saveExpRun,saveExpInterpretation} from '../../state/expRuns';
import type {ExpRun} from '@airlab/contracts';
import type {ExperimentAppProps} from '../types';
import {Demo} from './DemoPanel';
import {connection} from './errors';
import {Capture} from './Capture';
import {Setup} from './Setup';
import './viscosity.css';

export function App({lang:initial,onExit,onSettings,run}:ExperimentAppProps){
  const [saved,set]=useState<ExpRun<Measurement>|null>(()=>run && (run.result as Measurement)?.drops?run as ExpRun<Measurement>:null);
  const [online,update]=useState(navigator.onLine);
  useEffect(()=>{
    function sync(){update(navigator.onLine);}
    window.addEventListener('online',sync);window.addEventListener('offline',sync);
    return ()=>{window.removeEventListener('online',sync);window.removeEventListener('offline',sync);};
  },[]);
  const [failed,warn]=useState(false);
  const r=saved?.result;
  const lang=run?.lang??initial;
  const [settings,change]=useState(defaults);
  const [mode,go]=useState<'setup'|'demo'|'capture'>('setup');
  const [step,setStep]=useState<Step>('result');
  const [playing,play]=useState(false);
  const questionsFor=useCallback((l:typeof lang)=>viscosityVivaFor(r?.mistakes[0]?.id??'none',l),[r]);
  function open(next:Step){setStep(next);window.scrollTo(0,0);}
  function back(){set(null);go('setup');window.scrollTo(0,0);}
  function finish(value:Measurement){
    const item=entry(value,lang,mode==='demo');
    set(item);warn(false);window.scrollTo(0,0);
    void saveExpRun(item).catch(()=>warn(true));
  }
  if(!r && mode==='demo') return <Demo lang={lang} back={back} finish={finish}/>;
  if(!r && mode==='capture') return <Capture lang={lang} settings={settings} demo={()=>go('demo')} back={back} finish={finish}/>;
  if(!r) return <Setup offline={!!connection(online)} lang={lang} value={settings} change={change}
    start={()=>go('capture')} demo={()=>go('demo')} back={onExit} settings={onSettings}/>;
  const b=lesson(r,lang);
  const demoNote=saved?.demo?labT('lab.demo'):undefined;
  if(step==='viva') return <VivaRunner lang={lang} questionsFor={questionsFor} subtitle={demoNote}
    onBack={()=>open('result')} onDone={()=>open('record')} onStep={open}/>;
  if(step==='record' && saved) return <ExpScreen lang={lang} title={common('record.title')} step="record" onStep={open}
    onBack={()=>open('result')} demoNote={demoNote}>
    {failed && <p role="alert">{t('saveError')}</p>}
    <RecordPage key={saved.id} lang={lang} content={b.content} note={saved.interpretation} hint={t('interpretationHint',lang)}
      onNote={interpretation=>{
        set({...saved,interpretation});
        void saveExpInterpretation(saved.id,interpretation).catch(()=>warn(true));
      }}/>
  </ExpScreen>;
  const main=r.mistakes[0];
  return <ExpScreen lang={lang} title={t('eta')} step="result" onStep={open} onBack={back} demoNote={demoNote}
    coach={<ExpCoach id="viscosity" lang={lang} summary={dropsCoach(r)} thing="ball" point={main?{title:t(main.id,lang),advice:advice(main.id,lang)}:null}
      onRedo={back} onMore={back} onViva={()=>open('viva')}/>}
    dock={<><button className="btn btn-secondary" onClick={back}>{labT('lab.again')}</button><button className="btn btn-primary" onClick={()=>open('viva')}>{common('result.toViva')}</button></>}>
    {failed && <p className="field-error" role="alert">{t('saveError')}</p>}
    <Result r={r} lang={lang} play={()=>play(true)}/>
    {playing && <div className="vis-reel" style={{'--vis-fall':b.timing} as CSSProperties}>
      <PlayWorking lang={lang} steps={b.steps} poses={b.poses} narration={b.narration} onClose={()=>play(false)}/>
    </div>}
  </ExpScreen>;
}
