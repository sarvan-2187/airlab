import {useState} from 'react';
import {labT} from '@airlab/content';
import {viscosityT as t,} from '@airlab/content/experiments/viscosity';
import {defaults,type Measurement} from '@airlab/physics/experiments/viscosity';
import {ExpScreen} from '../../components/exp/ExpScreen';
import {Result} from './Result';
import {entry} from './report';
import {saveExpRun} from '../../state/expRuns';
import type {ExpRun} from '@airlab/contracts';
import type {ExperimentAppProps} from '../types';
import {Demo} from './Demo';
import {Capture} from './Capture';
import {Setup} from './Setup';
import {saveSettings,loadSettings} from '../../state/settings';
import './viscosity.css';

export function App({lang:initial,onExit,run}:ExperimentAppProps){
  const [saved,set]=useState<ExpRun<Measurement>|null>(()=>run && (run.result as Measurement)?.drops?run as ExpRun<Measurement>:null);
  const [failed,warn]=useState(false);
  const r=saved?.result;
  const [lang,setLang]=useState(run?.lang??initial);
  const [settings,change]=useState(defaults);
  const [mode,go]=useState<'setup'|'demo'|'capture'>('setup');
  function back(){set(null);go('setup');window.scrollTo(0,0);}
  function finish(value:Measurement){
    const item=entry(value,lang,mode==='demo');
    set(item);warn(false);window.scrollTo(0,0);
    void saveExpRun(item).catch(()=>warn(true));
  }
  if(!r && mode==='demo') return <Demo lang={lang} back={back} finish={finish}/>;
  if(!r && mode==='capture') return <Capture lang={lang} settings={settings} back={back} finish={finish}/>;
  if(!r) return <Setup lang={lang} value={settings} change={change} pick={l=>{setLang(l);saveSettings({lengthM:1,...loadSettings(),lang:l});}}
    start={()=>go('capture')} demo={()=>go('demo')} back={onExit}/>;
  return <ExpScreen lang={lang} title={t('eta')} onBack={back} demoNote={saved?.demo?labT('lab.demo'):undefined}
    dock={<button className="btn btn-secondary" onClick={back}>{labT('lab.again')}</button>}>
    {failed && <p className="field-error" role="alert">{t('saveError')}</p>}
    <Result r={r} lang={lang}/>
  </ExpScreen>;
}
