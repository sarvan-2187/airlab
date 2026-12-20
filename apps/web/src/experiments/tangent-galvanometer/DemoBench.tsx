import { useEffect, useMemo, useRef, useState } from 'react';
import { tangentGalvanometerT as T } from '@airlab/content/experiments/tangent-galvanometer';
import type { Lang } from '@airlab/contracts';
import { analyseTangent, coilField } from '@airlab/physics/experiments/tangent-galvanometer';
import { ViewSwitch } from '../../components/exp/ViewSwitch';
import { createNeedleReader } from '../../tracking/needle';
import { DEMO_COIL, DEMO_MAX_A, DEMO_PIVOT, DEMO_TIP, FAULTS, FEW, NO_FAULTS, OFF_MERIDIAN_DEG, blurred, demoField, demoFrame, demoRun, restingDeg, swing } from './demo';
import type { Faults } from './demo';
import { Graph } from './Graph';
import { Instrument, Live, Table, say, useCoach } from './Parts';
import { act, begin, measured, tick } from './session';
import type { Session } from './session';
import type { Bench } from './views';

type Props = { lang: Lang; onDone(s: Session): void; onBack(): void };
const STEP = 1 / 30;
const NAMES: Bench['names'] = [T('demo.earth'), T('demo.coil'), T('demo.sum')];
/** Too few currents to say anything. */
const MIN_TO_SEE = 2;

function zeroed(): Session {
  const reader = createNeedleReader(240, 240);
  reader.pick(demoFrame(0), DEMO_PIVOT, DEMO_TIP);
  const tip = reader.read(demoFrame(0));
  let s = begin(DEMO_PIVOT);
  for (let k = 0; k < 45; k++) s = tick(s, k * STEP, tip);
  return act(s, { type: 'zero' });
}

