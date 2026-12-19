import {useState} from 'react';
import {labT} from '@airlab/content';
import {viscosityT as t,advice} from '@airlab/content/experiments/viscosity';
import {defaults,type Measurement} from '@airlab/physics/experiments/viscosity';
import {ExpScreen} from '../../components/exp/ExpScreen';
import {ResultHero} from '../../components/exp/ResultHero';
import {MistakeCard} from '../../components/exp/MistakeCard';
import type {ExperimentAppProps} from '../types';
import {Demo,Jar} from './Demo';
import {Setup} from './Setup';
import {saveSettings,loadSettings} from '../../state/settings';
import './viscosity.css';

export function App({lang:initial,onExit}:ExperimentAppProps){
  const [r,finish]=useState<Measurement|null>(null);
  const [lang,setLang]=useState(initial);
  const [settings,change]=useState(defaults);
  const [mode,go]=useState<'setup'|'demo'|'capture'>('setup');
  const back=()=>go('setup');
  if(!r && mode==='demo') return <Demo lang={lang} back={back} finish={finish}/>;
  if(!r && mode==='capture') return <ExpScreen lang={lang} title={t('capture')} onBack={back}><section className="scard">{t('phone')}</section></ExpScreen>;
  if(!r) return <Setup lang={lang} value={settings} change={change} pick={l=>{setLang(l);saveSettings({lengthM:1,...loadSettings(),lang:l});}}
    start={()=>go('capture')} demo={()=>go('demo')} back={onExit}/>;
  const main=r.mistakes[0];
  return <ExpScreen lang={lang} title={t('eta',lang)} onBack={()=>finish(null)} demoNote={labT('lab.demo')}>
    <ResultHero label={t('mean',lang)} value={r.eta.toFixed(3)} unit={t('unit')} />
    <section className="scard"><Jar diameter={r.setup.diameterM} width={r.setup.jarDiameterM} result={r}/></section>
    <MistakeCard lang={lang} cleanText={t('clean',lang)} mistake={main?{title:t(main.id,lang),severity:main.severity,advice:advice(main.id,lang)}:null}/>
  </ExpScreen>;
}
