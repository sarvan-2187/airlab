import { analyseDrops, slope, reynolds, G, RULES, simulateDrop, stokesEta, type DropSample } from './drops';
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

export const materials={glass:defaults.ballDensity,steel:7850};
export const liquids={glycerine:defaults.liquidDensity,castor:960,honey:1420};

export function preflight(s:Setup){
  const valid=s.diameterM>=.001 && s.diameterM<=.008 && s.jarDiameterM>=.01 && s.jarDiameterM<=.2
    && s.ballDensity>=1000 && s.ballDensity<=20000 && s.liquidDensity>0 && s.liquidDensity<s.ballDensity
    && s.tempC>=10 && s.tempC<=40 && (s.liquid!=='glycerine'||(s.purityPct>=90 && s.purityPct<=100));
  const eta=valid?tableEta(s.liquid,s.purityPct,s.tempC):null;
  const radiusM=s.diameterM/2;
  const speed=eta ? stokesEta(radiusM,s.ballDensity,s.liquidDensity,1)/eta:null;
  const re=eta && speed ? reynolds(s.liquidDensity,speed,s.diameterM,eta):null;
  const ratio=s.jarDiameterM/s.diameterM;
  return {valid,eta,speed,re,radiusM,ratio,fast:re!==null && re>RULES.maxReynolds,narrow:ratio<RULES.minJarRatio};
}

// Local straight fits reduce pixel stair steps. Never fill a missing frame.
// Keep the original time axis and limit the number of sliding windows.
export function reduceTrack(raw:DropSample[]) {
  const stride=Math.max(1,Math.ceil(raw.length/200));
  const span=Math.min(10,Math.floor(raw.length/12));
  return raw.flatMap((p,i)=>{
    if(i%stride) return [];
    if(!p.found || span<3) return [p];
    const group=raw.slice(Math.max(0,i-span),i+span+1).filter(s=>s.found);
    const t=group.reduce((a,s)=>a+s.t,0)/group.length;
    const y=group.reduce((a,s)=>a+s.y,0)/group.length;
    const v=slope(group.map(s=>s.t),group.map(s=>s.y));
    return [{...p,y:y+v*(p.t-t)}];
  });
}
