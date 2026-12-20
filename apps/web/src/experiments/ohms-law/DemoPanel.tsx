import { useRef, useState } from 'react';
import { ohmsLawT as T } from '@airlab/content/experiments/ohms-law';
import { analyseOhms } from '@airlab/physics/experiments/ohms-law';
import { Icon } from '../../components/Icon';
import { DEMO_READINGS, FAULTS, FEW, demoMeters, demoReading, demoRun, withFault } from './demo';
import type { DemoFaults } from './demo';
import { Bench } from './Bench';
import { ViewSwitch } from '../../components/exp/ViewSwitch';
import { toggleOn } from '../../state/toggles';
import { Graph } from './Graph';
import { Live } from './Live';
import { Meters, Rheostat } from './Meters';
import { ReadingsList } from './Readings';
import { readingsOf } from './table';
import type { Row } from './table';
import type { Run } from './wire';
import { MIN_TO_SEE, coach, countTitle, size } from './working';

type Props = {
  run: Run;
  faults: DemoFaults;
  rows: Row[];
  onDemo(faults: DemoFaults, rows: Row[]): void;
  onSee(): void;
  onBack(): void;
};

/** The drawn circuit. Its readings go through the same table and analysis as typed ones. */
export function DemoPanel({ run, faults, rows, onDemo, onSee, onBack }: Props) {
  const [slider, setSlider] = useState(0);
  const [flat,setFlat] = useState(true);
  const lastTick = useRef(-100);
  function change(value:number) {
    const next = Math.round(value*100)/100;
    if (Math.floor(next*10) !== Math.floor(slider*10) && performance.now()-lastTick.current>55 && toggleOn('tickBuzz')) {
      lastTick.current = performance.now();
      try { navigator.vibrate?.(8); } catch { /* Vibration is optional. */ }
    }
    setSlider(next);
  }
  const [restarted, setRestarted] = useState(false);
  const needle = demoMeters(slider, faults);
  const result = analyseOhms(readingsOf(rows, 'A').readings, run.wire, run.lc);
  const n = rows.length;
  const stopped = faults.few && n >= FEW;
  const done = stopped || n >= DEMO_READINGS;

  function say(): string {
    if (restarted && n === 0) return T('demo.restarted');
    if (stopped) return T('demo.stop');
    return n === 0 ? T('demo.title') : coach(n);
  }

  return (
    <Live
      title={countTitle(n)}
      demo
      onBack={onBack}
      actions={
        <>
          <button type="button" className={`btn ${done ? 'btn-primary' : 'btn-secondary'}`} disabled={n < MIN_TO_SEE} onClick={onSee}>
            {T('see')}
          </button>
          <button type="button" className={`btn ${done ? 'btn-secondary' : 'btn-primary'}`} disabled={stopped} onClick={() => onDemo(faults, [...rows, demoReading(slider, n, faults)])}>
            {T('demo.take')}
          </button>
        </>
      }
    >
      <p className="ohm-say" role="status">
        {say()}
      </p>
      <section className="lcard ohm-card">
        <ViewSwitch flat={flat} onChange={setFlat} />
        {flat ? <><Meters {...needle} /><Rheostat value={slider} onChange={change} /></> :
          <Bench {...needle} slider={slider} change={change} />}
        <p className="lcard-note">{T('demo.wire', 'en', { material: T(`pick.${run.wire.material}`), ...size(run.wire) })}</p>
      </section>

      {n > 0 && (
        <section className="lcard ohm-card" aria-label={T('tableTitle')}>
          <ReadingsList result={result} unit="A" />
          {result.rows.map(
            (r, k) =>
              r.odd && (
                <p key={k} className="ohm-why">
                  <Icon name="alert" className="" />
                  {T('outlier.title', 'en', { r: k + 1 })}
                </p>
              ),
          )}
        </section>
      )}
      {n > 1 && (
        <section className="lcard ohm-card">
          <Graph result={result} unit="A" height={206} />
        </section>
      )}

      <section className="lcard ohm-card ohm-toggles" aria-labelledby="ohm-faults">
        <h2 id="ohm-faults">{T('demo.mistakes')}</h2>
        {FAULTS.map((f) => (
          <label key={f}>
            <span>{T(`demo.${f}`)}</span>
            <input
              type="checkbox"
              role="switch"
              className="switch"
              checked={faults[f]}
              onChange={(e) => {
                setRestarted(n > 0);
                onDemo(withFault(faults, f, e.target.checked), []);
              }}
            />
          </label>
        ))}
        <button type="button" className="btn btn-quiet" onClick={() => onDemo(faults, demoRun(faults))}>
          {T('demo.fill')}
        </button>
      </section>
    </Live>
  );
}
