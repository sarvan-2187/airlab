import { useEffect, useRef, useState } from 'react';
import { viscosityT as t } from '@airlab/content/experiments/viscosity';
import type { DemoOptions } from '@airlab/physics/experiments/viscosity';
import { ViewSwitch } from '../../components/exp/ViewSwitch';
import { FLAT, H, START, W, draw, fallOf, turn } from './jar3d';
import type { Look } from './jar3d';

/** Thick liquids are slow: the caption says the fall is sped up. */
const TIMES = 2;
const PAUSE_S = 1;

/** The jar with one ball after another falling through it, flat or turning. */
export function Bench({ options }: { options: DemoOptions }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const look = useRef<Look>(START);
  const drag = useRef<{ id: number; x: number; y: number; from: Look } | null>(null);
  const clock = useRef(0);
  const [flat, setFlat] = useState(true);
  const [now, show] = useState({ ball: 0, speed: 0 });

  // A new liquid or ball starts a new run. Changing the view does not.
  useEffect(() => {
    clock.current = 0;
  }, [options]);

  useEffect(() => {
    const g = canvas.current?.getContext('2d');
    if (!g) return;
    const theme = window.matchMedia('(prefers-color-scheme: dark)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const falls = Array.from({ length: options.count }, (_, k) => fallOf(options, k));
    const total = falls.reduce((a, f) => a + f.endS + PAUSE_S * TIMES, 0);
    let id = 0;
    let before: number | null = null;
    let told = -1;
    const loop = (ms: number) => {
      id = requestAnimationFrame(loop);
      clock.current = (clock.current + Math.min(0.1, before === null ? 0 : (ms - before) / 1000) * TIMES) % total;
      before = ms;
      let at = clock.current;
      let ball = 0;
      while (at > falls[ball]!.endS + PAUSE_S * TIMES && ball < falls.length - 1) at -= falls[ball++]!.endS + PAUSE_S * TIMES;
      const fall = falls[ball]!;
      // Reduced motion: the ball waits half way between the first and last mark.
      if (calm.matches) at = fall.marksCm[0] / 100 / fall.steady + fall.times[0];
      g.setTransform(3, 0, 0, 3, 0, 0);
      draw(g, { fall, t: at, dark: theme.matches, look: flat ? FLAT : look.current, still: calm.matches });
      if (ms - told > 150) {
        told = ms;
        show({ ball, speed: at >= fall.endS ? 0 : fall.at(at).speed });
      }
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [options, flat]);

  const reset = () => {
    look.current = START;
  };
  return (
    <div className="vis-bench">
      <ViewSwitch flat={flat} onChange={setFlat} />
      <canvas
        className={flat ? undefined : 'is-model'}
        ref={canvas}
        width={W * 3}
        height={H * 3}
        role="img"
        aria-label={t(flat ? 'alt2d' : 'alt3d')}
        aria-describedby="vis-orbit"
        tabIndex={flat ? undefined : 0}
        onPointerDown={(e) => {
          if (flat || !e.isPrimary || e.button !== 0) return;
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: look.current };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (d?.id === e.pointerId) look.current = turn(d.from, e.clientX - d.x, e.clientY - d.y);
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        onDoubleClick={reset}
        onKeyDown={(e) => {
          const by = ({ ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] } as Record<string, [number, number]>)[e.key];
          if (flat || !by) return;
          e.preventDefault();
          look.current = turn(look.current, ...by);
        }}
      />
      <div className="vis-figures">
        <p>
          <b className="num">
            {now.ball + 1} / {options.count}
          </b>
          <small>{t('ball')}</small>
        </p>
        <p>
          <b className="num">
            {now.speed.toFixed(4)} {t('velocity')}
          </b>
          <small>{t('speedNow')}</small>
        </p>
      </div>
      <div className="vis-orbit">
        <p id="vis-orbit" className="text-muted">
          {t(flat ? 'shown' : 'orbit')}
        </p>
        {!flat && (
          <button type="button" className="btn btn-quiet" onClick={reset}>
            {t('resetView')}
          </button>
        )}
      </div>
    </div>
  );
}
