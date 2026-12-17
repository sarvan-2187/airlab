import { useEffect, useRef } from 'react';
import { t } from '@airlab/content';
import type { Lang } from '@airlab/contracts';
import { DEFAULT_YAW_DEG, MAX_YAW_DEG, SCENE_DARK, SCENE_LIGHT, drawScene } from '../camera/demo3d';
import { demoTheta } from '../camera/demoPendulum';

/**
 * The demo pendulum in 3D, filling the screen behind the panels. Drag sideways to walk
 * round it. It shows the same swing the tracker measures; it measures nothing.
 */
export function Demo3D({ lang }: { lang: Lang }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const yaw = useRef(DEFAULT_YAW_DEG);
  const drag = useRef<{ x: number; yaw: number } | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let raf = 0;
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
      drawScene(ctx, w, h, yaw.current, demoTheta() ?? 0, 0.36, pal);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={ref}
      className="demo3d"
      role="img"
      aria-label={t('demo.view3dLabel', lang)}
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
