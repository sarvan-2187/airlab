// Demo mode for the spring: a simulated mass on a spring served as a camera
// stream, like demoPendulum. The motion is m x'' = -k x with light damping,
// where m includes a third of the spring's own mass, so AirLab's k from it is
// a real measurement of a known spring.

export const DEMO_SPRING_K = 20; // N/m
export const DEMO_SPRING_DAMPING = 0.03; // 1/s, amplitude falls by about 25% in 10 s

const W = 640;
const H = 480;
const TOP = { x: 320, y: 40 };
const REST_PX = 240; // top of the spring to the centre of the mass at rest
const PULL_PX = 50; // how far the demo hand pulls the mass down
const MASS_RADIUS_PX = 18;
const COILS = 14;

/** Displacement below rest, in pixels, t seconds after letting go. */
export function springOffsetPx(tS: number, periodS: number): number {
  return PULL_PX * Math.exp(-DEMO_SPRING_DAMPING * tS) * Math.cos((2 * Math.PI * tS) / periodS);
}

/** The demo spring's period for this hanging mass and spring mass, in kg. */
export function demoSpringPeriodS(massKg: number, springMassKg: number): number {
  return 2 * Math.PI * Math.sqrt((massKg + springMassKg / 3) / DEMO_SPRING_K);
}

/** Rest stretch and pull, as fractions of the drawing, so the 3D view can scale them to metres. */
export const DEMO_SPRING_REST_PX = REST_PX;

/** The open demo spring's displacement below rest, in pixels, read by the 3D view; null when none is open. */
let sharedOffset: number | null = null;
export function demoSpringOffsetPx(): number | null {
  return sharedOffset;
}

let letGo: (() => void) | null = null;
export const DEMO_SPRING_RELEASE_DELAY_MS = 500;

export function releaseDemoSpring(): void {
  const release = letGo;
  if (release) setTimeout(release, DEMO_SPRING_RELEASE_DELAY_MS);
}

/** A canvas stream of a mass on a spring. Held pulled down, so it can be tapped, until releaseDemoSpring(). */
export function openDemoSpring(massKg: number, springMassKg: number): MediaStream {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const periodS = demoSpringPeriodS(massKg, springMassKg);
  let releasedAt: number | null = null;
  letGo = () => {
    releasedAt = performance.now();
  };

  const draw = (now: number) => {
    const offset = releasedAt === null ? PULL_PX : springOffsetPx((now - releasedAt) / 1000, periodS);
    sharedOffset = offset;
    const my = TOP.y + REST_PX + offset;
    ctx.fillStyle = '#d9d6cf';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#6b5a48';
    ctx.fillRect(0, 0, W, 34);
    // The coil: a zigzag from the top to the hook, stretching with the mass.
    const end = my - MASS_RADIUS_PX - 10;
    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(TOP.x, TOP.y);
    ctx.lineTo(TOP.x, TOP.y + 10);
    const step = (end - TOP.y - 20) / COILS;
    for (let i = 0; i < COILS; i++) ctx.lineTo(TOP.x + (i % 2 ? -12 : 12), TOP.y + 10 + step * (i + 0.5));
    ctx.lineTo(TOP.x, end - 10);
    ctx.lineTo(TOP.x, my);
    ctx.stroke();
    ctx.fillStyle = '#2b2b2b';
    ctx.beginPath();
    ctx.arc(TOP.x, TOP.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8641c';
    ctx.beginPath();
    ctx.arc(TOP.x, my, MASS_RADIUS_PX, 0, Math.PI * 2);
    ctx.fill();
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
  return canvas.captureStream(30);
}
