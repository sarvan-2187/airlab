import {useState} from 'react';
import {experimentTitle,labT} from '@airlab/content';
import {viscosityT as t} from '@airlab/content/experiments/viscosity';
import type {Lang} from '@airlab/contracts';
import {gapM,type Measurement} from '@airlab/physics/experiments/viscosity';
import {ExpScreen} from '../../components/exp/ExpScreen';
import {demoDefaults,runDemo} from './demo';

export function Jar({diameter, width, result}:{diameter:number;width:number;result?:Measurement}){
  const half=width*600;
  const points=result?.drops.at(-1)?.filter(p=>p.found)??[];
  return <svg aria-hidden="true" viewBox="0 0 300 232" style={{width:'100%',maxHeight:230,color:'inherit'}}>
    <defs>
      <linearGradient id="glass"><stop stopColor="#268fbc" stopOpacity=".52"/><stop offset=".24" stopColor="#6cdbec" stopOpacity=".18"/><stop offset="1" stopColor="#2394be" stopOpacity=".45"/></linearGradient>
      <radialGradient id="ball" cx=".35" cy=".3" r=".7"><stop stopColor="#ffefbd"/><stop offset=".4" stopColor="#ff6545"/><stop offset="1" stopColor="#bb302a"/></radialGradient>
    </defs>
    <ellipse cx="150" cy="221" rx={half+15} ry="6" fill="currentColor" opacity=".09"/>
    <rect x={150-half} y="22" width={2*half} height="197" rx="6" fill="url(#glass)"/>
    <path d={`M${150-half} 9v202q0 10 10 10h${2*half-20}q10 0 10-10V9`} stroke="currentColor" opacity=".55" strokeWidth="2" fill="none"/>
    <ellipse cx="150" cy="9" rx={half} ry="5" fill="none" stroke="currentColor" opacity=".5"/>
    <ellipse cx="150" cy="24" rx={half} ry="4" fill="#55c5de" opacity=".55"/>
    {Array.from({length:16},(_,i)=><path key={i} d={`M214 ${30+i*12}h${i%5?6:13}`} stroke="currentColor" opacity=".55"/>)}
    <text x="232" y="124" fontSize="13" fill="currentColor">{gapM*100} {t('cm')}</text>
    <path d="M150 36V210" stroke="currentColor" strokeDasharray="2 6" opacity=".32"/>
    <circle cx="150" cy={30+(points.at(-1)?.y??0)*1200} r={diameter*850} fill="url(#ball)">
      {points.length>1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
        <animate attributeName="cy" values={points.map(p=>30+p.y*1200).join(';')} dur="2.5s" repeatCount="indefinite"/>}
    </circle>
  </svg>;
}

export function Demo({lang,back,finish}:{lang:Lang;back:()=>void;finish:(r:Measurement)=>void}){
  const [o,set]=useState(demoDefaults);
  return <ExpScreen lang={lang} title={experimentTitle('viscosity')} onBack={back} demoNote={labT('lab.demo')}
    dock={<button className="btn btn-primary" onClick={()=>finish(runDemo(o))}>{t('run')}</button>}>
    <section className="scard visc">
      <p>{t('simulation')}</p>
      <Jar diameter={o.big?.006:o.diameterM} width={o.narrow?.025:o.big?.08:.05}/>
      <label>{t('bead')} · {(o.big?6:o.diameterM*1000).toFixed(1)} {t('size')}
        <input type="range" min="3" max="5" step=".1" disabled={o.big} value={o.diameterM*1000} onChange={e=>set({...o,diameterM:e.target.valueAsNumber/1000})}/></label>
      <label>{t('target')} · {o.eta.toFixed(3)} {t('unit')}
        <input type="range" min=".45" max="1" step=".001" value={o.eta} onChange={e=>set({...o,eta:e.target.valueAsNumber})}/></label>
      <label>{t('drops')} · {o.count}
        <input type="range" min="1" max="3" value={o.count} onChange={e=>set({...o,count:e.target.valueAsNumber})}/></label>
    </section>
    <section className="scard visc"><h2 className="card-title">{t('tryMistake')}</h2>
      {(['top','big','dim','narrow','bubble'] as const).map(k=><label className="choice" key={k}>
        <input type="checkbox" checked={o[k]} onChange={()=>set({...o,[k]:!o[k]})}/>{t(k==='bubble'?'oneBubble':k)}
      </label>)}
    </section>
  </ExpScreen>;
}
