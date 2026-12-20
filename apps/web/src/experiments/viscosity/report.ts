import type {ExpRun, Lang} from '@airlab/contracts';
import {viscosityT as t} from '@airlab/content/experiments/viscosity';
import {G,type Measurement} from '@airlab/physics/experiments/viscosity';

export function eta(x:number){return x>0?x.toPrecision(3):'–';}
/** Small numbers the way a notebook has them: 4.00 × 10⁻⁶. */
export function sci(x:number){
  const [m,e]=x.toExponential(2).split('e') as [string,string];
  return m+' × 10'+[...String(Number(e))].map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('');
}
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
    {label:t('squareLabel',lang),line:`r² = ${sci(r.squared)} m²`},
    {label:t('speed',lang),line:`v = ${eta(first.speed)} m/s`},
    {label:t('eta',lang),line:`η = 2 × ${sci(r.squared)} × (${s.ballDensity} − ${s.liquidDensity}) × ${G} / (9 × ${eta(first.speed)}) = ${eta(first.eta)} Pa s`},
    {label:t('mean',lang),line:`η = ${eta(r.eta)} Pa s = ${eta(r.poise)} P`},
    ...(r.rows.filter(row=>row.eta).length>1?[{label:t('error',lang),line:`± ${r.error.toFixed(3)} Pa s`}]:[]),
  ]:[];
  const table={
    head:['#',t('diameter',lang)+' (mm)',t('distance',lang)+' (cm)','v (m/s)','η (Pa s)'],
    rows:r.rows.map((row,i)=>[String(i+1),(s.diameterM*1000).toFixed(2),eta((row.steady?.lengthM??0)*100),eta(row.speed),eta(row.eta)]),
  };
  return {working,table,result};
}
