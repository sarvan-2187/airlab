import { ViewSwitch } from '../../components/exp/ViewSwitch';
import { GaugeSvg, useGaugeControls } from './Practice';
import { useLayoutEffect, useRef, useState } from 'react';
import type { Lang } from '@airlab/contracts';
import { screwGaugeT as t } from '@airlab/content/experiments/screw-gauge';
import { screwPosition } from '@airlab/physics/experiments/screw-gauge';
import type { GaugeSample, SpindlePosition } from '@airlab/physics/experiments/screw-gauge';
import { ExpScreen } from '../../components/exp/ExpScreen';
import { initialView, onThimble, panel, turn } from './gaugeView';
import type { Point, View } from './gaugeView';
import { useGaugeFeedback } from './haptics';
import { renderGauge } from './renderGauge';
import './gauge3d.css';

type Gesture = { id: number; start: Point; view: View; steps: number; turning: boolean };
const samples = { empty: 'modelZero', wire: 'modelWire', sheet: 'modelSheet' } as const;
const mm = (valueMm: number, digits: number) => valueMm.toFixed(digits) + ' ' + t('unit');

function pointer(e: React.PointerEvent<HTMLCanvasElement>): Point {
  const rect = e.currentTarget.getBoundingClientRect();
  return { x: (e.clientX - rect.left) * panel.width / rect.width, y: (e.clientY - rect.top) * panel.height / rect.height };
}

/** Unwrap the five divisions around the reference line. Only show the
 * sleeve marks exposed by the thimble, including the half-millimetres. */
function Scale({ position: s }: { position: SpindlePosition }) {
  const edge = 70 + 126 * s.steps / s.maxDiv;
  return (
    <svg className="sg-scale" viewBox="0 0 328 112" role="img"
      aria-label={t('modelScale') + ' · ' + t('partPsr') + ' ' + mm(s.psrMm, 1) + ' · ' + t('partCsr') + ' ' + s.csrDiv}>
      <rect width="328" height="112" fill="var(--paper)" />
      <rect x={edge} width={328-edge} height="112" fill="var(--accent-tint)" />
      <g fill="currentColor">
        {Array.from({ length: 1 + Math.floor(s.steps / s.divisions) }, (_, i) => {
          const x = 70 + i * s.divisions * 126 / s.maxDiv;
          return <g key={i} transform={`translate(${x} 56)`}>
            <path d={i % 2 === 0 ? 'M0 0V-21' : 'M0 0V20'} stroke="currentColor" strokeWidth="1.6" />
            <text y={i % 2 === 0 ? -30 : 38}>{i * s.pitchMm}</text>
          </g>;
        })}
      </g>
      <path d={`M10 56H${edge+44}`} stroke="var(--accent-ink)" strokeWidth="2.2" />
      {[-2,-1,0,1,2].map(n => (
        <g key={n} transform={`translate(${edge} ${56+n*21})`} fill={n ? 'currentColor' : 'var(--accent-ink)'}>
          {n !== 0 && <path d="M16 0H36" stroke="currentColor" strokeWidth="1.5" />}
          <text x="56" y="5">{(s.csrDiv - n + s.divisions) % s.divisions}</text>
        </g>
      ))}
    </svg>
  );
}