export function Demo({ lang, onDone, onBack }: Props) {
  const [flat, setFlat] = useState(true);
  const [faults, setFaults] = useState<Faults>(NO_FAULTS);
  const [amps, setAmps] = useState(0);
  const [reversed, setReversed] = useState(false);
  const [s, setS] = useState<Session>(zeroed);
  useCoach(s, lang);

  // What the loop below works on; the state above is what the screen shows.
  const live = useRef({ s, amps: 0, reversed: false, faults, needle: { deg: 0, speed: 0 }, t: 100 });
  const bench = useRef<Omit<Bench, 'dark'>>({ deg: 0, ratio: 0, offDeg: 0, names: NAMES });
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const reader = createNeedleReader(240, 240);
    reader.pick(demoFrame(0), DEMO_PIVOT, DEMO_TIP);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let id = 0;
    let before: number | null = null;
    let owed = 0;
    let frame = 0;
    const loop = (now: number) => {
      id = requestAnimationFrame(loop);
      const l = live.current;
      owed = Math.min(0.1, owed + (before === null ? 0 : (now - before) / 1000));
      before = now;
      if (owed < STEP) return;
      const ending = l.s.phase === 'end';
      const i = ending ? 0 : l.reversed ? -l.amps : l.amps;
      const rest = restingDeg(i, l.faults, ending);
      while (owed >= STEP) {
        owed -= STEP;
        l.needle = still.matches ? { deg: rest, speed: 0 } : swing(l.needle, rest, STEP);
        l.t += STEP;
        l.s = tick(l.s, l.t, blurred(l.faults, l.needle.speed, frame++) ? null : reader.read(demoFrame(l.needle.deg)));
      }
      bench.current = { deg: l.needle.deg, ratio: coilField(i, DEMO_COIL) / demoField(l.faults), offDeg: l.faults.meridian ? OFF_MERIDIAN_DEG : 0, names: NAMES };
      if (l.s.phase === 'done') {
        cancelAnimationFrame(id);
        done.current(l.s);
        return;
      }
      setS(l.s);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);

  function put(next: Session) {
    live.current.s = next;
    setS(next);
  }
  function setCurrent(a: number) {
    live.current.amps = a;
    live.current.reversed = false;
    setAmps(a);
    setReversed(false);
    if (a === 0) return;
    const next = act(live.current.s, { type: 'current', i: a });
    put(live.current.faults.strong ? act(next, { type: 'take' }) : next);
  }
  function flip() {
    live.current.reversed = !reversed;
    setReversed(!reversed);
  }
  function setFault(f: (typeof FAULTS)[number], on: boolean) {
    const next = { ...NO_FAULTS, [f]: on };
    live.current.faults = next;
    setFaults(next);
    setCurrent(0);
    put(zeroed());
  }

  const result = useMemo(() => analyseTangent(measured(s).readings, DEMO_COIL), [s]);
  const n = s.pairs.length;
  const stopped = faults.few && n >= FEW;
  const enough = n >= 3 || stopped;
  const ending = s.phase === 'end' || s.phase === 'done';
  const b = coilField(amps, DEMO_COIL) * 1e6;
  const bh = demoField(faults) * 1e6;
  const deg = Math.abs(s.deg ?? 0).toFixed(0);

  return (
    <Live
      title={T('top.count', 'en', { n })}
      demo
      onBack={onBack}
      actions={
        <>
          <button type="button" className={`btn ${enough ? 'btn-primary' : 'btn-secondary'}`} disabled={n < MIN_TO_SEE || ending} onClick={() => put(act(live.current.s, { type: 'end' }))}>
            {T('see')}
          </button>
          <button type="button" className={`btn ${enough ? 'btn-secondary' : 'btn-primary'}`} disabled={ending || amps === 0} onClick={flip}>
            {T(reversed ? 'demo.back' : 'demo.forward')}
          </button>
        </>
      }
    >
      <p className="tg-say" role="status">
        {say(s, true)}
      </p>
      <section className="lcard tg-card">
        <ViewSwitch flat={flat} onChange={setFlat} />
        <Instrument key={flat ? 'flat' : 'model'} bench={bench} flat={flat} label={T(flat ? 'demo.alt2d' : 'demo.alt3d', 'en', { deg })} />
        <div className="tg-figures">
          <p>
            <b className="num">{s.deg === null ? '–' : `${Math.abs(s.deg).toFixed(1)}°`}</b>
            <small>{T('angle')} θ</small>
          </p>
          <p>
            <b className="num">
              {reversed && amps > 0 ? '−' : ''}
              {amps.toFixed(2)} A
            </b>
            <small>{T('demo.current')} I</small>
          </p>
        </div>
        <label className="tg-slider">
          <span>{T('demo.current')}</span>
          <input type="range" min={0} max={DEMO_MAX_A} step={0.01} value={amps} disabled={ending || stopped} aria-valuetext={`${amps.toFixed(2)} A`} onChange={(e) => setCurrent(Number(e.target.value))} />
        </label>
        <p className="lcard-note num">{T('demo.ratio', 'en', { b: b.toFixed(1), bh: bh.toFixed(1), tan: (b / bh).toFixed(2) })}</p>
        <p className="lcard-note">{T('demo.setup', 'en', { n: DEMO_COIL.turns, r: DEMO_COIL.radiusM * 100 })}</p>
      </section>
      <section className="lcard tg-card" aria-label={T('tableTitle')}>
        <Table result={result} />
        {n > 1 && <Graph result={result} />}
      </section>
      <section className="lcard tg-card tg-toggles" aria-labelledby="tg-faults">
        <h2 id="tg-faults">{T('demo.mistakes')}</h2>
        {FAULTS.map((f) => (
          <label key={f}>
            <span>{T(`demo.${f}`)}</span>
            <input type="checkbox" role="switch" className="switch" checked={faults[f]} onChange={(e) => setFault(f, e.target.checked)} />
          </label>
        ))}
        <button type="button" className="btn btn-quiet btn-block" disabled={ending} onClick={() => onDone(demoRun(faults))}>
          {T('demo.fill')}
        </button>
      </section>
    </Live>
  );
}
