import { AMMETER_MAX, VOLTMETER_MAX } from './demo';

type Point = [number, number, number];
export type View = { yaw: number; pitch: number };
export const initial: View = { yaw: -.16, pitch: .61 };
export const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x));
export const orbit = (v: View, dx: number, dy: number): View => ({
  yaw: clamp(v.yaw + dx * .006, -.48, .48),
  pitch: clamp(v.pitch + dy * .005, .38, .92),
});

// The meters stand on the back edge. Positive z points towards the student.
export function project([x, y, z]: Point, v: View) {
  const depth = x * Math.sin(v.yaw) + z * Math.cos(v.yaw);
  return {
    x: 190 + x * Math.cos(v.yaw) - z * Math.sin(v.yaw),
    y: 159 + depth * Math.sin(v.pitch) - y * Math.cos(v.pitch),
  };
}

export const handle = (value: number): Point => [156 * value - 78, 37, 67];
export function sliderAt(p: {x:number; y:number}, view: View) {
  const a = project(handle(0), view), b = project(handle(1), view);
  const dx = b.x - a.x, dy = b.y - a.y;
  return ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy);
}

export const needleAngle = (value: number, max: number) => (140 * value / max - 70) * Math.PI / 180;

export function drawBench(g: CanvasRenderingContext2D, view: View, slider: number, i: number, v: number) {
  const at = (p:Point) => project(p, view);
  const red = '#cf3b2b', black = '#1c2a36', brass = '#e4ae55';
  g.clearRect(0, 0, 380, 300);
  g.lineJoin = 'round';
  g.lineCap = 'round';

  function path(points: Point[], colour: string, width = 0) {
    g.beginPath();
    for (const p of points) { const q = at(p); g.lineTo(q.x,q.y); }
    if (width) { g.lineWidth=width; g.strokeStyle=colour; g.stroke(); }
    else { g.closePath(); g.fillStyle=colour; g.fill(); }
  }
  function box(x:number, y:number, z:number, w:number, h:number, d:number, top:string, face:string, side=black) {
    const a=x+w, b=y+h, c=z+d, edge=view.yaw<0?x:a;
    path([[edge,y,z],[edge,y,c],[edge,b,c],[edge,b,z]],side);
    path([[x,y,c],[a,y,c],[a,b,c],[x,b,c]],face);
    path([[x,b,z],[a,b,z],[a,b,c],[x,b,c]],top);
  }
  function disc(x:number, y:number, z:number, radius:number, colour:string) {
    path(Array.from({length:24},(_,k):Point=>[x+radius*Math.cos(k*Math.PI/12), y, z+radius*Math.sin(k*Math.PI/12)]),colour);
  }
  function terminal(x:number, z:number, colour:string, y=9) {
    for(let h=0;h<=5;h++) disc(x,y+h,z,5,h===5?colour:black);
    disc(x,y+6,z,2.5,brass);
  }
  function lead(colour:string,...points:Point[]) {
    path(points,'#21180d77',5);
    path(points,colour,3);
  }
  function meter(x:number, unit:string, value:number, max:number) {
    box(x-58,0,-91,116,9,82,'#515b5d',black);
    box(x-56,9,-88,112,77,52,'#455566','#1a2a37','#0b1823');
    // Draw every dial mark in the same inclined plane as the needle.
    const corner=at([x-52,84,-35]),right=at([x-51,84,-35]),bottom=at([x-52,83,-34.7]);
    g.save();
    g.transform(right.x-corner.x,right.y-corner.y,bottom.x-corner.x,bottom.y-corner.y,corner.x,corner.y);
    g.fillStyle='#fcf6de'; g.beginPath(); g.roundRect(0,0,104,68,5); g.fill();
    g.translate(52,58);
    g.fillStyle=black; g.textAlign='center'; g.font='bold 9px system-ui';
    for(let k=0;k<=30;k++) {
      const a=needleAngle(k*max/30,max);
      g.save(); g.rotate(a); g.fillRect(-.65,-41,1.3,k%5?4:8); g.restore();
      if(k%10===0) g.fillText(String(Number((k*max/30).toFixed(1))),47*Math.sin(a),3-47*Math.cos(a));
    }
    g.font='bold 15px system-ui'; g.fillText(unit,0,-13);
    g.rotate(needleAngle(value,max));
    g.fillStyle=red; g.fillRect(-1,-43,2,45);
    g.fillStyle=black; g.beginPath(); g.arc(0,0,4,0,Math.PI*2); g.fill();
    g.restore();
    terminal(x-39,-14,red);
    terminal(x+39,-14,black);
  }

  g.save();
  g.shadowColor='#190b0655'; g.shadowBlur=13; g.shadowOffsetY=7;
  box(-145,-12,-100,290,12,200,'#c0814d','#83422a','#633120');
  g.restore();
  box(-145,-2,-100,290,2,200,'#e6b67e','#bd7540','#ab6738');
  for(let k=-94;k<=94;k+=6) path([[-145,0,k],[0,0,k+.8],[145,0,k]],'#88562b26',.8);
  for(const x of [-136,136]) for(const z of [-91,91]) disc(x,1,z,3,'#64432c');
  meter(-66,'A',i,AMMETER_MAX);
  meter(66,'V',v,VOLTMETER_MAX);

  // Supply, test wire, key and the parallel voltage leads.
  box(-138,0,8,43,23,46,'#31557b','#243955');
  terminal(-127,19,red,23); terminal(-106,40,black,23);
  box(-76,0,13,152,7,20,'#fff0c8','#ae844b');
  path([[-65,13,23],[65,13,23]],'#ba4e08',4);
  path([[-65,14,23],[65,14,23]],'#ffad27',1.5);
  box(96,0,18,41,8,45,'#4d5b64',black);
  path([[116,13,24],[116,13,56]],brass,8);
  box(111,14,31,10,10,16,black,'#31414f');
  lead(red,[-127,28,19],[-139,26,-5],[-132,20,-24],[-105,15,-14]);
  lead(black,[-27,15,-14],[-44,14,1],[-65,14,23]);
  lead(red,[27,15,-14],[13,15,1],[-36,17,8],[-65,14,23]);
  lead(black,[105,15,-14],[86,12,2],[65,14,23]);
  lead(black,[-106,28,40],[-121,6,78],[-108,4,91],[119,4,91],[135,7,81],[136,12,22],[116,13,24]);
  lead(red,[65,14,23],[83,11,30],[91,12,67]);
  lead(black,[116,13,56],[124,9,75],[101,20,78],[90,29,67]);
  terminal(-65,23,red,8); terminal(65,23,black,8);
  terminal(116,24,black,8); terminal(116,56,black,8);

  // Windings and sliding contact. The active resistance falls as the
  // contact approaches the connected right end of the winding.
  box(-94,0,52,188,6,30,'#3d535f',black);
  box(-87,7,57,174,16,20,'#bb7244','#955133');
  for(let x=-82;x<=82;x+=4) {
    path([[x,7,77],[x,21,77],[x,23,73],[x,23,57]],'#69311d',2);
    path([[x+1,9,77],[x+1,22,76],[x+1,23,57]],'#f3b879',1);
  }
  for(const x of [-94,84]) box(x,6,54,10,26,26,'#98adbc','#455664');
  path([[-90,31,67],[90,31,67]],'#435466',6);
  path([[-90,32,67],[90,32,67]],'#c8d5d7',2);
  const [x]=handle(slider);
  box(x-5,23,60,10,13,14,brass,'#ad6627');
  box(x-10,34,58,20,9,18,'#ff9937','#d44b10','#b54109');
}
