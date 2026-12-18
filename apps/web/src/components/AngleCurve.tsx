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
  g.clearRect(0, 0, CURVE_W, CURVE_H);
  const { segments, y, zeroY } = curveLayout(pts, { ...box, w: CURVE_W, h: CURVE_H });
  if (!segments.length) return;
  if (!box.spring) {
    // The ±10° band where a release gives a true g, with its limits named at the side.
    const top = y(WIDE_RELEASE_DEG);
    const bottom = y(-WIDE_RELEASE_DEG);
    g.fillStyle = BAND;
    g.fillRect(0, top, CURVE_W, bottom - top);
    g.fillStyle = getComputedStyle(canvas).color;
    g.font = '600 24px system-ui, sans-serif';
    g.textAlign = 'left';
    g.textBaseline = 'bottom';
    g.fillText(`+${WIDE_RELEASE_DEG}°`, 8, top - 2);
    g.textBaseline = 'top';
    g.fillText(`−${WIDE_RELEASE_DEG}°`, 8, bottom + 2);
  }
  g.strokeStyle = ZERO;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(0, zeroY);
  g.lineTo(CURVE_W, zeroY);
  g.stroke();
  g.strokeStyle = LINE;
  g.lineWidth = 3;
  g.lineJoin = 'round';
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