export function GaugePreview({ lang, back }: { lang: Lang; back(): void }) {
  const [flat, setFlat] = useState(false);
  const [s, setPosition] = useState(() => screwPosition('wire', 0));
  const [view, setView] = useState(initialView);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<Gesture | null>(null);
  const feedback = useGaugeFeedback();
  function step(steps: number) {
    const next = screwPosition(s.sample, steps);
    if (next.steps === s.steps) return;
    feedback.motion?.(s.steps, next.steps, s.minDiv, s.maxDiv, s.divisions);
    setPosition(next);
  }
  const interactive = useGaugeControls(s.steps, step, s.minDiv, s.maxDiv);
  const select = (sample: GaugeSample) => setPosition(screwPosition(sample, 0));
  const label = !s.contact ? 'modelGap' : s.sample === 'wire' ? 'objectWire' : s.sample === 'sheet' ? 'objectSheet' : 'modelZeroed';
  const reading = mm(s.gapMm, s.digits);

  useLayoutEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const ratio = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
    const w = Math.round(panel.width * ratio), h = Math.round(panel.height * ratio);
    if (el.width !== w || el.height !== h) {
      el.width = w;
      el.height = h;
    }
    ctx.setTransform(w/panel.width, 0, 0, h/panel.height, 0, 0);
    renderGauge(ctx, s, view);
  }, [s, view, flat]);

  return (
    <div className="sg-preview">
      <ExpScreen lang={lang} title={t(flat ? 'flatTitle' : 'modelTitle')} topLine={t('modelDemo')} onBack={back}
        dock={<button className="btn btn-primary" onClick={() => step(s.contact ? s.maxDiv : s.minDiv)}>
          {t(s.contact ? 'modelOpen' : 'modelClose')}
        </button>}>
        <section className="scard" data-contact={s.contact}>
          <div className="seg" role="group" aria-label={t('objectLabel')}>
            {(['empty','wire','sheet'] as const).map(sample => (
              <button key={sample} aria-pressed={s.sample === sample} onClick={() => select(sample)}>{t(samples[sample])}</button>
            ))}
          </div>
          <ViewSwitch flat={flat} onChange={setFlat} />
          {flat ? (
            <figure className="sg-figure">
              <GaugeSvg shownDiv={s.steps} openDiv={s.steps} wireDiv={s.sample === 'empty' ? null : s.minDiv}
                min={s.minDiv} max={s.maxDiv} sheet={s.sample === 'sheet'} viewBox="8 43 286 150"
                label={t('flatTitle')} interactive={interactive} />
            </figure>
          ) : <div className="sg-stage">
            <canvas ref={canvas} role="slider" aria-label={t('modelGrip')} aria-valuemin={s.minDiv}
              aria-valuemax={s.maxDiv} aria-valuenow={s.steps} aria-valuetext={reading} tabIndex={0}
              onKeyDown={e => {
                const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft');
                const dy = Number(e.key === 'ArrowUp') - Number(e.key === 'ArrowDown');
                if (e.key === 'Home') step(s.minDiv);
                else if (e.key === 'End') step(s.maxDiv);
                else if (!dx && !dy) return;
                else if (e.shiftKey) setView(turn(view,dx * 10,dy * 8));
                else step(s.steps + dx + dy);
                e.preventDefault();
              }}
              onPointerDown={e => {
                if (!e.isPrimary || e.button !== 0) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                const start = pointer(e);
                drag.current = { start, view, id: e.pointerId, steps: s.steps,
                  turning: onThimble(view, s, start, e.currentTarget.clientWidth) };
              }}
              onPointerMove={e => {
                const g = drag.current;
                if (!g || g.id !== e.pointerId) return;
                const p = pointer(e);
                const dx = p.x - g.start.x, dy = p.y - g.start.y;
                if (g.turning) step(g.steps - dy * s.divisions / 90);
                else setView(turn(g.view, dx * .43, dy * .35));
              }}
              onLostPointerCapture={() => { drag.current = null; }}
            />
            <button aria-label={t('modelReset')} onClick={() => setView(initialView)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 1 1 2 7M4 4v7h7" /></svg>
            </button>
          </div>}
          <div className="sg-result">
            <button disabled={s.contact} aria-label={t('turnRight')} onClick={() => step(s.steps - 1)}>{t('modelMinus')}</button>
            <div aria-live="polite"><span>{t(label)}</span><strong className="num">{reading}</strong></div>
            <button disabled={s.steps === s.maxDiv} aria-label={t('turnLeft')} onClick={() => step(s.steps + 1)}>{t('modelPlus')}</button>
          </div>
          <p className="text-muted">{t(flat ? 'flatHint' : 'modelHint')}</p>
          <div className="sg-caption"><strong>{t('modelScale')}</strong><span>{t('lcLabel')} · {mm(s.lcMm,s.digits)}</span></div>
          <Scale position={s} />
          <div className="working">
            <p className="text-muted">{t('modelEquation')}</p>
            <strong className="num">{mm(s.psrMm,1)} + {s.csrDiv} × {mm(s.lcMm,s.digits)} = {reading}</strong>
          </div>
          {feedback.control}
        </section>
      </ExpScreen>
    </div>
  );
}
