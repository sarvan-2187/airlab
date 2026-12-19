import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { sonometerT as T } from '@airlab/content/experiments/sonometer';
import { MAX_CM, MIN_CM } from './session';
import { bridgeCm, buzz, clamp, draw, front, point, pulse, type View } from './model3d';

type Props = {
  cm: number; loops: 1 | 2; strike: number; disabled: boolean;
  onCm(cm:number): void; pluck(): void; feedback: boolean; setFeedback(on:boolean): void;
};
type Gesture = {offset:number; x:number; y:number; yaw:number; pitch:number; mode:'bridge'|'wire'|'orbit'; id:number};

export function Model({cm,loops,strike,disabled,onCm,pluck,feedback,setFeedback}:Props) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const drag=useRef<Gesture|null>(null);
  const last=useRef(-100);
  const [view,rotate]=useState<View>(front);
  const [active,highlight]=useState(false);
  const motion=useRef({strike:0,start:-Infinity});

  useEffect(()=>{
    const el=canvas.current!;
    const g=el.getContext('2d');
    if(!g) return;
    const theme=window.matchMedia('(prefers-color-scheme: dark)');
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    if(motion.current.strike!==strike) motion.current={strike,start:performance.now()};
    let id=0;
    function render(){
      const age=reduced.matches ? Infinity : (performance.now()-motion.current.start)/1000;
      g!.setTransform(2,0,0,2,0,0);
      draw(g!,view,cm,loops,age,theme.matches);
      if(age<1.6) id=requestAnimationFrame(render);
    }
    function refresh(){cancelAnimationFrame(id);render();}
    refresh();
    theme.addEventListener('change',refresh);
    reduced.addEventListener('change',refresh);
    return ()=>{
      cancelAnimationFrame(id);
      theme.removeEventListener('change',refresh);
      reduced.removeEventListener('change',refresh);
    };
  },[view,cm,loops,strike]);

  function move(value:number){
    const next=clamp(value,MIN_CM,MAX_CM);
    if(disabled||next===cm) return;
    const duration=pulse(cm,next,feedback);
    if(duration && performance.now()-last.current>=42){
      last.current=performance.now();
      buzz(duration);
    }
    onCm(next);
  }
  function key(e:KeyboardEvent){
    const by={ArrowRight:1,ArrowLeft:-1,ArrowUp:1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key];
    if(by===undefined && e.key!=='Home' && e.key!=='End') return;
    e.preventDefault();
    if(e.shiftKey && by){
      rotate({...view,yaw:clamp(view.yaw+by*.08,-.58,.42)});
    }else move(e.key==='Home'?MIN_CM:e.key==='End'?MAX_CM:cm+(by??0));
  }

  const a=point(0,0,0,view),b=point(cm,0,0,view);
  const grip=point(cm,-15,0,view);
  function coordinates(e:PointerEvent){
    const rect=e.currentTarget.getBoundingClientRect();
    return {x:(e.clientX-rect.left)*400/rect.width,y:(e.clientY-rect.top)*225/rect.height};
  }
  function press(e:PointerEvent){
    if(!e.isPrimary || e.button!==0 || disabled) return;
    const {x,y}=coordinates(e);
    const line=a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x);
    const wire=x>a.x-4&&x<b.x-6&&Math.abs(y-line)<13;
    const margin=Math.max(32,24*400/e.currentTarget.getBoundingClientRect().width);
    const handle=Math.abs(x-b.x)<margin && y>Math.min(b.y-12,grip.y-margin) && y<grip.y+margin;
    drag.current={offset:x-b.x,x,y,...view,id:e.pointerId,mode:wire?'wire':handle?'bridge':'orbit'};
    e.currentTarget.setPointerCapture(e.pointerId);
    highlight(handle&&!wire);
  }
  function shift(e:PointerEvent){
    const d=drag.current;
    if(!d || e.pointerId!==d.id) return;
    const {x,y}=coordinates(e);
    if(d.mode==='bridge') move(bridgeCm(x-d.offset,view));
    else if(d.mode==='orbit') rotate({yaw:clamp(d.yaw+(x-d.x)*.008,-.58,.42),pitch:clamp(d.pitch+(y-d.y)*.007,.2,.84)});
  }
  function release(e:PointerEvent){
    if(drag.current?.id!==e.pointerId) return;
    if(drag.current.mode==='wire' && e.type==='pointerup' && !disabled) pluck();
    drag.current=null;
    highlight(false);
  }
  return <>
    <div className="sono-view">
      <canvas ref={canvas} width="800" height="450" role="slider" tabIndex={0}
        aria-label={T('demo.bridge')} aria-valuemin={MIN_CM} aria-valuemax={MAX_CM}
        aria-valuenow={cm} aria-valuetext={cm+' cm'} aria-describedby="sono-instructions" aria-disabled={disabled}
        onKeyDown={key} onPointerDown={press} onPointerMove={shift} onPointerUp={release}
        onLostPointerCapture={release} onPointerCancel={release}/>
      <span className={'sono-knob'+(active?' moving':'')} style={{left:grip.x/4+'%',top:grip.y/2.25+'%'}} aria-hidden="true">‹ ›</span>
    </div>
    <p className="text-muted" id="sono-instructions">{T('demo.orbit')}</p>
    <div className="sono-controls">
      <button type="button" className="btn btn-quiet" onClick={()=>rotate(front)}>{T('demo.reset')}</button>
      {typeof navigator.vibrate==='function' && <label>{T('demo.buzz')}
        <input className="switch" type="checkbox" role="switch" checked={feedback}
          onChange={e=>{setFeedback(e.target.checked);buzz(e.target.checked?12:0);}}/></label>}
    </div>
  </>;
}
