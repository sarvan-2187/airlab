import {RULES,toDropSamples,reduceTrack,type DropSample,type Marks,type Pixel,type TrackedPoint} from '@airlab/physics/experiments/viscosity';

export function session(marks:Marks,distance:number){
  let start:number|undefined,first=0,last=0,armed=false,low=false;
  let path:TrackedPoint[]=[];
  const drops:DropSample[][]=[];
  let lost=false,done=false;
  return {
    drops,
    get path(){return path;},
    get lost(){return lost;},
    get done(){return done;},
    frame(t:number,hit:Pixel|null){
      start??=t;
      if(t-start>=60) done=true;
      if(done || lost) return;
      if(!hit){
        armed=true;
        if(!path.length) return;
        if(low && t-last>=.12){
          const track=path.filter(p=>p.t<=last-first);
          drops.push(reduceTrack(toDropSamples(track,marks,distance)));
          path=[];
          low=false;
          done=drops.length>=RULES.minDrops;
        }else if(t-last>=.6) lost=true;
        else path.push({t:t-first,found:false});
        return;
      }
      if(!armed) return;
      const depth=toDropSamples([{...hit,t,found:true}],marks,distance)[0]!.y;
      if(!path.length){
        if(depth>distance*.35) return;
        first=t;
      }
      last=t;
      path.push({...hit,t:t-first,found:true});
      low=depth>=distance*.85;
    },
  };
}
