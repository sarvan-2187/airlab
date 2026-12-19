import { analyseDrops, G, RULES, simulateDrop, stokesEta, type DropSample } from './drops';
import { tableEta, type Liquid } from './table';

export type Setup = {
  diameterM:number; ballDensity:number; liquidDensity:number; jarDiameterM:number;
  tempC:number; purityPct:number; liquid:Liquid;
};
export const defaults:Setup = {
  diameterM:.004, ballDensity:2500, liquidDensity:1261, jarDiameterM:.05,
  tempC:30, purityPct:100, liquid:'glycerine',
};
export const gapM=.15;
export const demoDefaults = {
  diameterM:defaults.diameterM, eta:tableEta('glycerine',100,30)!, count:Number(RULES.minDrops),
  dim:false, narrow:false, bubble:false, top:false, big:false,
};
export type DemoOptions=typeof demoDefaults;

export function model(o:DemoOptions){
  const setup:Setup={...defaults, diameterM:o.big ? .006 : o.diameterM,
    ballDensity:o.big ? 7850 : defaults.ballDensity,
    jarDiameterM:o.narrow ? .025 : o.big ? .08 : defaults.jarDiameterM,
    liquid:o.eta===demoDefaults.eta ? 'glycerine':'custom'};
  const depthM=o.top ? .044 : gapM;
  const speed=stokesEta(setup.diameterM/2,setup.ballDensity,setup.liquidDensity,1)/o.eta;
  if(!Number.isFinite(speed)||speed<=0) throw new RangeError('Invalid simulation speed');
  const paths=Array.from({length:o.count},(_,i)=>{
    const v=o.bubble && i===o.count-1 ? speed*.8 : speed;
    // Space frames by a few pixels at terminal speed to limit centroid quantisation.
    const fps=v*1200/3;
    return simulateDrop(v,o.top ? 1 : v/G,fps,depthM,o.dim ? 5:0);
  });
  return {setup,depthM,paths};
}

export function measure(setup:Setup,drops:DropSample[][],target?:number){
  const r=analyseDrops({...setup,drops});
  const ref=tableEta(setup.liquid,setup.purityPct,setup.tempC);
  const radiusM=setup.diameterM/2;
  return {...r,setup,drops,target,ref,radiusM,squared:radiusM**2,poise:r.eta*10,
    difference:ref && r.eta ? Math.abs(r.eta-ref)/ref*100:null,
    rows:r.rows.map(row=>({...row,seconds:row.steady ? row.steady.end-row.steady.start:0}))};
}
export type Measurement=ReturnType<typeof measure>;
