import {useState} from 'react';
import {experimentTitle} from '@airlab/content';
import {viscosityT as t,type ViscosityKey} from '@airlab/content/experiments/viscosity';
import {liquids,materials,preflight,type Setup as Settings} from '@airlab/physics/experiments/viscosity';
import type {Lang} from '@airlab/contracts';
import {ExpScreen} from '../../components/exp/ExpScreen';
import {LANGS} from '../../state/settings';

type Props={offline:boolean;lang:Lang;value:Settings;change:(s:Settings)=>void;pick:(l:Lang)=>void;demo:()=>void;back:()=>void;start:()=>void};

export function Setup({offline,lang,value:s,change,pick,demo,back,start}:Props){
  const [material,choose]=useState<keyof typeof materials|'custom'>(s.ballDensity===materials.glass?'glass':s.ballDensity===materials.steel?'steel':'custom');
  const p=preflight(s);
  function field(key:Exclude<keyof Settings,'liquid'>,label:ViscosityKey,unit?:ViscosityKey,scale=1){
    return <label key={key} className="field">{t(label)} {unit && '('+t(unit)+')'}
      <input type="number" step="any" inputMode="decimal" className="input num"
        defaultValue={Number.isFinite(s[key])?Number((s[key]*scale).toPrecision(8)):''}
        onChange={e=>change({...s,[key]:e.target.valueAsNumber/scale})}/>
    </label>;
  }
  return <ExpScreen title={experimentTitle('viscosity')} lang={lang} onBack={back}
    dock={<><button className="btn btn-secondary" onClick={demo}>{t('demo')}</button>
      <button className="btn btn-primary" disabled={!p.valid} onClick={start}>{t('start')}</button></>}>
    <section className="scard">
      {offline && <p role="status">{t('offline')}</p>}
      <p className="text">{t('aim',lang)}</p>
      <label className="field">{t('lang')}
        <select className="input" value={lang} onChange={e=>pick(e.target.value as Lang)}>
          {LANGS.map((l,i)=><option key={l} value={l}>{t('languageNames').split('|')[i]}</option>)}
        </select>
      </label>
    </section>
    <section className="scard">
      <label className="field">{t('material')}
        <select className="input" value={material} onChange={e=>{
          const m=e.target.value as typeof material;
          choose(m);change({...s,ballDensity:m==='custom'?s.ballDensity:materials[m]});
        }}>{(['glass','steel','custom'] as const).map(k=><option key={k} value={k}>{t(k)}</option>)}</select>
      </label>
      {material==='custom'?field('ballDensity','material','densityUnit'):<p>ρ = {s.ballDensity} {t('densityUnit')}</p>}
      {material==='steel' && <p className="text-muted">{t('steelTip')}</p>}
      <div className="vis-pair">{field('diameterM','bead','size',1000)}{field('jarDiameterM','jarWidth','cm',100)}</div>
      <label className="field">{t('liquid')}
        <select className="input" value={s.liquid} onChange={e=>{
          const liquid=e.target.value as Settings['liquid'];
          change({...s,liquid,liquidDensity:liquid==='custom'?s.liquidDensity:liquids[liquid]});
        }}>{(['glycerine','castor','honey','custom'] as const).map(k=><option key={k} value={k}>{t(k)}</option>)}</select>
      </label>
      {s.liquid==='custom'?field('liquidDensity','liquid','densityUnit'):<p>σ = {s.liquidDensity} {t('densityUnit')}</p>}
      <div className="vis-pair">{field('tempC','temp','degrees')}{s.liquid==='glycerine' && field('purityPct','purity')}</div>
      {!p.valid && <p className="field-error" role="alert">{t('invalid')} {t('ranges')}</p>}
    </section>
    {p.valid && <section className="scard" aria-live="polite">
      <h2 className="card-title">{t('check')}</h2>
      <p>{t('radius')} · {(p.radiusM*1000).toFixed(2)} {t('size')}</p>
      <p>{t('ratio')} · {p.ratio.toFixed(1)}</p>
      <p>{p.speed ? <>{t('predict')} · {p.speed.toPrecision(3)} {t('velocity')} · Re {p.re?.toPrecision(3)}</>:t('noRef')}</p>
      {p.fast && <p className="field-error">{t('slow',lang)}</p>}
      {p.narrow && <p className="field-error">{t('wide',lang)}</p>}
    </section>}
    <section className="scard">
      <svg aria-hidden="true" viewBox="0 0 320 112" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 101H300M200 8v84q0 8 8 8h43q8 0 8-8V8M196 8h67"/>
        <path d="M200 21h59v73q0 6-6 6h-47q-6 0-6-6Z" fill="#41bdd4" opacity=".36"/>
        <rect x="44" y="20" width="42" height="80" rx="8"/><circle cx="75" cy="32" r="5"/>
        <path d="M86 32L200 41H259M86 32L200 89H259M230 38V81" strokeDasharray="4 4" opacity=".5"/>
        <circle cx="230" cy="58" r="5" fill="#ff7040"/>
        <path d="M270 28v68m0-8h10m-10-12h6m-6-12h10m-10-12h6m-6-12h10"/>
      </svg>
      <p className="text">{t('phone')}</p>
    </section>
  </ExpScreen>;
}
