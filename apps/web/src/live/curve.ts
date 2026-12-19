// Maps the live curve's samples to points on its canvas. Pure, so it is tested
// without a DOM; AngleCurve paints what this returns.

export type CurveSample = { t: number; v: number }; // v: degrees, or the spring's stretch in px; NaN where the bob was lost
export type CurveBox = { w: number; h: number; windowS: number; spring: boolean; edge?: number };
export type Point = { x: number; y: number };

/** Gap kept above the largest swing, in canvas px. */
const EDGE = 6;
/** The vertical scale never shrinks below this, so a small swing still reads as small. */
const MIN_SPAN_DEG = 15;
const MIN_SPAN_SPRING_PX = 5;

export function curveLayout(pts: CurveSample[], box: CurveBox) {
  const real = pts.filter((p) => !Number.isNaN(p.v));
  const mid = box.spring && real.length ? real.reduce((a, p) => a + p.v, 0) / real.length : 0;
  const span = Math.max(box.spring ? MIN_SPAN_SPRING_PX : MIN_SPAN_DEG, ...real.map((p) => Math.abs(p.v - mid)));
  const tEnd = pts.length ? pts[pts.length - 1]!.t : 0;
  const x = (t: number) => box.w - ((tEnd - t) / box.windowS) * box.w;
  const y = (v: number) => box.h / 2 - ((v - mid) / span) * (box.h / 2 - (box.edge ?? EDGE));

  const segments: Point[][] = [];
  if (real.length >= 2) {
    let run: Point[] = [];
    for (const p of pts) {
      if (Number.isNaN(p.v)) {
        if (run.length >= 2) segments.push(run);
        run = [];
      } else run.push({ x: x(p.t), y: y(p.v) });
    }
    if (run.length >= 2) segments.push(run);
  }
  return { segments, y, zeroY: y(mid) };
}
