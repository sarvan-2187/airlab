import type { Shape } from './camera';
import { useId, useRef } from 'react';
import { vernierT as t } from '@airlab/content/experiments/vernier';
import { drawScale, maxGapMm, moveJawMm, practiceLcMm } from '@airlab/physics/experiments/vernier';
import type { Round } from '@airlab/physics/experiments/vernier';

const ticks = Array.from({ length: 31 }, (_, i) => i);
const scaleX = (lengthMm: number) => 22 + 10 * lengthMm;

export function Loupe({ gapMm, zeroErrorMm, reveal = false }: { gapMm: number; zeroErrorMm: number; reveal?: boolean }) {
  const { linesMm, msrMm, matchMm, vsc } = drawScale(gapMm, zeroErrorMm);
  const x = (positionMm: number) => 24 + (positionMm - msrMm) * 28;
  return (
    <svg className="v-zoom" viewBox="0 0 336 92" role="img" aria-label={t('zoom')}>
      <rect width="336" height="46" fill="var(--sheet)" />
      <rect y="46" width="336" height="46" fill="var(--accent-tint)" />
      {reveal && <rect x={x(matchMm) - 9} y="2" width="18" height="87" rx="8" fill="var(--ok-tint)" />}
      <path d="M0 46H336" stroke="var(--field-edge)" />
      {ticks.filter(i => x(i) > 10 && x(i) < 326).map(i => (
        <g key={i} transform={`translate(${x(i)} 0)`} color={reveal && i === matchMm ? 'var(--ok)' : 'var(--ink)'}>
          <text y="17">{i}</text><path d="M0 23V46" stroke="currentColor" />
        </g>
      ))}
      {linesMm.map((posMm, i) => (
        <g key={i} transform={`translate(${x(posMm)} 0)`} color={reveal && i === vsc ? 'var(--ok)' : 'var(--accent-ink)'}>
          <path d="M0 46V69" stroke="currentColor" /><text y="84">{i}</text>
        </g>
      ))}
      {reveal && <path d={`M${x(matchMm)} 22v48`} stroke="var(--ok)" strokeWidth="3" />}
    </svg>
  );
}

type Props = { round: Round; gapMm: number; closed: boolean; shape: Shape; move?(valueMm: number): void };

export function Instrument({ round, gapMm, closed, shape, move }: Props) {
  const id = useId();
  const drag = useRef<{ x: number; startMm: number; pointer: number } | null>(null);
  const { diameterMm, zeroErrorMm } = round;
  const shownGapMm = closed ? 0 : gapMm;
  const jawX = scaleX(shownGapMm);
  const radius = diameterMm * 5;
  const scale = drawScale(shownGapMm, zeroErrorMm);
  const locked = closed || !move;
  const slide = (valueMm: number) => move?.(moveJawMm(valueMm, diameterMm));
  return (
    <svg className="v-tool" viewBox={closed ? '0 0 336 139' : '0 0 336 234'} role={locked ? 'img' : 'slider'}
      aria-label={t(closed ? 'closed' : locked ? shape : 'grip')} tabIndex={locked ? -1 : 0}
      aria-valuemin={locked ? undefined : diameterMm} aria-valuemax={locked ? undefined : maxGapMm}
      aria-valuenow={locked ? undefined : gapMm}
      onKeyDown={event => {
        if (locked) return;
        const key = event.key;
        if (key === 'Home') slide(diameterMm);
        else if (key === 'End') slide(maxGapMm);
        else if (key === 'ArrowLeft' || key === 'ArrowDown') slide(gapMm - practiceLcMm);
        else if (key === 'ArrowRight' || key === 'ArrowUp') slide(gapMm + practiceLcMm);
        else return;
        event.preventDefault();
      }}
      onPointerDown={event => {
        if (locked || !event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, startMm: gapMm, pointer: event.pointerId };
      }}
      onPointerMove={event => {
        const d = drag.current;
        if (!d || d.pointer !== event.pointerId) return;
        const width = event.currentTarget.getBoundingClientRect().width;
        slide(d.startMm + (event.clientX - d.x) * 336 / width / 10);
      }}
      onLostPointerCapture={() => { drag.current = null; }}>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#dce4ed" /><stop offset=".54" stopColor="#f9fcff" /><stop offset="1" stopColor="#a5b3c5" />
        </linearGradient>
        <radialGradient id={id + 'ball'} cx=".33" cy=".26" r=".76">
          <stop stopColor="#ffd990" /><stop offset=".5" stopColor="#ef8e35" /><stop offset="1" stopColor="#a94b18" />
        </radialGradient>
      </defs>
      <g fill={`url(#${id})`} stroke="#627289">
        <path transform={closed ? 'translate(0 11) scale(1 .65)' : undefined} d="M4 24H22V188L17 185L4 149Z" />
        <rect x="4" y="6" width="328" height="35" rx="4" />
      </g>
      {ticks.map(i => (
        <g key={i} transform={`translate(${scaleX(i)} 0)`} color="#152740">
          <path d={i % 5 ? 'M0 31V41' : 'M0 24V41'} stroke="currentColor" />
          {i % 5 === 0 && <text y="21">{i}</text>}
        </g>
      ))}
      <g transform={`translate(${jawX} 0)`}>
        <path transform={closed ? 'translate(0 11) scale(1 .65)' : undefined} d="M0 41H18V149L5 185L0 188Z" fill={`url(#${id})`} stroke="#627289" />
        <rect x="-12" y="41" width="120" height="28" rx="3" fill="#2748a7" />
        <path d="M6 94v27m4-27v27m4-27v27" stroke="#586e88" strokeWidth="1.5" />
      </g>
      {scale.linesMm.map((posMm, i) => (
        <g key={i} transform={`translate(${scaleX(posMm)} 0)`} color="white">
          <path d="M0 41V51" stroke="currentColor" />
          {i % 5 === 0 && <text y="64">{i}</text>}
        </g>
      ))}
      {!closed && <circle cx={22 + radius} cy="151" r={radius} fill={shape === 'sphere' ? `url(#${id}ball)` : '#eda341'} />}
      {!closed && shape === 'cylinder' && [0.6, 0.88, 0.97].map(f =>
        <circle key={f} cx={22 + radius} cy="151" r={radius * f} fill="none" stroke="#9c5617" strokeWidth=".8" />)}
    </svg>
  );
}
