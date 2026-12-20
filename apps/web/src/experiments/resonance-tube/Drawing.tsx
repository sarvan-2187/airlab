import type { ReactNode } from 'react';

const WAVE_POINTS = 60;

type Props = {
  x: number;
  top: number;
  /** Air column, in centimetres. */
  cm: number;
  /** Drawing units for one centimetre. */
  scale: number;
  height: number;
  width?: number;
  /** Quarter waves that fit the air column: draws the wave. */
  quarters?: number;
  endCm?: number;
};

/** An open tube standing in water, with the sound wave in its air: still at the water, widest just above the mouth. */
export function Tube({ x, top, cm, scale, height, width = 34, quarters, endCm = 1.2 }: Props) {
  const water = top + cm * scale;
  const mid = x + width / 2;
  const side = (way: 1 | -1) =>
    Array.from({ length: WAVE_POINTS + 1 }, (_, i) => {
      const y = -endCm + ((cm + endCm) * i) / WAVE_POINTS;
      const swing = (width / 2 - 4) * Math.cos((Math.PI * (quarters ?? 0) * (y + endCm)) / 2 / (cm + endCm));
      return `${(mid + way * swing).toFixed(1)} ${(top + y * scale).toFixed(1)}`;
    }).join('L');
  return (
    <>
      <rect x={x + 1} y={water} width={width - 2} height={Math.max(0, top + height - water)} className="rt-water" />
      <path d={`M${x + 1} ${water}h${width - 2}`} className="rt-ink" strokeWidth="1.5" />
      <path d={`M${x} ${top}V${top + height}M${x + width} ${top}V${top + height}`} className="rt-ink" strokeWidth="2" />
      {quarters !== undefined && <path d={`M${side(1)}M${side(-1)}`} className="rt-wave" />}
    </>
  );
}

/** A length marked beside a drawing. */
export function Dim({ x, from, to, children }: { x: number; from: number; to: number; children: ReactNode }) {
  return (
    <>
      <path d={`M${x - 5} ${from}h10M${x - 5} ${to}h10M${x} ${from}V${to}`} className="rt-ink" strokeWidth="1.5" />
      <text x={x + 9} y={(from + to) / 2 + 4}>
        {children}
      </text>
    </>
  );
}

/** The phone lying flat, its speaker end at the right. */
export function Phone({ x, y }: { x: number; y: number }) {
  return (
    <>
      <rect x={x} y={y} width="78" height="11" rx="4" className="rt-solid" />
      <circle cx={x + 72} cy={y + 5.5} r="2.5" fill="#ff7a1a" />
    </>
  );
}
