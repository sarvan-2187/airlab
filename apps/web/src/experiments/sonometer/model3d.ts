import {MAX_CM,MIN_CM} from './session';

export type View={yaw:number;pitch:number};
export const front:View={yaw:-.28,pitch:.49};
export const clamp=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x));

// Orthographic camera. One model unit along the wire is one centimetre.
export function point(x:number,y:number,z:number,{yaw,pitch}:View){
  const dx=x-54,depth=dx*Math.sin(yaw)+z*Math.cos(yaw);
  return {x:200+2.65*(dx*Math.cos(yaw)-z*Math.sin(yaw)),
    y:89-2.65*(y*Math.cos(pitch)-depth*Math.sin(pitch))};
}
export function bridgeCm(x:number,v:View){
  return clamp(Math.round((x-200)/(2.65*Math.cos(v.yaw))+54),MIN_CM,MAX_CM);
}
export function pulse(a:number,b:number,enabled:boolean){
  return !enabled || a===b ? 0 : b%10===0?14:7;
}
// Slow-motion transverse wave. A light touch fixes a node at the midpoint.
export function displacement(u:number,loops:1|2,t:number){
  if(t>=1.6) return 0;
  return 5*Math.sin(Math.PI*u*loops)*Math.cos(t*27*loops)*Math.exp(-2.65*t);
}
type XYZ=[number,number,number];
export function draw(g:CanvasRenderingContext2D,v:View,cm:number,loops:1|2,t:number,dark:boolean){
  const pos=(p:XYZ)=>point(...p,v);
  const ink=dark?'#e3ecf9':'#183041';
  function path(points:XYZ[],color:string,width=0){
    g.beginPath();
    for(const p of points){const q=pos(p);g.lineTo(q.x,q.y);}
    if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke();}
    else {g.closePath();g.fillStyle=color;g.fill();}
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,top:string,face:string,side:string){
    const a=x+w,b=y+h,c=z+d,end=v.yaw<0?x:a;
    path([[end,y,z],[end,y,c],[end,b,c],[end,b,z]],side);
    path([[x,y,c],[a,y,c],[a,b,c],[x,b,c]],face);
    path([[x,b,z],[a,b,z],[a,b,c],[x,b,c]],top);
  }
  function ring(cx:number,cy:number,cz:number,r:number,horizontal:boolean,color:string){
    path(Array.from({length:40},(_,i):XYZ=>{
      const a=i*Math.PI/20,b=r*Math.sin(a);
      return [cx+r*Math.cos(a),cy+(horizontal?0:b),cz+(horizontal?b:0)];
    }),color);
  }
  g.clearRect(0,0,400,225);
  g.lineCap='round';g.lineJoin='round';
  const shadow=g.createRadialGradient(190,150,5,190,150,184);
  shadow.addColorStop(0,'#14121c42');shadow.addColorStop(1,'#14121c00');
  g.save();g.translate(0,85);g.scale(1,.48);g.fillStyle=shadow;g.fillRect(0,0,400,280);g.restore();
  for(const x of [-8,96])box(x,-30,-11,8,5,22,'#69402f','#583328','#40221b');
  box(-13,-26,-13,122,17,26,'#c07942','#97502d','#673421');
  box(-14,-10,-14,124,2,28,'#e3a364','#bb6d37','#874520');
  for(let n=0;n<8;n++){
    const y=-12-n*1.7;
    path([[-13,y,13],[24,y+.35,13],[60,y-.22,13],[109,y+.24,13]],n%2?'#f6c78944':'#5626174a',.65);
  }
  for(const x of [17,48,79]){
    ring(x,-18,13,5,false,'#eea35e');
    ring(x,-18,13,4.4,false,'#462418');
    ring(x,-18.3,13,3.9,false,'#201815');
  }
  // Brass scale inlaid along the front edge of the sound box.
  box(-2,-8,6,104,.65,7,'#ffdf98','#a36a30','#6e4f27');
  for(let x=0;x<=100;x++) path([[x,-7.3,6],[x,-7.3,x%10===0?9:x%5===0?8.5:7.5]],'#533322',x%5?.6:1.1);
  for(let x=0;x<=100;x+=10){
    const p=point(x,-7.25,12.5,v);
    g.fillStyle='#452d17';g.font='600 6.5px system-ui';g.textAlign='center';
    g.fillText(String(x),p.x,p.y);
  }
  for(const x of [0,cm]){
    const a=x-2.7,b=x+2.7;
    path([[a,-8,-5],[b,-8,-5],[b,-8,5],[a,-8,5]],'#422011');
    const edge=v.yaw<0?a:b;
    path([[edge,-8,5],[x,0,5],[x,0,-5],[edge,-8,-5]],'#482923');
    path([[a,-8,5],[b,-8,5],[x,0,5]],x===cm?'#f26929':'#2d2520');
    path([[x,0,-5],[x,0,5]],'#ffe8b4',2);
  }
  box(-10,-8,-2,4,9,4,'#d7dfe8','#6d7480','#44485a');
  box(106,-13,-2,12,5,4,'#b5bdc6','#69707d','#414855');
  path([[115,-4,0],[115,-10,0]],'#888d9a',5);
  for(const z of [-2,2]){
    ring(115,-4,z,4.3,false,'#87602c');
    ring(115,-4,z,3.7,false,'#f6c368');
    ring(115,-4,z,1.5,false,'#5a4941');
  }
  path([[-8,0,0],[0,0,0]],ink,1.5);
  path([[cm,0,0],[115,0,0],[117.8,-1.2,0],[119,-4,0],[119,-30,0]],ink,1.55);
  for(let i=0;i<3;i++){
    const y=-28-i*5;
    for(let j=0;j<7;j++)ring(119,y-3+j*.5,0,6,true,j===6?'#c0cbd5':j<3?'#394655':'#738395');
  }
  const wave=(amp:number)=>Array.from({length:81},(_,i):XYZ=>[cm*i/80,amp*displacement(i/80,loops,t),0]);
  if(loops===2 && t>=1.6) {
    const envelope=Array.from({length:81},(_,i):XYZ=>[cm*i/80,displacement(i/80,loops,0),0]);
    path(envelope,'#ff7c2699',1.2);
    path(envelope.map(([x,y,z]):XYZ=>[x,-y,z]),'#ff7c2699',1.2);
  }
  path(wave(1),'#59270b',4.2);
  path(wave(1),'#ff8a29',2.8);
  const left=point(0,8,0,v),right=point(cm,8,0,v);
  g.strokeStyle=ink;g.lineWidth=1;g.beginPath();
  for(const p of [left,right]){g.moveTo(p.x,p.y-4);g.lineTo(p.x,p.y+4);}
  g.moveTo(left.x,left.y);g.lineTo(right.x,right.y);g.stroke();
  g.fillStyle=ink;g.textAlign='center';g.font='600 15px system-ui';
  g.fillText(cm+' cm',(left.x+right.x)/2,(left.y+right.y)/2-9);
}
export function buzz(pattern:number|number[]){
  try {navigator.vibrate?.(pattern);} catch { /* The instrument also works without haptics. */ }
}
