import { useLayoutEffect, useRef, useState } from 'react';
import { vernierT as t } from '@airlab/content/experiments/vernier';
import { maxGapMm, moveJawMm, practiceLcMm } from '@airlab/physics/experiments/vernier';
import type { Round } from '@airlab/physics/experiments/vernier';
import { camera, defaultView, dragMm, onJaw, orbit, stage } from './camera';
import type { Point, Shape, View } from './camera';
import { Instrument } from './Instrument';
import { paintModel } from './model';

type Props = {
  round: Round;
  gapMm: number;
  closed: boolean;
  shape: Shape;
  move?: (gapMm: number) => void;
};
type Gesture = { id: number; origin: Point; start: View; gapMm: number; sliding: boolean };

export function Viewer({ round, gapMm, closed, shape, move }: Props) {
  const [flat, setFlat] = useState(false);
  const [view, setView] = useState(defaultView);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<Gesture | null>(null);
  const sliding = !!move && !closed;
  const shownMm = closed ? 0 : gapMm;

  useLayoutEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const ratio = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
    const w = Math.round(stage.width * ratio), h = Math.round(stage.height * ratio);
    if (el.width !== w || el.height !== h) {
      el.width = w;
      el.height = h;
    }
    ctx.setTransform(w / stage.width, 0, 0, h / stage.height, 0, 0);
    paintModel(ctx, { gapMm: shownMm, diameterMm: closed ? 0 : round.diameterMm,
      zeroErrorMm: round.zeroErrorMm, shape, view });
  }, [flat, closed, shownMm, round.diameterMm, round.zeroErrorMm, shape, view]);

  function local(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * stage.width / rect.width, y: (e.clientY - rect.top) * stage.height / rect.height };
  }

  function slide(valueMm: number) {
    move?.(moveJawMm(valueMm, round.diameterMm));
  }

  return (
    <div className="v-view">
      <div className="v-bar">
        <div className="seg" role="group" aria-label={t('view')}>
          <button aria-pressed={!flat} onClick={() => setFlat(false)}>{t('view3d')}</button>
          <button aria-pressed={flat} onClick={() => setFlat(true)}>{t('view2d')}</button>
        </div>
        {!flat && <div className="v-orbit">
          <button aria-label={t('turnLeft')} onClick={() => setView(orbit(view, -20, 0))}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5 4 9l4 4M4 9h10a5 5 0 1 1 0 10h-3" /></svg>
          </button>
          <button aria-label={t('resetView')} onClick={() => setView(defaultView)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 9 5v10l-9 5-9-5V7Zm0 20V12L3 7m9 5 9-5" /></svg>
          </button>
          <button aria-label={t('turnRight')} onClick={() => setView(orbit(view, 20, 0))}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m16 5 4 4-4 4m4-4H10a5 5 0 1 0 0 10h3" /></svg>
          </button>
        </div>}
      </div>
      {flat ? <Instrument round={round} gapMm={gapMm} closed={closed} shape={shape} move={move} /> : (
        <canvas className="v-model" ref={canvas} role={sliding ? 'slider' : 'img'} tabIndex={0}
          aria-label={t(sliding ? 'grip3d' : 'modelLabel')}
          aria-valuemin={sliding ? round.diameterMm : undefined} aria-valuemax={sliding ? maxGapMm : undefined}
          aria-valuenow={sliding ? gapMm : undefined}
          onKeyDown={e => {
            const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft');
            const dy = Number(e.key === 'ArrowUp') - Number(e.key === 'ArrowDown');
            if (e.key === 'Home' && sliding) slide(round.diameterMm);
            else if (e.key === 'End' && sliding) slide(maxGapMm);
            else if (!dx && !dy) return;
            else if (sliding && !e.shiftKey) slide(gapMm + (dx + dy) * practiceLcMm);
            else setView(orbit(view, dx * 10, dy * 8));
            e.preventDefault();
          }}
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            const origin = local(e);
            drag.current = { origin, id: e.pointerId, start: view, gapMm,
              sliding: sliding && onJaw(camera(view), gapMm, origin, e.currentTarget.clientWidth) };
          }}
          onPointerMove={e => {
            const g = drag.current;
            if (!g || e.pointerId !== g.id) return;
            const p = local(e);
            const dx = p.x - g.origin.x, dy = p.y - g.origin.y;
            if (g.sliding) slide(g.gapMm + dragMm(camera(g.start), dx, dy));
            else setView(orbit(g.start, -dx * .42, dy * .32));
          }}
          onLostPointerCapture={() => { drag.current = null; }}
        />
      )}
      <p className="text-muted" aria-live="polite" data-contact={sliding && gapMm === round.diameterMm}>
        {t(closed ? 'zeroHint' : sliding && gapMm !== round.diameterMm ? flat ? 'drag' : 'drag3d' : 'touching')}
        {!flat && (!sliding || gapMm === round.diameterMm) && ' ' + t('orbitHint')}
      </p>
    </div>
  );
}
