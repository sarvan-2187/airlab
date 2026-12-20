import { useEffect, useRef } from 'react';
import { tubeT as T } from '@airlab/content/experiments/resonance-tube';
import type { Air } from './demo';
import { H, START, W, draw, turn } from './tube3d';
import type { Look } from './tube3d';

const TURNS: Record<string, [number, number]> = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] };

/** The tube and its reservoir, to turn. The water follows the same slider as the 2D view. */
export function Rig3d({ air, on, saved }: { air: Air; on: boolean; saved: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const look = useRef<Look>(START);
  const drag = useRef<{ id: number; x: number; y: number; from: Look } | null>(null);
  const now = useRef({ air, on, saved });

  useEffect(() => {
    now.current = { air, on, saved };
  }, [air, on, saved]);

  useEffect(() => {
    const g = canvas.current?.getContext('2d');
    if (!g) return;
    const theme = window.matchMedia('(prefers-color-scheme: dark)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const names: [string, string, string] = [T('demo.lit1'), T('demo.lit2'), T('demo.lit3')];
    let shown = '';
    let id = 0;
    const loop = (ms: number) => {
      id = requestAnimationFrame(loop);
      const still = calm.matches;
      // Nothing moves without a tone, so nothing is drawn again either.
      const state = JSON.stringify([now.current, look.current, theme.matches, still, now.current.on && !still ? ms : 0]);
      if (state === shown) return;
      shown = state;
      g.setTransform(3, 0, 0, 3, 0, 0);
      draw(g, { ...now.current, t: ms / 1000, still, dark: theme.matches, look: look.current, names });
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);

  const reset = () => {
    look.current = START;
  };
  return (
    <div className="rt-model">
      <canvas
        ref={canvas}
        width={W * 3}
        height={H * 3}
        role="img"
        aria-label={T('demo.alt3d')}
        tabIndex={0}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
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
          const by = TURNS[e.key];
          if (!by) return;
          e.preventDefault();
          look.current = turn(look.current, ...by);
        }}
      />
      <div className="rt-orbit">
        <p>{T('demo.orbit')}</p>
        <button type="button" className="btn btn-quiet" onClick={reset}>
          {T('demo.resetView')}
        </button>
      </div>
      <p className="rt-note">{T(!on ? 'demo.nowave' : 'demo.nodes')}</p>
    </div>
  );
}
