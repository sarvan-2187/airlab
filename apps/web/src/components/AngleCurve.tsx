import type { Ref } from 'react';
import { WIDE_RELEASE_DEG } from '@airlab/physics';
import { curveLayout } from '../live/curve';
import type { CurveBox, CurveSample } from '../live/curve';
import '../coach.css';

/** The canvas is drawn at this size and scaled by CSS. */
export const CURVE_W = 640;
export const CURVE_H = 112;
const LINE = '#ff7a1a';
const BAND = 'rgba(74, 222, 128, 0.16)';
const ZERO = 'rgba(128, 128, 128, 0.45)';

/**
 * Paints the last seconds of the swing. Called from the frame loop, never from React
 * state, so the screen does not re-render 30 times a second.
 */
export function paintCurve(canvas: HTMLCanvasElement | null, pts: CurveSample[], box: Omit<CurveBox, 'w' | 'h'>) {
  const g = canvas?.getContext('2d');
  if (!canvas || !g) return;
  // Draw at the size it shows on screen, so lines and labels stay sharp and unstretched.
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const w = Math.round((canvas.clientWidth || CURVE_W / 2) * dpr);
  const h = Math.round((canvas.clientHeight || CURVE_H / 2) * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  g.clearRect(0, 0, w, h);
  const { segments, y, zeroY } = curveLayout(pts, { ...box, w, h, edge: 4 * dpr });
  if (!segments.length) return;
  if (!box.spring) {
    // The ±10° band where a release gives a true g, its limits named inside it on the left.
    const top = y(WIDE_RELEASE_DEG);
    const bottom = y(-WIDE_RELEASE_DEG);
    g.fillStyle = BAND;
    g.fillRect(0, top, w, bottom - top);
    const ink = getComputedStyle(canvas).color;
    const fontPx = Math.round(10 * dpr);
    g.font = `600 ${fontPx}px system-ui, sans-serif`;
    g.textAlign = 'left';
    if (bottom - top >= fontPx * 2.8) {
      g.fillStyle = ink;
      g.textBaseline = 'top';
      g.fillText(`+${WIDE_RELEASE_DEG}°`, 6 * dpr, top + 2 * dpr);
      g.textBaseline = 'bottom';
      g.fillText(`−${WIDE_RELEASE_DEG}°`, 6 * dpr, bottom - 2 * dpr);
    } else {
      // A wide swing squeezes the band: one label on a small pill, centred on it.
      const text = `±${WIDE_RELEASE_DEG}°`;
      const padX = 5 * dpr;
      const pillW = g.measureText(text).width + padX * 2;
      const pillH = fontPx + 6 * dpr;
      const cy = (top + bottom) / 2;
      g.fillStyle = getComputedStyle(canvas).backgroundColor;
      g.beginPath();
      g.roundRect(4 * dpr, cy - pillH / 2, pillW, pillH, pillH / 2);
      g.fill();
      g.fillStyle = ink;
      g.textBaseline = 'middle';
      g.fillText(text, 4 * dpr + padX, cy + dpr * 0.5);
    }
  }
  g.strokeStyle = ZERO;
  g.lineWidth = dpr;
  g.beginPath();
  g.moveTo(0, zeroY);
  g.lineTo(w, zeroY);
  g.stroke();
  g.strokeStyle = LINE;
  g.lineWidth = 2 * dpr;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  for (const seg of segments) {
    g.moveTo(seg[0]!.x, seg[0]!.y);
    for (const p of seg.slice(1)) g.lineTo(p.x, p.y);
  }
  g.stroke();
}

/**
 * The live curve's frame. The caption is for screen readers only: drawn on the curve it hid
 * the newest part of the swing, and the ±10° labels already say what the curve is.
 */
export function AngleCurve({ canvasRef, label }: { canvasRef: Ref<HTMLCanvasElement>; label: string }) {
  return (
    <figure className="live-curve">
      <figcaption className="visually-hidden">{label}</figcaption>
      <canvas ref={canvasRef} width={CURVE_W} height={CURVE_H} aria-hidden="true" />
    </figure>
  );
}
