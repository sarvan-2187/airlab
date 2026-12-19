import { useEffect, useRef } from 'react';
import { springT, t } from '@airlab/content';
import type { Lang } from '@airlab/contracts';
import { DEFAULT_YAW_DEG, MAX_YAW_DEG, SCENE_DARK, SCENE_LIGHT, SPRING_REST_M, bobAt, drawScene, massAt } from '../camera/demo3d';
import type { Vec3 } from '../camera/demo3d';

/** How long the light trail behind the bob lasts. */
const TRAIL_S = 0.6;
import { DEMO_SPRING_REST_PX, demoSpringOffsetPx } from '../camera/demoSpring';
import { demoTheta } from '../camera/demoPendulum';

/**
 * The demo pendulum in 3D, filling the screen behind the panels. Drag sideways to walk
 * round it. It shows the same swing the tracker measures; it measures nothing.
 */
/** spring: show the demo spring bobbing instead of the pendulum. */
export function Demo3D({ lang, spring = false }: { lang: Lang; spring?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const yaw = useRef(DEFAULT_YAW_DEG);
  const drag = useRef<{ x: number; yaw: number } | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let raf = 0;
    const trail: { p: Vec3; t: number }[] = [];
    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    const frame = () => {
      const theme = document.documentElement.dataset.theme;
      const pal = theme === 'dark' || (theme !== 'light' && dark.matches) ? SCENE_DARK : SCENE_LIGHT;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      // The flat demo's pixels to metres: its rest stretch is SPRING_REST_M in the room.
      const offsetM = spring ? ((demoSpringOffsetPx() ?? 0) * SPRING_REST_M) / DEMO_SPRING_REST_PX : undefined;
      const theta = demoTheta() ?? 0;
      const now = performance.now() / 1000;
      trail.push({ p: offsetM === undefined ? bobAt(theta) : massAt(offsetM), t: now });
      while (trail.length > 0 && now - trail[0]!.t > TRAIL_S) trail.shift();
      drawScene(ctx, w, h, yaw.current, theta, 0.36, pal, offsetM, trail.map((q) => q.p));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [spring]);

  return (
    <canvas
      ref={ref}
      className="demo3d"
      role="img"
      aria-label={spring ? springT('spring.view3dLabel') : t('demo.view3dLabel', lang)}
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, yaw: yaw.current };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const next = drag.current.yaw - ((e.clientX - drag.current.x) / e.currentTarget.clientWidth) * 180;
        yaw.current = Math.max(-MAX_YAW_DEG, Math.min(MAX_YAW_DEG, next));
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
    />
  );
}
