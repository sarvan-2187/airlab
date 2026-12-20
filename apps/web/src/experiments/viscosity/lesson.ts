import type {Lang} from '@airlab/contracts';
import {viscosityAgent,viscosityT as t,type ViscosityKey} from '@airlab/content/experiments/viscosity';
import type {Measurement} from '@airlab/physics/experiments/viscosity';
import {eta,report} from './report';

export function lesson(r:Measurement,lang:Lang){
  const say=(key:ViscosityKey)=>t(key,lang);
  const b=report(r,lang);
  const first=r.rows.findIndex(row=>row.eta>0);
  const row=r.rows[first];
  const points=r.drops[first]?.filter(p=>p.found)??[];
  const start=points[0],end=points.at(-1);
  const timing=start && end && end.t>start.t && end.y>start.y ?
    'linear('+points.map(p=>((p.y-start.y)/(end.y-start.y)).toFixed(4)+' '+(100*(p.t-start.t)/(end.t-start.t)).toFixed(2)+'%').join(',')+')':'linear';
  const content={
    ...b,aim:say('aim'),apparatus:viscosityAgent.apparatus(lang).map(a=>a.name),
    formula:say('forces')+' '+say('formula'),
    precautions:[say('drop'),say('wide'),say('lower'),say('warm')],
    errors:[say('bubbleError'),say('wallError'),say('tempError')],
  };
  const steps=[
    {label:say('dropTitle'),line:'d = '+r.setup.diameterM+' m'},
    {label:say('speed'),line:'v = '+eta(row?.speed??0)+' m/s'},
    {label:say('balance'),line:'W = B + 6πηrv'},
    {label:say('squareLabel'),line:'r² = '+r.squared.toPrecision(3)+' m²'},
    {label:say('formula'),line:b.working[3]?.line??'–'},
    {label:say('mean'),line:b.result},
  ];
  const narration=[say('drop'),say('terminal'),say('forces'),say('square'),say('drag'),b.result];
  return {steps,narration,poses:[1,2,3,4,5,7],content,timing};
}
