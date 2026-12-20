import {useState} from 'react';
import {experimentTitle,labT} from '@airlab/content';
import {viscosityT as t} from '@airlab/content/experiments/viscosity';
import type {Lang} from '@airlab/contracts';
import type {Measurement} from '@airlab/physics/experiments/viscosity';
import {ExpScreen} from '../../components/exp/ExpScreen';
import {Bench} from './Bench';
import {demoDefaults,runDemo} from './demo';

export function Demo({lang,back,finish}:{lang:Lang;back:()=>void;finish:(r:Measurement)=>void}){
  const [o,set]=useState(demoDefaults);
  return <ExpScreen lang={lang} title={experimentTitle('viscosity')} onBack={back} demoNote={labT('lab.demo')}
    dock={<button className="btn btn-primary" onClick={()=>finish(runDemo(o))}>{t('run')}</button>}>
    <section className="scard visc">
      <p>{t('simulation')}</p>
      <Bench options={o}/>
      <p className="text-muted">{t(o.top?'fromTop':'steadyFirst')}</p>
      <label>{t('bead')} · {(o.big?6:o.diameterM*1000).toFixed(1)} {t('size')}
        <input type="range" min="3" max="5" step=".1" disabled={o.big} value={o.diameterM*1000} onChange={e=>set({...o,diameterM:e.target.valueAsNumber/1000})}/></label>
      <label>{t('target')} · {o.eta.toFixed(3)} {t('unit')}
        <input type="range" min=".45" max="1" step=".001" value={o.eta} onChange={e=>set({...o,eta:e.target.valueAsNumber})}/></label>
      <label>{t('drops')} · {o.count}
        <input type="range" min="1" max="3" value={o.count} onChange={e=>set({...o,count:e.target.valueAsNumber})}/></label>
    </section>
    <section className="scard visc"><h2 className="card-title">{t('tryMistake')}</h2>
      {(['top','big','dim','narrow','bubble'] as const).map(k=><label className="vis-toggle" key={k}>
        {t(k==='bubble'?'oneBubble':k)}<input className="switch" type="checkbox" role="switch" checked={o[k]} onChange={()=>set({...o,[k]:!o[k]})}/>
      </label>)}
    </section>
  </ExpScreen>;
}
