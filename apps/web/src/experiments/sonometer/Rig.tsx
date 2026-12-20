import { useRef } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { sonometerT as T } from '@airlab/content/experiments/sonometer';
import { MAX_CM, MIN_CM } from './session';

const LEFT = 48; // the fixed bridge, in drawing units
const SPAN = 216; // 100 cm

type Props = {
  cm: number;
  /** Shows the phone beside the box instead of the bridge handle. */
  phone?: boolean;
  /** Set to let the student drag the right bridge. */
  onCm?(cm: number): void;
  /** The wire sounding: it shows the two loops of an overtone when touched. */
  loops?: 1 | 2;
};

/** The apparatus. Orange is the part being measured: the wire between the bridges. */
export function Rig({ cm, phone, onCm, loops = 1 }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const a = LEFT;
  const b = LEFT + (cm / MAX_CM) * SPAN;
  const mid = (a + b) / 2;
  const clamp = (v: number) => Math.max(MIN_CM, Math.min(MAX_CM, Math.round(v)));

  function drag(e: PointerEvent) {
    if (!onCm || !svg.current) return;
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId);
    else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = svg.current.getBoundingClientRect();
    onCm(clamp((((e.clientX - box.left) / box.width) * 340 - LEFT) / (SPAN / MAX_CM)));
  }
  function key(e: KeyboardEvent) {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
    const to = e.key === 'Home' ? MIN_CM : e.key === 'End' ? MAX_CM : by === undefined ? null : cm + by;
    if (to === null || !onCm) return;
    e.preventDefault();
    onCm(clamp(to));
  }
  const loop = (from: number, to: number) => {
    const c = (from + to) / 2;
    return `M${from} 62Q${c} ${loops === 2 ? 46 : 38} ${to} 62Q${c} ${loops === 2 ? 78 : 86} ${from} 62Z`;
  };

  return (
    <svg ref={svg} viewBox={`0 0 340 ${phone ? 194 : 156}`} className="sono-rig" role={onCm ? 'group' : 'img'} aria-label={T(phone ? 'place.alt' : 'demo.alt')}>
      <rect x="20" y="84" width="264" height="44" rx="6" fill="var(--scene-floor)" stroke="var(--scene-rail)" strokeWidth="2" />
      {[90, 150, 210].map((x) => (
        <circle key={x} cx={x} cy="106" r="8" fill="var(--scene-rail)" />
      ))}
      <path d="M28 62H300" stroke="var(--scene-string)" strokeWidth="2" />
      <circle cx="300" cy="71" r="9" fill="none" stroke="var(--scene-string)" strokeWidth="2.5" />
      <path d="M309 71V116" stroke="var(--scene-string)" strokeWidth="2" />
      <rect x="295" y="116" width="28" height="34" rx="6" fill="var(--scene-rail)" stroke="var(--scene-string)" strokeWidth="1.5" />
      <text x="309" y="138" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--ink)">
        M
      </text>
      <circle cx="28" cy="62" r="4" fill="var(--scene-string)" />
      {[a, b].map((x, i) => (
        <path key={i} d={`M${x - 9} 84L${x} 62l9 22Z`} fill="var(--ink-muted)" />
      ))}
      <path className="sono-loop" d={loops === 2 ? loop(a, mid) + loop(mid, b) : loop(a, b)} />
      <path d={`M${a} 34V24M${b} 34V24M${a} 29H${b}`} stroke="var(--muted-2)" strokeWidth="1.5" />
      <text x={Math.max(mid, 60)} y="18" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--ink)">
        {phone ? (
          <tspan className="sono-v">ℓ</tspan>
        ) : (
          <>
            <tspan className="sono-v">ℓ</tspan> = {cm} cm
          </>
        )}
      </text>
      {onCm && (
        <g
          className="sono-handle"
          role="slider"
          tabIndex={0}
          aria-label={T('demo.bridge')}
          aria-valuemin={MIN_CM}
          aria-valuemax={MAX_CM}
          aria-valuenow={cm}
          aria-valuetext={`${cm} cm`}
          onPointerDown={drag}
          onPointerMove={drag}
          onKeyDown={key}
        >
          <circle cx={b} cy="106" r="28" fill="transparent" />
          <circle className="sono-grip" cx={b} cy="106" r="20" />
          <path d={`M${b - 4} 100l-6 6 6 6M${b + 4} 100l6 6-6 6`} fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {phone && (
        <>
          <rect x={mid - 16} y="136" width="32" height="54" rx="7" fill="var(--ink)" />
          <rect x={mid - 12} y="142" width="24" height="42" rx="3" fill="var(--sheet)" />
          <circle cx={mid} cy="139" r="1.8" fill="#ff7a1a" />
          <text x={mid + 26} y="152" fontSize="13" fontWeight="600" fill="var(--ink)">
            {T('place.mic')}
          </text>
        </>
      )}
    </svg>
  );
}
