// Development only: a drawn pendulum served as a camera stream, so the Live
// and Result screens can be built and checked on a computer with no camera.
// Enabled with ?fake=1 in `npm run dev`; never included in a production build.

const W = 640;
const H = 480;
const PIVOT = { x: 320, y: 40 };
const LENGTH_PX = 360;
const PERIOD_S = 2.09; // about 1 m at a 45 degree release
const START_DEG = 45;

export function isFakeCameraRequested(): boolean {
  return import.meta.env.DEV && new URLSearchParams(window.location.search).get('fake') === '1';
}

export function openFakePendulum(): MediaStream {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d')!;
  const started = performance.now();

  const draw = () => {
    const t = (performance.now() - started) / 1000;
    const ampDeg = Math.max(8, START_DEG - t * 0.15);
    const theta = ((ampDeg * Math.PI) / 180) * Math.cos((2 * Math.PI * t) / PERIOD_S);
    const bx = PIVOT.x + LENGTH_PX * Math.sin(theta);
    const by = PIVOT.y + LENGTH_PX * Math.cos(theta);

    g.fillStyle = '#d9d6cf'; // plain wall
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#6b5a48'; // door frame
    g.fillRect(0, 0, W, 34);
    g.strokeStyle = '#2b2b2b';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(PIVOT.x, PIVOT.y);
    g.lineTo(bx, by);
    g.stroke();
    g.fillStyle = '#e8641c'; // orange tape
    g.beginPath();
    g.arc(bx, by, 16, 0, Math.PI * 2);
    g.fill();
    requestAnimationFrame(draw);
  };
  draw();
  return canvas.captureStream(30);
}
