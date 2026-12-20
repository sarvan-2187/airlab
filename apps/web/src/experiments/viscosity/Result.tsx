import {useState} from 'react';
import type {Lang} from '@airlab/contracts';
import {viscosityT as t,advice} from '@airlab/content/experiments/viscosity';
import {gapM,type Measurement} from '@airlab/physics/experiments/viscosity';
import {ResultHero} from '../../components/exp/ResultHero';
import {MistakeCard} from '../../components/exp/MistakeCard';
import {WorkingSteps} from '../../components/exp/WorkingSteps';
import {eta,report} from './report';

function Jar({diameter, width, result}:{diameter:number;width:number;result?:Measurement}){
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

function Graph({r}:{r:Measurement}){
  const [i,pick]=useState(0);
  const points=r.drops[i]!.filter(p=>p.found);
  const fit=r.rows[i]?.steady;
  const end=points.at(-1)?.t||1;
  const min=Math.min(0,...points.map(p=>p.y)),max=Math.max(0,...points.map(p=>p.y));
  const x=(time:number)=>44+246*time/end;
  const y=(depth:number)=>148-126*(depth-min)/(max-min||1);
  return <section className="scard">
    <h2 className="card-title">{t('graph')}</h2>
    <div className="seg">{r.rows.map((_,n)=><button key={n} style={{minHeight:48}} aria-pressed={n===i} onClick={()=>pick(n)}>{t('ball')} {n+1}</button>)}</div>
    <svg viewBox="0 0 312 188" role="img" aria-label={t('graph')}>
      {fit && <rect x={x(fit.start)} width={x(fit.end)-x(fit.start)} y="22" height="126" fill="#26ba88" opacity=".26"/>}
      <path d="M44 22V148H290" fill="none" stroke="currentColor" opacity=".6"/>
      <g fill="currentColor" fontSize="11">
        <text x="44" y="13">{t('distance')} ({t('cm')})</text>
        <text x="166" y="182" textAnchor="middle">{t('time')} ({t('seconds')})</text>
        {[0,.5,1].map(f=><g key={f}>
          <text x={x(f*end)} y="163" textAnchor="middle">{(end*f).toFixed(2)}</text>
          <text x="38" y={152-f*126} textAnchor="end">{((min+f*(max-min))*100).toFixed(1)}</text>
          <path d={`M44 ${148-f*126}h246`} stroke="currentColor" opacity=".15"/>
        </g>)}
      </g>
      <polyline points={points.map(p=>x(p.t)+','+y(p.y)).join(' ')} stroke="currentColor" strokeWidth="2.3" fill="none"/>
      {points.map((p,n)=><circle key={n} cx={x(p.t)} cy={y(p.y)} r="1.6" fill="currentColor"/>)}
    </svg>
    <p className="text">{fit?t('band')+' · '+eta(fit.speed)+' '+t('velocity'):t('lower')}</p>
  </section>;
}
export function Result({r,lang,play}:{r:Measurement;lang:Lang;play?:()=>void}){
  const main=r.mistakes[0],b=report(r,lang);
  const enough=r.rows.filter(row=>row.eta).length>1;
  const stats:[string,string][]=[];
  if(r.ref && r.difference!==null) stats.push([t('tableValue'),eta(r.ref)+' '+t('unit')],[t('diff'),r.difference.toFixed(1)+'%']);
  else if(r.target) stats.push([t('target'),eta(r.target)+' '+t('unit')]);
  if(r.eta) stats.push(['Re',r.reynolds.toPrecision(3)]);
  return <>
    <ResultHero label={t('eta')+' · '+r.setup.tempC+' '+t('degrees')} value={eta(r.eta)} unit={t('unit')}
      error={enough?'± '+r.error.toFixed(3):undefined} stats={stats}/>
    {r.ref!==null && <p className="text-muted">{t('guide')}</p>}
    <MistakeCard lang={lang} cleanText={t('clean',lang)} adviceLocal={main?advice(main.id,lang):undefined}
      mistake={main?{title:t(main.id),severity:main.severity,advice:advice(main.id,'en')}:null}/>
    <Graph r={r}/>
    <section className="scard visc-table">
      <h2 className="card-title">{t('drops')}</h2>
      <table className="obs5"><thead><tr>{b.table.head.map(h=><th key={h}>{h}</th>)}</tr></thead>
        <tbody>{b.table.rows.map((row,i)=><tr key={i}>{row.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody>
      </table>
      <p>{b.result}</p>
    </section>
    <WorkingSteps steps={b.working} onPlay={play}/>
    {r.eta>0 && <details className="scard details">
      <summary>{t('further')}</summary>
      <p>{t('wallNote')}</p>
      <p>1 + 2.4 r/R = {r.wallFactor.toFixed(3)}</p>
      <p>η / {r.wallFactor.toFixed(3)} = {eta(r.etaWallCorrected)} {t('unit')}</p>
    </details>}
    {r.target!==undefined && <section className="scard"><Jar diameter={r.setup.diameterM} width={r.setup.jarDiameterM} result={r}/></section>}
  </>;
}
