// Demo mode: a simulated pendulum served as a camera stream, so judges and
// students without a pendulum can try the whole run (taps, live tracking,
// result, viva, record). The motion is the true large-angle pendulum,
// θ'' = -(g/L) sin θ with light air damping, so the numbers AirLab measures
// from it are real measurements of a known pendulum.

export type DemoKind = 'wide' | 'careful';

export const DEMO_RELEASE_DEG: Record<DemoKind, number> = { wide: 45, careful: 8 };
/** The release-angle slider's range in demo mode. */
export const DEMO_MIN_DEG = 3;
export const DEMO_MAX_DEG = 60;
export const DEMO_LENGTH_M = 1.0;
export const DEMO_G = 9.78; // Chennai (CONTEXT.md section 7)
/** Amplitude falls by about 15% a minute, like a real bob in still air. */
export const DEMO_DAMPING = 0.0027;

const W = 640;
const H = 480;
const PIVOT = { x: 320, y: 40 };
const PX_PER_M = 360;
const BOB_RADIUS_PX = 16;
const MAX_STEP_S = 0.002;
const MAX_CATCH_UP_S = 1;

export type PendulumState = { theta: number; omega: number };

/** One RK4 step of the damped nonlinear pendulum. */
export function stepPendulum(s: PendulumState, dt: number, lengthM = DEMO_LENGTH_M, g = DEMO_G, damping = DEMO_DAMPING): PendulumState {
  const k = g / lengthM;
  const acc = (th: number, om: number) => -k * Math.sin(th) - 2 * damping * om;
  const k1t = s.omega;
  const k1o = acc(s.theta, s.omega);
  const k2t = s.omega + (dt / 2) * k1o;
  const k2o = acc(s.theta + (dt / 2) * k1t, k2t);
  const k3t = s.omega + (dt / 2) * k2o;
  const k3o = acc(s.theta + (dt / 2) * k2t, k3t);
  const k4t = s.omega + dt * k3o;
  const k4o = acc(s.theta + dt * k3t, k4t);
  return {
    theta: s.theta + (dt / 6) * (k1t + 2 * k2t + 2 * k3t + k4t),
    omega: s.omega + (dt / 6) * (k1o + 2 * k2o + 2 * k3o + k4o),
  };
}

/** Advances the pendulum by `seconds` in small steps. */
export function advance(s: PendulumState, seconds: number, lengthM = DEMO_LENGTH_M, g = DEMO_G, damping = DEMO_DAMPING): PendulumState {
  let state = s;
  let left = seconds;
  while (left > 1e-12) {
    const dt = Math.min(MAX_STEP_S, left);
    state = stepPendulum(state, dt, lengthM, g, damping);
    left -= dt;
  }
  return state;
}

/** The open demo's pendulum, read by the 3D view so both views show the same swing. */
let shared: PendulumState | null = null;

/** The swing angle of the open demo pendulum, in radians, or null when no demo is open. */
export function demoTheta(): number | null {
  return shared ? shared.theta : null;
}

/** Lets go of the bob in the open demo stream, like a student after pressing Start. */
let letGo: (() => void) | null = null;
/** How long after Start the demo bob is let go, as a student's hand would be. */
export const DEMO_RELEASE_DELAY_MS = 500;

export function releaseDemoBob(): void {
  const release = letGo;
  if (release) setTimeout(release, DEMO_RELEASE_DELAY_MS);
}

/**
 * A canvas stream of a pendulum on a plain wall. The bob is held still at the
 * release angle, so it can be tapped, until releaseDemoBob() lets it go.
 */
export function openDemoPendulum(kind: DemoKind, releaseDeg = DEMO_RELEASE_DEG[kind], lengthM = DEMO_LENGTH_M): MediaStream {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  let state: PendulumState = { theta: (releaseDeg * Math.PI) / 180, omega: 0 };
  let last = performance.now();
  let held = true;
  shared = state;
  letGo = () => {
    held = false;
  };
  const r = lengthM * PX_PER_M;

  const draw = (now: number) => {
    // Catch up after a short stall, so the swing keeps real time. A hidden tab pauses drawing: do not jump by minutes.
    if (!held) state = advance(state, Math.min((now - last) / 1000, MAX_CATCH_UP_S), lengthM);
    shared = state;
    last = now;
    const bx = PIVOT.x + r * Math.sin(state.theta);
    const by = PIVOT.y + r * Math.cos(state.theta);
    ctx.fillStyle = '#d9d6cf'; // plain wall
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#6b5a48'; // door frame
    ctx.fillRect(0, 0, W, 34);
    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(PIVOT.x, PIVOT.y);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.fillStyle = '#2b2b2b';
    ctx.beginPath();
    ctx.arc(PIVOT.x, PIVOT.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8641c'; // orange tape
    ctx.beginPath();
    ctx.arc(bx, by, BOB_RADIUS_PX, 0, Math.PI * 2);
    ctx.fill();
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
  return canvas.captureStream(30);
}
