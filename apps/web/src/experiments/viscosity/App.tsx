import {useState} from 'react';
import {labT} from '@airlab/content';
import {viscosityT as t,advice} from '@airlab/content/experiments/viscosity';
import type {Measurement} from '@airlab/physics/experiments/viscosity';
import {ExpScreen} from '../../components/exp/ExpScreen';
import {ResultHero} from '../../components/exp/ResultHero';
import {MistakeCard} from '../../components/exp/MistakeCard';
import type {ExperimentAppProps} from '../types';
import {Demo,Jar} from './Demo';
import './viscosity.css';

export function App({lang,onExit}:ExperimentAppProps){
  const [r,finish]=useState<Measurement|null>(null);
  if(!r) return <Demo lang={lang} back={onExit} finish={finish}/>;
  const main=r.mistakes[0];
  return <ExpScreen lang={lang} title={t('eta',lang)} onBack={()=>finish(null)} demoNote={labT('lab.demo')}>
    <ResultHero label={t('mean',lang)} value={r.eta.toFixed(3)} unit={t('unit')} />
    <section className="scard"><Jar diameter={r.setup.diameterM} width={r.setup.jarDiameterM} result={r}/></section>
    <MistakeCard lang={lang} cleanText={t('clean',lang)} mistake={main?{title:t(main.id,lang),severity:main.severity,advice:advice(main.id,lang)}:null}/>
  </ExpScreen>;
}
