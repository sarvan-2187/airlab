import { useState } from 'react';
import type { ReactNode } from 'react';
import { tubeT as T } from '@airlab/content/experiments/resonance-tube';
import { DEMO_MAX_CM, DEMO_MIN_CM, FAULTS } from './demo';
import type { Air, DemoFaults } from './demo';
import { ViewSwitch } from '../../components/exp/ViewSwitch';
import { Rig3d } from './Rig3d';
import { Phone, Tube } from './Drawing';

const FINE_CM = 0.2;
const place = (cm: number) => Math.round(Math.max(DEMO_MIN_CM, Math.min(DEMO_MAX_CM, cm)) * 10) / 10;

/** The drawn tube beside the meter, with the water under the student's thumb. */
type Props = { air: Air; on: boolean; saved: boolean; quarters?: number; onCm(cm: number): void; children: ReactNode };

export function DemoRig({ air, on, saved, quarters, onCm, children }: Props) {
  const [flat, setFlat] = useState(true);
  const { cm } = air;
  const pos = ((cm - DEMO_MIN_CM) / (DEMO_MAX_CM - DEMO_MIN_CM)) * 100;
  return (
    <section className="lcard rt-card">
      <ViewSwitch flat={flat} onChange={setFlat} />
      {!flat && <Rig3d air={air} on={on} saved={saved} />}
      <div className={flat ? 'rt-demo' : undefined}>
        {flat && <svg viewBox="0 0 92 184" role="img" aria-label={T('demo.alt')} className="rt-draw">
          <Phone x={-14} y={2} />
          <Tube x={34} top={24} cm={cm} scale={1.5} height={156} width={32} quarters={quarters} />
        </svg>}
        <div>
          {children}
          <p className="rt-air">{T('demo.air', 'en', { l: cm.toFixed(1) })}</p>
        </div>
      </div>
      <div className="rt-slide">
        <button type="button" aria-label={T('demo.raise')} onClick={() => onCm(place(cm - FINE_CM))}>
          −
        </button>
        <input
          type="range"
          min={DEMO_MIN_CM}
          max={DEMO_MAX_CM}
          step={0.1}
          value={cm}
          aria-label={T('demo.slider')}
          aria-valuetext={`${cm.toFixed(1)} cm`}
          style={{ '--rt-at': `${pos}%` } as React.CSSProperties}
          onChange={(e) => onCm(place(Number(e.target.value)))}
        />
        <button type="button" aria-label={T('demo.lower')} onClick={() => onCm(place(cm + FINE_CM))}>
          +
        </button>
      </div>
      <p className="rt-ends" aria-hidden="true">
        <span>{T('demo.up')}</span>
        <span>{T('demo.down')}</span>
      </p>
    </section>
  );
}

export function DemoFaultList({ faults, onFaults }: { faults: DemoFaults; onFaults(f: DemoFaults): void }) {
  return (
    <section className="lcard rt-card rt-toggles">
      {FAULTS.map((f) => (
        <label key={f}>
          <span>{T(f === 'past' ? 'demo.skip' : `demo.${f}`)}</span>
          <input type="checkbox" role="switch" className="switch" checked={faults[f]} onChange={(e) => onFaults({ ...faults, [f]: e.target.checked })} />
        </label>
      ))}
    </section>
  );
}
