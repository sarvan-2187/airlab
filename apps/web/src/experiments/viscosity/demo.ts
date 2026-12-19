import {model, measure, toDropSamples, type DemoOptions, type TrackedPoint} from '@airlab/physics/experiments/viscosity';
import {createTracker,sampleHsv,type Point} from '../../tracking/tracker';

export {demoDefaults} from '@airlab/physics/experiments/viscosity';

export function runDemo(options:DemoOptions) {
  const {setup,paths,depthM}=model(options);
  const width=320,height=240,scale=1200,top=30,x=160;
  const frame={width,height,data:new Uint8ClampedArray(width*height*4)};
  const pixels=new Uint32Array(frame.data.buffer);
  const half=Math.round(setup.jarDiameterM*scale/2);
  pixels.fill(0xfff5f5f5);
  for(let y=12;y<230;y++) pixels.fill(0xffefdcca,y*width+x-half,y*width+x+half);
  const jar=pixels.slice();
  const radius=Math.max(2,Math.round(setup.diameterM*scale/2));
  function paint(y:number) {
    for(let a=-radius;a<=radius;a++) for(let b=-radius;b<=radius;b++)
      if(a*a+b*b<=radius*radius) pixels[(y+a)*width+x+b]=0xff304ddd;
  }
  paint(top);
  const target=sampleHsv(frame,x,top,1);
  const tracker=createTracker(width,height);
  const drops=paths.map(path=>{
    let near:Point|null=null;
    const points=path.map(({t,y,found}):TrackedPoint=>{
      pixels.set(jar);
      if(found) paint(Math.round(top+y*scale));
      const hit=tracker.find(frame,target,near);
      if(!hit) return {t,found:false};
      near=hit;
      return {t,x:hit.x,y:hit.y,found:true};
    });
    return toDropSamples(points,[{x,y:top},{x,y:top+depthM*scale}],depthM);
  });
  return measure(setup,drops,options.eta);
}
