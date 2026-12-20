import { useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { ohmsLawT as T } from '@airlab/content/experiments/ohms-law';
import { drawBench, initial, handle, project, sliderAt, orbit, clamp } from './bench3d';
import type { View } from './bench3d';

type Gesture = { id: number; x:number; y:number; offset:number; sliding:boolean; start:View };
type Props = { v:number; i:number; slider:number; change(value:number):void };
function coords(e:PointerEvent<HTMLCanvasElement>) {
  const bounds=e.currentTarget.getBoundingClientRect();
  return {x:(e.clientX-bounds.left)*380/bounds.width,y:(e.clientY-bounds.top)*300/bounds.height};
}

export function Bench({v,i,slider,change}:Props) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const drag=useRef<Gesture|null>(null);
  const [view,setView]=useState(initial);
  useLayoutEffect(()=>{
    const g=canvas.current?.getContext('2d');
    if(!g) return;
    g.setTransform(3,0,0,3,0,0);
    drawBench(g,view,slider,i,v);
  },[view,slider,i,v]);

  return <div className="ohm-model">
    <canvas width={1140} height={900} ref={canvas} role="slider" tabIndex={0}
      aria-label={T('demo.slider')} aria-valuemin={0} aria-valuemax={100}
      aria-valuenow={Math.round(slider*100)} aria-valuetext={i.toFixed(2)+' A'} aria-describedby="bench-hint"
      onPointerDown={e=>{
        if(!e.isPrimary||e.button!==0) return;
        const p=coords(e), h=project(handle(slider),view);
        const hit=Math.max(26,24*380/e.currentTarget.getBoundingClientRect().width);
        const sliding=Math.abs(h.x-p.x)<=hit && Math.abs(h.y-p.y)<=hit;
        drag.current={...p,id:e.pointerId,sliding,offset:sliderAt(p,view)-slider,start:view};
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={e=>{
        const d=drag.current;
        if(!d||d.id!==e.pointerId) return;
        const p=coords(e);
        if(d.sliding) change(clamp(sliderAt(p,view)-d.offset,0,1));
        else setView(orbit(d.start,p.x-d.x,p.y-d.y));
      }}
      onLostPointerCapture={()=>{drag.current=null;}}
      onKeyDown={e=>{
        const d={ArrowUp:1,ArrowDown:-1,ArrowLeft:-1,ArrowRight:1,PageUp:10,PageDown:-10}[e.key];
        if(d===undefined && e.key!=='Home' && e.key!=='End') return;
        e.preventDefault();
        if(e.shiftKey && d) setView(orbit(view,d*12,0));
        else change(e.key==='End'?1:e.key==='Home'?0:clamp(slider+(d??0)/100,0,1));
      }} />
    <div className="ohm-dials">
      <div><b>{i.toFixed(2)} A</b><small>{T('demo.ammeter')}</small></div>
      <div><b>{v.toFixed(2)} V</b><small>{T('demo.voltmeter')}</small></div>
    </div>
    <p id="bench-hint" className="lcard-note">{T('demo.orbit')}</p>
    <button type="button" className="btn btn-quiet" onClick={()=>setView(initial)}>{T('demo.reset')}</button>
  </div>;
}
