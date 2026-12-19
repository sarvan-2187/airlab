export function cameraFault(name:string){
  if(name==='NotFoundError'||name==='OverconstrainedError') return 'missing';
  if(name==='NotReadableError'||name==='AbortError') return 'busy';
  return 'blocked';
}

export function frameRate(frames:number,elapsed:number){
  // A two-second window avoids classifying camera startup as a slow stream.
  return elapsed>=2 && frames/elapsed<10 ? 'slowVideo':null;
}

export function connection(online:boolean){return online?null:'offline';}
