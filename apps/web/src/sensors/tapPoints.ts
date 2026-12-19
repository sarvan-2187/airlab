// Screen taps to analysis-frame pixels. The preview is drawn with
// object-fit contain or cover, so the frame can be letterboxed or cropped.

export type Box = { width: number; height: number };
export type Fit = 'contain' | 'cover';

/** A tap at (x, y) in the element's CSS pixels, mapped to frame pixels; null if it fell on a letterbox bar. */
export function tapToFrame(x: number, y: number, element: Box, frame: Box, fit: Fit): { x: number; y: number } | null {
  const sx = element.width / frame.width;
  const sy = element.height / frame.height;
  const scale = fit === 'contain' ? Math.min(sx, sy) : Math.max(sx, sy);
  const offX = (element.width - frame.width * scale) / 2;
  const offY = (element.height - frame.height * scale) / 2;
  const fx = (x - offX) / scale;
  const fy = (y - offY) / scale;
  if (fx < 0 || fy < 0 || fx > frame.width || fy > frame.height) return null;
  return { x: fx, y: fy };
}

/** The inverse, to draw a marker where a frame point shows on screen. */
export function frameToScreen(x: number, y: number, element: Box, frame: Box, fit: Fit): { x: number; y: number } {
  const sx = element.width / frame.width;
  const sy = element.height / frame.height;
  const scale = fit === 'contain' ? Math.min(sx, sy) : Math.max(sx, sy);
  return { x: x * scale + (element.width - frame.width * scale) / 2, y: y * scale + (element.height - frame.height * scale) / 2 };
}
