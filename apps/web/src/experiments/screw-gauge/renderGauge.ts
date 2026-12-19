import type { SpindlePosition } from '@airlab/physics/experiments/screw-gauge';
import { edge, lineAngle, origin, panel, projection, stud, unitsPerMm } from './gaugeView';
import type { Point, View } from './gaugeView';

type Vertex = [number, number];
const steel = ['#5d6f80', '#e4ebf1', '#fff', '#bac8d4', '#899caf', '#e3edf6', '#76889c', '#34495e'];
const gunmetal = ['#263852', '#8294a7', '#40566a', '#21334c', '#132439', '#384960', '#162336'];
const brass = ['#83420c', '#fdb354', '#ffecab', '#e68124', '#a95312', '#ffd778', '#8c3809'];
const ink = '#182f49';
const circle = 2 * Math.PI;

/** Orthographic solids, with the circular divisions placed on the rotating
 * cone. Only the visible half is engraved. All parts are drawn on demand. */
export function renderGauge(ctx: CanvasRenderingContext2D, s: SpindlePosition, view: View) {
  const { at, rim, unit, facing, xx, yx, yy } = projection(view);
  const opening = s.gapMm * unitsPerMm;
  const thimble = edge(s);
  const rightNear = view.yaw > 0;
  ctx.clearRect(0, 0, panel.width, panel.height);
  ctx.lineJoin = 'round';

  function gradient(p: Point, q: Point, colors: string[]) {
    const fill = ctx.createLinearGradient(p.x, p.y, q.x, q.y);
    colors.forEach((c, i) => fill.addColorStop(i / (colors.length - 1), c));
    return fill;
  }
  function face(points: Point[], fill: string | CanvasGradient, stroke?: string) {
    ctx.beginPath();
    points.forEach(({ x, y }, i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = .78;
      ctx.stroke();
    }
  }
  function line(p: Point, q: Point, color: string, width = 1) {
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(q.x, q.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function extrude(outline: Vertex[], depth: number, colors: string[], wall: string) {
    const front = outline.map(([x,y]) => at(x,y,depth));
    const back = outline.map(([x,y]) => at(x,y,-depth));
    face(back, wall, ink);
    front.forEach((p,i) => {
      const j = (i+1) % front.length, q = front[j]!, b = back[i]!;
      if ((q.x-p.x)*(b.y-p.y) >= (q.y-p.y)*(b.x-p.x)) return;
      const tone = q.x > p.x ? colors[0]! : wall;
      face([p,q,back[j]!,b], tone, tone);
    });
    face(front, gradient(front[0]!, front[Math.floor(front.length / 2)]!, colors), '#b9d7f59c');
  }

  // Axial surfaces share tangent lines with the two end rims. The observer
  // sees the opposite end cap when the camera crosses the front elevation.
  const top = facing - Math.PI / 2, bottom = facing + Math.PI / 2;
  const angles = Array.from({ length: 49 }, (_, i) => i * circle / 48);
  function barrel(left: number, right: number, r: number, colors = steel, endR = r) {
    const points = (x: number, radius: number) => angles.map(t => rim(x, radius, t));
    const p = rim(left, r, top), q = rim(left, r, bottom);
    const a = rim(right, endR, top), b = rim(right, endR, bottom);
    const fill = gradient(a, b, colors);
    face(rightNear ? points(left,r) : points(right,endR), fill);
    face([p,a,b,q], fill);
    line(p, a, '#c4d6e9');
    line(q, b, '#364c64');
    const end = rightNear ? points(right,endR) : points(left,r);
    face(end, gradient(p,q,colors === steel ? ['#dce6ed','#778da2','#ccd3dd'] : colors), '#465a70');
  }

  function frame() {
    // Sweep concentric half circles into a rounded U-shaped forged frame.
    const arc = (r: number, reverse: boolean): Vertex[] => Array.from({ length: 37 }, (_, i) => {
      const a = Math.PI * (reverse ? i / 36 : 1 - i / 36);
      return [4.9 + r * Math.cos(a), 5.7 + r * Math.sin(a)];
    });
    extrude([[-3.6,-1.3],[-3,-1.95],[-.15,-1.95],[.45,-1.4],...arc(4.45,false),
      [9.35,-1.45],[10,-1.95],[12.8,-1.95],[13.4,-1.25],...arc(8.5,true)],
      1.5,['#629ff2','#2d64bf','#143f8d','#2863bd','#10306b'],'#0a2c65');
    // A dark insulating pad and two recessed slotted screws.
    const pad: Vertex[] = [];
    for (const r of [7.92,5.21]) for (let i=0; i<=24; i++) {
      const theta = .56 + (Math.PI - 1.12) * (r > 6 ? i : 24 - i) / 24;
      pad.push([4.9 + Math.cos(theta) * r, 5.7 + Math.sin(theta) * r]);
    }
    face(pad.map(([x,y]) => at(x,y,1.55)),gradient(at(0,9,1.5),at(0,14,1.5),gunmetal),'#89b2e3');
    for (const x of [.42,9.38]) {
      face(angles.map(a => at(x+.48*Math.cos(a),10.47+.48*Math.sin(a),1.62)),
        gradient(at(x,9.9,1.62),at(x,11,1.62),steel),ink);
      line(at(x-.31,10.27,1.63),at(x+.31,10.67,1.63),ink,1.4);
    }
  }

  function specimen() {
    const size = s.sizeMm * unitsPerMm;
    if (s.sample === 'sheet') {
      extrude([[stud,-4.8],[stud+size,-4.8],[stud+size,7.2],[stud,7.2]],3.25,
        ['#ffdf8b','#e57923','#eaa854'],'#bc631d');
      return;
    }
    if (s.sample !== 'wire') return;
    const r = size / 2, x = stud + r;
    const cap = (y: number) => angles.map(a => at(x + r * Math.cos(a), y, r * Math.sin(a)));
    const a = at(x,-6.6,0), b = at(x,7.6,0);
    const radius = r * unit;
    const fill = gradient({x:a.x-radius,y:a.y},{x:a.x+radius,y:a.y},brass);
    face(cap(view.tilt < 0 ? -6.6 : 7.6),fill);
    ctx.fillStyle = fill;
    ctx.fillRect(a.x-radius,a.y,2*radius,b.y-a.y);
    face(cap(view.tilt < 0 ? 7.6 : -6.6),'#ffcf79','#a65812');
  }

  function anvil() {
    barrel(-3.88,-3.55,1.2,gunmetal);
    barrel(.38,stud-.32,1.07);
    barrel(stud-.32,stud,1.07,gunmetal);
  }
  function spindle() {
    const start = stud + opening;
    barrel(start+.28,9.55,.98);
    barrel(start,start+.28,.98,gunmetal);
  }

  function sleeve() {
    const r = 2.03;
    barrel(9.22,10.1,1.42,gunmetal);
    barrel(12.75,13.7,2.36,gunmetal);
    barrel(13.7,thimble,r);
    const datum = (x: number, t = 0) => rim(x,r,t);
    line(datum(13.68),datum(thimble),ink,1.4);
    for (let step=0; step<=s.steps; step+=s.divisions) {
      const x = origin + step * s.lcMm * unitsPerMm;
      const whole = (step / s.divisions) % 2 === 0;
      line(datum(x),datum(x,whole ? -.56 : .45),ink,1.2);
      if (whole) label(datum(x,-.9),String(step * s.lcMm));
    }
  }
  function label(p: Point, text: string) {
    ctx.save();
    ctx.translate(p.x,p.y);
    ctx.transform(xx,yx,0,yy,0,0);
    ctx.font = 'bold ' + (.85 * unit) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    ctx.fillText(text,0,0);
    ctx.restore();
  }
  function knurl(x: number, length: number, r: number, count: number) {
    barrel(x,x+length,r,gunmetal);
    for (let i=0; i<count; i++) {
      const a = lineAngle(s,0) + i * circle / count;
      if (Math.cos(a-facing) <= .03) continue;
      line(rim(x,r,a),rim(x+length,r,a),'#b1c5dc99',.86);
      line(rim(x,r,a+.035),rim(x+length,r,a+.035),'#0a1c3290',.8);
    }
  }
  function wheel() {
    const x = thimble;
    const cone = () => {
      barrel(x,x+3.6,2.13,steel,3.18);
      for (let i=0; i<s.divisions; i++) {
        const theta = lineAngle(s,i);
        if (Math.cos(theta-facing) < .04) continue;
        const major = i % 5 === 0;
        const length = major ? 1.56 : .87;
        line(rim(x,2.13,theta),rim(x+length,2.13+length*1.05/3.6,theta),
          i === s.csrDiv ? '#a43013' : ink, major ? 1.35 : .94);
        if (major && Math.cos(theta-facing) > .3) label(rim(x+2.54,2.87,theta),String(i));
      }
    };
    const pieces = [
      cone,
      () => barrel(x+3.6,x+4.1,3.18),
      () => knurl(x+4.1,4.35,3.2,72),
      () => barrel(x+8.45,x+8.92,3.18,steel,2.84),
      () => barrel(x+8.92,x+9.85,1.01),
      () => knurl(x+9.85,2.04,1.48,42),
      () => barrel(x+11.89,x+12.15,1.34),
    ];
    for (const part of rightNear ? pieces : pieces.reverse()) part();
  }

  // Layering follows the eye along the spindle. The specimen sits between
  // the two faces even when rotating through the front elevation.
  if (rightNear) {
    frame();
    anvil();
    specimen();
    spindle();
    sleeve();
    wheel();
  } else {
    wheel();
    sleeve();
    spindle();
    specimen();
    anvil();
    frame();
  }
}
