import { ohmsLawT as T } from '@airlab/content/experiments/ohms-law';
import { AMMETER_MAX, VOLTMETER_MAX } from './demo';

const DIVISIONS = 30;
const CX = 75;
const CY = 88;

function Dial({ value, max, unit, name }: { value: number; max: number; unit: string; name: string }) {
  const at = (v: number, r: number): [number, number] => {
    const turn = ((-70 + (v / max) * 140) * Math.PI) / 180;
    return [CX + r * Math.sin(turn), CY - r * Math.cos(turn)];
  };
  const to = (v: number, a: number, b: number) => `M${at(v, a).join(' ')}L${at(v, b).join(' ')}`;
  return (
    <svg viewBox="0 0 150 98" role="img" aria-label={T('demo.reads', 'en', { name, x: value.toFixed(2), unit })}>
      {Array.from({ length: DIVISIONS + 1 }, (_, k) => {
        const v = (k / DIVISIONS) * max;
        const long = k % 5 === 0;
        const [tx, ty] = at(v, 70);
        return (
          <g key={k}>
            <path className={long ? 'ohm-tick is-long' : 'ohm-tick'} d={to(v, 58, long ? 47 : 52)} />
            {k % 10 === 0 && (
              <text x={tx} y={ty + 4} textAnchor="middle">
                {Number(v.toFixed(1))}
              </text>
            )}
          </g>
        );
      })}
      <path className="ohm-needle" d={to(value, 0, 54)} />
      <circle className="ohm-node" cx={CX} cy={CY} r="6" />
    </svg>
  );
}

/** The demo's two needle meters, with the same values in figures. */
export function Meters({ v, i }: { v: number; i: number }) {
  const one = (name: string, value: number, max: number, unit: string) => (
    <div>
      <Dial value={value} max={max} unit={unit} name={name} />
      <b>
        {value.toFixed(2)} {unit}
      </b>
      <small>{name}</small>
    </div>
  );
  return (
    <div className="ohm-dials">
      {one(T('demo.ammeter'), i, AMMETER_MAX, 'A')}
      {one(T('demo.voltmeter'), v, VOLTMETER_MAX, 'V')}
    </div>
  );
}

const LEFT = 31;
const RIGHT = 299;

/** The rheostat: drag the handle, or use the arrow keys. `value` runs from 0 (least current) to 1. */
export function Rheostat({ value, onChange }: { value: number; onChange(v: number): void }) {
  const x = LEFT + (RIGHT - LEFT) * value;
  return (
    <div>
      <div className="ohm-rheo">
        <svg viewBox="0 0 330 66" aria-hidden="true">
          <rect className="ohm-coil" x="14" y="36" width="302" height="26" rx="6" />
          {Array.from({ length: 35 }, (_, k) => (
            <path key={k} className="ohm-turn" d={`M${22 + k * 8.4} 37v24`} />
          ))}
          <path className="ohm-rod" d="M14 20H316" />
          <path className="ohm-jaw" d={`M${x - 5} 20h10v18h-10z`} />
          <circle className="ohm-grip" cx={x} cy="20" r="17" />
          <path className="ohm-arrows" d={`M${x - 4} 14l-6 6 6 6M${x + 4} 14l6 6-6 6`} />
        </svg>
        <input type="range" min="0" max="100" step="1" aria-label={T('demo.slider')} value={Math.round(value * 100)} onChange={(e) => onChange(Number(e.target.value) / 100)} />
      </div>
      <p className="ohm-ends" aria-hidden="true">
        <span>{T('demo.less')}</span>
        <span>{T('demo.more')}</span>
      </p>
    </div>
  );
}
