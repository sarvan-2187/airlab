import type {ExpRun, Lang} from '@airlab/contracts';
import {viscosityT as t} from '@airlab/content/experiments/viscosity';
import {G,type Measurement} from '@airlab/physics/experiments/viscosity';

export function eta(x:number){return x>0?x.toPrecision(3):'–';}
export function entry(result:Measurement,lang:Lang,demo:boolean):ExpRun<Measurement>{
  return {id:crypto.randomUUID(),experiment:'viscosity',savedAt:new Date().toISOString(),
    lang,demo,headline:eta(result.eta)+' '+t('unit'),mainMistake:result.mistakes[0]?.id,
    inputs:{...result.setup},result,interpretation:''};
}

export function report(r:Measurement,lang:Lang){
  const s=r.setup;
  const first=r.rows.find(row=>row.steady);
  const result=r.eta?t('result',lang).replace('{eta}',eta(r.eta)).replace('{p}',eta(r.poise)).replace('{t}',String(s.tempC)):t('lower',lang);
  const working=first ? [
    {label:t('radius',lang),line:`r = ${s.diameterM} / 2 = ${r.radiusM} m`},
    {label:t('squareLabel',lang),line:`r² = ${r.squared.toPrecision(3)} m²`},
    {label:t('speed',lang),line:`v = ${eta(first.speed)} m/s`},
    {label:t('eta',lang),line:`η = 2 × ${r.squared.toPrecision(3)} × (${s.ballDensity} − ${s.liquidDensity}) × ${G} / (9 × ${eta(first.speed)}) = ${eta(first.eta)} Pa s`},
    {label:t('mean',lang),line:`η = ${eta(r.eta)} Pa s = ${eta(r.poise)} P`},
    ...(r.rows.filter(row=>row.eta).length>1?[{label:t('error',lang),line:`± ${r.error.toPrecision(2)} Pa s`}]:[]),
  ]:[];
  const table={
    head:['#',t('diameter',lang)+' (mm)',t('distance',lang)+' (cm)','v (m/s)','η (Pa s)'],
    rows:r.rows.map((row,i)=>[String(i+1),(s.diameterM*1000).toFixed(2),eta((row.steady?.lengthM??0)*100),eta(row.speed),eta(row.eta)]),
  };
  return {working,table,result};
}
