import {useEffect,useRef,useState} from 'react';
import {speak,stopSpeaking} from '@airlab/ai';
import {viscosityT as t,type ViscosityKey} from '@airlab/content/experiments/viscosity';
import type {Lang} from '@airlab/contracts';
import {gapM,measure,reduceTrack,steadyStretch,toDropSamples,type Measurement,type Pixel,type Setup} from '@airlab/physics/experiments/viscosity';
import {ExpScreen} from '../../components/exp/ExpScreen';
import {toggleOn} from '../../state/toggles';
import {openBackCamera} from '../../camera/openBackCamera';
import {FRAME_H,FRAME_W,startFrames} from '../../sensors/cameraFrames';
import {tapToFrame} from '../../sensors/tapPoints';
import {createTracker,sampleHsv,MIN_TARGET_SAT,type Hsv} from '../../tracking/tracker';
import {frameRate,cameraFault} from './errors';
import {session} from './session';

type Props={lang:Lang;settings:Setup;back:()=>void;demo:()=>void;finish:(r:Measurement)=>void};
export function Capture({lang,settings,back,demo,finish}:Props){
  const video=useRef<HTMLVideoElement>(null),canvas=useRef<HTMLCanvasElement>(null);
  const latest=useRef<ImageData|null>(null);
  const [marks,mark]=useState<Pixel[]>([]);
  const [target,aim]=useState<Hsv|null>(null);
  const [distance,setDistance]=useState(gapM);
  const [running,start]=useState(false);
  const [status,show]=useState<ViscosityKey>('upper');
  const [count,save]=useState(0);
  const [speed,setSpeed]=useState(0);
  const [failure,fail]=useState<ViscosityKey|null>(null);
  const active=useRef<ReturnType<typeof session>|null>(null);
  const calibration=useRef({marks,target,distance,finish,settings});
  useEffect(()=>{calibration.current={marks,target,distance,finish,settings};},[marks,target,distance,finish,settings]);
  useEffect(()=>{
    if(toggleOn('coachVoice') && (status==='drop'||status==='light')) void speak(t(status,lang),lang);
    return ()=>{stopSpeaking();};
  },[lang,status]);

  useEffect(()=>{
    const tracker=createTracker(FRAME_W,FRAME_H);
    const v=video.current!,ctx=canvas.current!.getContext('2d')!;
    let dead=false,stream:MediaStream|undefined,stop:(()=>void)|undefined;
    let near:Pixel|null=null,lastUpdate=-1,band:[Pixel,Pixel]|null=null;
    let watchdog:number|undefined,epoch:number|undefined,frames=0;
    function stall(){close();fail('slowVideo');}
    function close(){
      window.clearTimeout(watchdog);
      dead=true;
      stop?.();
      stream?.getTracks().forEach(track=>track.stop());
    }
    async function open(){
      stream=await openBackCamera();
      if(dead){close();return;}
      watchdog=window.setTimeout(stall,5000);
      stop=await startFrames(v,stream,({t:time,image})=>{
        if(dead) return;
        window.clearTimeout(watchdog);
        watchdog=window.setTimeout(stall,3000);
        epoch??=time;
        frames++;
        if(time-epoch>=2){
          if(frameRate(frames-1,time-epoch)){stall();return;}
          epoch=time;frames=1;
        }
        latest.current=image;
        ctx.putImageData(image,0,0);
        const c=calibration.current;
        ctx.strokeStyle='#ffd838';ctx.lineWidth=2;
        for(const p of c.marks){
          ctx.beginPath();ctx.arc(p.x,p.y,6,0,2*Math.PI);ctx.stroke();
        }
        const s=active.current;
        if(!s||!c.target) return;
        const hit=tracker.find(image,c.target,near);
        near=hit;
        s.frame(time,hit);
        if(s.lost || s.done){
          close();
          if(s.lost || !s.drops.length) fail('lost');
          else {
            const result=measure(c.settings,s.drops);
            if(result.eta) c.finish(result);
            else fail('slowVideo');
          }
          return;
        }
        save(s.drops.length);
        const path=s.path;
        if(!path.length) band=null;
        if(time-lastUpdate>.25){
          lastUpdate=time;
          const samples=reduceTrack(toDropSamples(path,[c.marks[0]!,c.marks[1]!],c.distance));
          const fit=steadyStretch(samples);
          setSpeed(fit?.speed??0);
          const seen=path.filter(p=>p.found && fit && p.t>=fit.start && p.t<=fit.end);
          const a=seen[0],b=seen.at(-1);
          band=a?.found && b?.found?[a,b]:null;
          show(path.length?'tracking':'drop');
        }
        if(band){
          ctx.fillStyle='rgba(35,210,155,.26)';
          ctx.fillRect(0,band[0].y,FRAME_W,band[1].y-band[0].y);
        }
        ctx.beginPath();
        for(const p of path) if(p.found) ctx.lineTo(p.x,p.y);
        ctx.stroke();
        if(hit){ctx.beginPath();ctx.arc(hit.x,hit.y,9,0,Math.PI*2);ctx.stroke();}
      });
      if(dead) close();
    }
    void open().catch((e:unknown)=>{if(!dead){close();fail(cameraFault(e instanceof Error?e.name:''));}});
    return close;
  },[]);
  function tap(x:number,y:number){
    if(!latest.current||running) return;
    const box=canvas.current!.getBoundingClientRect();
    const p=tapToFrame(x-box.left,y-box.top,box,latest.current,'contain');
    if(!p) return;
    if(!marks.length){mark([p]);show('bottom');return;}
    if(marks.length===1){
      if(p.y-marks[0]!.y<24){show('separate');return;}
      mark([...marks,p]);show('colourTap');return;
    }
    const colour=sampleHsv(latest.current,p.x,p.y,1);
    if(colour.s<MIN_TARGET_SAT){aim(null);show('brightTap');return;}
    aim(colour);show('remove');
  }
  return <ExpScreen lang={lang} title={t('capture')} onBack={back}
    dock={failure?<><button className="btn btn-secondary" onClick={back}>{t('again')}</button><button className="btn btn-primary" onClick={demo}>{t('demo')}</button></>:
      running?<button className="btn btn-primary" disabled={!count} onClick={()=>{const r=measure(settings,active.current!.drops);if(r.eta) finish(r);else fail('slowVideo');}}>{t('analyse')}</button>:
      <button className="btn btn-primary" disabled={!target||!(distance>0 && Number.isFinite(distance))}
        onClick={()=>{
          active.current=session([marks[0]!,marks[1]!],distance);
          start(true);show('drop');
        }}>{t('arm')}</button>}>
    <section className="scard">
      <video ref={video} hidden playsInline muted/>
      <p aria-live="polite" className="text">{t(failure??status,lang)}</p>
      {!failure && <canvas ref={canvas} width={FRAME_W} height={FRAME_H} style={{width:'100%',borderRadius:16}} aria-label={t('capture')}
        onPointerDown={e=>tap(e.clientX,e.clientY)}/>}
      {!running && !failure && <>
        <label className="field">{t('gap')} ({t('cm')})
          <input className="input" type="number" inputMode="decimal" defaultValue={gapM*100} onChange={e=>setDistance(e.target.valueAsNumber/100)}/>
        </label>
        <button className="btn btn-secondary" onClick={()=>{mark([]);aim(null);show('upper');}}>{t('reset')}</button>
      </>}
      {running && !failure && <><p>{t('drops')} · {count}</p><p>{t('speed')} · {speed?speed.toPrecision(3)+' '+t('velocity'):'…'}</p></>}
    </section>
  </ExpScreen>;
}
