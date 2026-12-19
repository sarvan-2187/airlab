import { drawScale } from '@airlab/physics/experiments/vernier';
import { vernierT as t } from '@airlab/content/experiments/vernier';
import { camera, stage } from './camera';
import type { Point, Shape, View } from './camera';

type Profile = [number, number][];
type Paint = string | CanvasGradient;
type Model = { gapMm: number; diameterMm: number; zeroErrorMm: number; shape: Shape; view: View };

const steel = ['#949fad', '#e2e9ee', '#ffffff', '#acb9c7', '#e2e7ec', '#9ba9b9'];
const blue = ['#4f83e5', '#1c56b1', '#11387e', '#0b2553'];
const gold = ['#7e320c', '#e58727', '#ffcd69', '#fff1bc', '#efa045', '#ae4b10', '#6b2807'];
const graphite = '#182b40';

/**
 * Orthographic solids, drawn back to front. The camera always stays in front of
 * the scale. Both sets of etched ticks share a plane, even at a steep angle.
 * No texture downloads, WebGL context or continuous animation loop.
 */
export function paintModel(ctx: CanvasRenderingContext2D, model: Model) {
  const { gapMm, diameterMm, zeroErrorMm, shape, view } = model;
  const cam = camera(view);
  const { point, unit } = cam;
  const scale = drawScale(gapMm, zeroErrorMm);
  ctx.clearRect(0, 0, stage.width, stage.height);
  ctx.lineJoin = 'round';
  function ramp(x: number, y: number, u: number, v: number, stops: string[]) {
    const gradient = ctx.createLinearGradient(x, y, u, v);
    stops.forEach((stop, i) => gradient.addColorStop(i / (stops.length - 1), stop));
    return gradient;
  }
  function polygon(points: Point[], paint: Paint, edge?: string) {
    ctx.beginPath();
    points.forEach(({ x, y }, i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = paint;
    ctx.fill();
    if (edge) {
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = edge;
      ctx.stroke();
    }
  }
  function front(zMm: number, draw: () => void) {
    const p = point(0, 0, zMm);
    ctx.save();
    ctx.transform(cam.a * unit, cam.b * unit, 0, cam.d * unit, p.x, p.y);
    draw();
    ctx.restore();
  }

  // Extrude the jaw outline through the thickness of the instrument.
  function solid(profile: Profile, depthMm: number, paint: Paint, side = '#70869c') {
    const face = profile.map(([x, y]) => point(x, y, depthMm));
    const rear = profile.map(([x, y]) => point(x, y, -depthMm));
    polygon(rear, side, '#495a70');
    face.forEach((p, i) => {
      const j = (i + 1) % face.length;
      const next = face[j]!;
      const edge = rear[i]!;
      const cross = (next.x - p.x) * (edge.y - p.y) - (next.y - p.y) * (edge.x - p.x);
      if (cross >= 0) return;
      const upper = next.x > p.x;
      polygon([p, next, rear[j]!, edge], upper ? '#e4edf6' : side, '#64748c');
    });
    polygon(face, paint, '#596f86');
    ctx.strokeStyle = 'rgba(255,255,255,.68)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  function shadow(xMm: number, yMm: number, radiusMm: number) {
    const p = point(xMm, yMm, 0);
    ctx.save();
    ctx.translate(p.x + 4, p.y + 10);
    ctx.scale(radiusMm * unit, radiusMm * unit * 0.62);
    const fade = ctx.createRadialGradient(0, 0, 0.25, 0, 0, 1);
    fade.addColorStop(0, 'rgba(13,28,56,.26)');
    fade.addColorStop(1, 'rgba(13,28,56,0)');
    ctx.fillStyle = fade;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  function bolt(xMm: number, yMm: number, radiusMm: number) {
    const r = radiusMm;
    ctx.save();
    ctx.translate(xMm, yMm);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 2 * Math.PI);
    ctx.fillStyle = ramp(-r, -r, r, r, ['#576879', '#f1f3f6', '#6b7c8f']);
    ctx.fill();
    ctx.strokeStyle = '#41546e';
    ctx.lineWidth = 0.08;
    ctx.stroke();
    ctx.rotate(-0.6);
    ctx.fillStyle = '#465569';
    ctx.fillRect(-r * 0.8, -0.07, 1.6 * r, 0.14);
    ctx.restore();
  }

  // A round lock screw and its ridged cap, axis along Y.
  function knob() {
    const xMm = gapMm + 6.8;
    const stem = point(xMm, -3.5, 0);
    const cap = point(xMm, -6.4, 0);
    const radius = unit * 1.39;
    const height = unit * cam.d * 1.6;
    const ry = radius * Math.abs(Math.sin(view.pitch * Math.PI / 180));
    ctx.fillStyle = ramp(stem.x - unit / 2, 0, stem.x + unit / 2, 0, steel);
    ctx.fillRect(stem.x - unit / 2, cap.y, unit, stem.y - cap.y);
    ctx.beginPath();
    ctx.ellipse(cap.x, cap.y + (view.pitch < 0 ? 0 : height), radius, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#556679';
    ctx.fill();
    ctx.fillStyle = ramp(cap.x - radius, 0, cap.x + radius, 0,
      ['#34495e', '#d1dce7', '#ffffff', '#889eae', '#344359', '#8295a6']);
    ctx.fillRect(cap.x - radius, cap.y, radius * 2, height);
    ctx.fillStyle = '#17263c80';
    for (let i = -8; i <= 8; i++) ctx.fillRect(cap.x + radius * Math.sin(i / 5.6), cap.y, .9, height);
    ctx.beginPath();
    ctx.ellipse(cap.x, cap.y + (view.pitch < 0 ? height : 0), radius, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = view.pitch < 0 ? '#596b81' : '#dce3ea';
    ctx.fill();
    ctx.strokeStyle = '#70849a';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  function specimen() {
    if (!diameterMm) return;
    const r = diameterMm / 2;
    const c = point(r, 13.5, 0);
    const radius = r * unit;
    if (shape === 'sphere') {
      // The orthographic silhouette of a sphere is a circle at every angle.
      const shine = ctx.createRadialGradient(c.x - radius * .36, c.y - radius * .44, 0, c.x, c.y, radius);
      ['#fff9de', '#ffcf78', '#f69c32', '#e37313', '#a94709', '#863807', '#f4ac52']
        .forEach((color, i) => shine.addColorStop([0, .15, .46, .69, .88, .955, 1][i]!, color));
      ctx.fillStyle = shine;
      ctx.beginPath();
      ctx.arc(c.x, c.y, radius, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    // A turned cylinder along Z. The two projected end circles have a common
    // tangent on each side, perpendicular to the projected cylinder axis.
    const lengthMm = r * 1.6;
    const near = point(r, 13.5, lengthMm / 2);
    const far = point(r, 13.5, -lengthMm / 2);
    const angle = Math.atan2(near.y - far.y, near.x - far.x);
    const tangent = Math.atan2(Math.cos(angle) * cam.d, -Math.sin(angle) * cam.a + Math.cos(angle) * cam.b);
    const rim = (theta: number, zMm: number) => point(r + r * Math.cos(theta), 13.5 + r * Math.sin(theta), zMm);
    const p = rim(tangent, 0), q = rim(tangent + Math.PI, 0);
    const steps = Array.from({ length: 49 }, (_, i) => tangent + i * Math.PI / 48);
    const side = steps.map(theta => rim(theta, -lengthMm / 2));
    const dot = (side[24]!.x - far.x) * (near.x - far.x) + (side[24]!.y - far.y) * (near.y - far.y);
    if (dot > 0) steps.forEach((theta, i) => { steps[i] = theta + Math.PI; });
    polygon([...steps.map(theta => rim(theta, -lengthMm / 2)),
      ...steps.reverse().map(theta => rim(theta, lengthMm / 2))],
    ramp(p.x, p.y, q.x, q.y, gold), '#7d390c');
    front(lengthMm / 2, () => {
      ctx.translate(r, 13.5);
      ctx.fillStyle = ramp(-r, -r, r, r, ['#fff0bf', '#f8bb54', '#d08326', '#ffc868']);
      for (const size of [1, .965, .91, .84, .79, .72, .66, .55, .45, .34, .22]) {
        ctx.beginPath();
        ctx.arc(0, 0, r * size, 0, Math.PI * 2);
        if (size === 1) ctx.fill();
        ctx.strokeStyle = size === 1 ? '#ffdf99' : '#93501440';
        ctx.lineWidth = size === 1 ? .13 : .045;
        ctx.stroke();
      }
    });
  }

  function jaw(moving: boolean) {
    const xMm = moving ? gapMm : 0;
    const dir = moving ? 1 : -1;
    const profile: Profile = [[0, -3.5], [3.35, -3.5], [3.35, 5.2], [2.7, 6.1],
      [2.7, 13.3], [.74, 18.65], [0, 19]];
    // Keep a clockwise winding for both mirror-image jaws.
    const outline: Profile = profile.map(([x, y]) => [xMm + dir * x, y]);
    const a = point(xMm, 0, 1.25), b = point(xMm + dir * 3.35, 0, 1.25);
    const jawMetal = ramp(a.x, 0, b.x, 0, steel);
    const tip: Profile = [[0,-3.5], [0,-8.5], [.66,-8.14], [2.25,-5.45], [2.25,-3.5]];
    const upper: Profile = tip.map(([x, y]) => [xMm + dir * x, y]);
    solid(moving ? upper : upper.reverse(), .8, jawMetal);
    solid(moving ? outline : outline.reverse(), 1.25, jawMetal);
    front(1.25, () => {
      ctx.translate(xMm, 0);
      ctx.scale(dir, 1);
      ctx.fillStyle = '#46586d';
      ctx.fillRect(0, 4.1, .22, 14.7);
      ctx.fillStyle = '#eef5ff';
      ctx.fillRect(.23, 4.1, .13, 14.5);
      ctx.fillStyle = '#33445f70';
      ctx.fillRect(.42, 12.45, 2.2, .12);
      bolt(1.57, 5.2, .43);
    });
  }

  for (let i = 0; i < 32; i += 3) shadow(i, -1.6, 6);
  if (diameterMm) shadow(diameterMm / 2, 14.8, diameterMm * .7);
  // The nearer jaw occludes the object at contact. Turning past square swaps sides.
  const rightNearer = view.yaw > 0;
  jaw(!rightNearer);
  specimen();
  jaw(rightNearer);
  knob();

  const start = point(0, -3.8, 1.5), end = point(0, .25, 1.5);
  solid([[-3.4,-3.85], [32,-3.85], [32.4,-3.45], [32.4,.4], [-3.4,.4]], 1.5,
    ramp(0, start.y, 0, end.y, steel));
  front(1.5, () => {
    ctx.fillStyle = ramp(0, -3.85, 0, .4, ['#8b9ba9', '#f0f4f8', '#b6c1ce', '#f8fbff', '#c0ced8']);
    ctx.fillRect(-3.32, -3.75, 35.3, 4.08);
    ctx.fillStyle = '#74859a';
    ctx.fillRect(-3.3, -3.5, 35.3, .15);
    ctx.textAlign = 'center';
    ctx.font = 'bold 1.08px sans-serif';
    ctx.fillStyle = graphite;
    ctx.fillText(t('unit'), -1.86, -1.36);
    for (let i = 0; i <= 31; i++) {
      const major = i % 5 === 0;
      const lengthMm = major ? 1.7 : 1;
      ctx.fillRect(i - .055, .25 - lengthMm, major ? .16 : .1, lengthMm);
      if (major) ctx.fillText(String(i), i, -1.88);
    }
  });

  const xMm = gapMm;
  const top = point(xMm, .3, 1.5), bottom = point(xMm, 4, 1.5);
  solid([[xMm - 1.3, .25], [xMm + 11.4, .25], [xMm + 11.4, 3.7], [xMm + 11, 4.14],
    [xMm - 1, 4.14], [xMm - 1.3, 3.7]], 1.5, ramp(0, top.y, 0, bottom.y, blue), '#142f5d');
  front(1.5, () => {
    ctx.fillStyle = '#f8fbff';
    ctx.textAlign = 'center';
    ctx.font = 'bold .96px sans-serif';
    scale.linesMm.forEach((posMm, i) => {
      const major = i % 5 === 0;
      ctx.fillRect(posMm - .05, .25, major ? .15 : .095, major ? 1.53 : 1.06);
      if (major) ctx.fillText(String(i), posMm, 2.85);
    });
    bolt(xMm + 10.5, 2.08, .45);
    ctx.fillStyle = '#a0c3ff';
    ctx.fillRect(xMm - .95, 3.6, 11.94, .07);
  });
  // Thumb wheel below the carriage.
  front(.7, () => {
    ctx.translate(xMm + 7.4, 4.2);
    ctx.fillStyle = graphite;
    ctx.fillRect(-1.7, -.05, 3.4, .55);
    ctx.fillStyle = ramp(0, .35, 0, 1.76, steel);
    ctx.fillRect(-1.93, .34, 3.86, 1.38);
    ctx.fillStyle = '#344359aa';
    for (let i = -8; i <= 8; i++) ctx.fillRect(i * .22, .34, .075, 1.38);
  });
}
