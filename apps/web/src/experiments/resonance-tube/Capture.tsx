import { useEffect, useEffectEvent, useMemo, useState } from 'react';
import { speak, stopSpeaking } from '@airlab/ai';
import { tubeT as T } from '@airlab/content/experiments/resonance-tube';
import type { Lang } from '@airlab/contracts';
import { expectedLengths } from '@airlab/physics/experiments/resonance-tube';
import type { TubeSetup } from '@airlab/physics/experiments/resonance-tube';
import { Notice } from '../../components/Notice';
import { toggleOn } from '../../state/toggles';
import { DEMO_MIN_CM, airOf, demoFactor, demoNoise, demoTarget, demoTyped } from './demo';
import type { DemoFaults } from './demo';
import { DemoFaultList, DemoRig } from './DemoRig';
import type { Heard } from './hear';
import { Lengths } from './Lengths';
import { Live, MicProblem, Problem } from './Live';
import { Meter } from './Meter';
import { Stepper } from './Stepper';
import { STEPS, askAgain, countOf, nudge, readLength } from './tube';
import type { Action, Readings, Step } from './tube';
import { useTone } from './useTone';

type Props = {
  lang: Lang;
  setup: TubeSetup;
  from: 'phone' | 'fork';
  /** The four lengths, with a step still to do. */
  readings: Readings & { step: Step };
  onAction(a: Action): void;
  /** Set in the demo. */
  demo?: { faults: DemoFaults; onFaults(f: DemoFaults): void; onFill(): void };
  onDemo(): void;
  onBack(): void;
};

const SPARE_M = 0.08; // start this far above the second loud point

function useOffline(): boolean {
  const [off, setOff] = useState(() => !navigator.onLine);
  useEffect(() => {
    const look = () => setOff(!navigator.onLine);
    window.addEventListener('online', look);
    window.addEventListener('offline', look);
    return () => {
      window.removeEventListener('online', look);
      window.removeEventListener('offline', look);
    };
  }, []);
  return off;
}

/** How far the loud point rose. Null when nothing was marked and the tone was clear: the student chose by ear. */
function riseOf(heard: Heard | null): number | null {
  if (!heard) return null;
  const { riseDb, best, away, now } = heard.search;
  if (riseDb !== null) return riseDb;
  return heard.faint ? Math.max(0, (best ?? now) - (away ?? now)) : null;
}

export function Capture({ lang, setup, from, readings, onAction, demo, onDemo, onBack }: Props) {
  const { step } = readings;
  const fork = from === 'fork';
  const [length, setLength] = useState('');
  const [asked, setAsked] = useState<string | null>(null);
  const [short, setShort] = useState(false);
  const [waterCm, setWaterCm] = useState(DEMO_MIN_CM + 4);
  const faults = demo?.faults;
  const water = useMemo(() => (faults ? { factor: demoFactor(waterCm / 100, faults), noise: demoNoise(faults) } : null), [faults, waterCm]);
  const { phase, heard, trace, found, start, stop, again, forget } = useTone(setup.hz, from, water);
  const offline = useOffline();

  const target = faults ? demoTarget(step, faults) : expectedLengths(setup)[step < 2 ? 0 : 1];
  const near = { l: (target * 100).toFixed(0), from: ((target - SPARE_M) * 100).toFixed(0) };
  const on = phase === 'opening' || phase === 'room' || phase === 'setting' || phase === 'listening';
  const faint = heard?.faint === true;
  // Once the tone has played in this step the student may type a length, found or by ear.
  const canType = fork ? phase === 'listening' || heard !== null : found || (!on && heard !== null);
  const lengthM = demo ? demoTyped(step, waterCm / 100, demo.faults) : readLength(length);
  const doubt = lengthM === null ? null : askAgain(readings, lengthM);
  const partner = readings.marks[step ^ 1];

  function play() {
    stopSpeaking();
    void start();
  }

  function say(count: number) {
    // The lines say "Play the tone", so a student with a fork reads the screen instead.
    if (demo || fork || !toggleOn('coachVoice')) return;
    const key = count === 0 ? 'coach.start' : count >= 4 ? 'coach.done' : count === 2 ? 'coach.second' : 'coach.rising';
    const l2 = expectedLengths(setup)[1];
    void speak(T(key, lang, { l: (l2 * 100).toFixed(0), from: ((l2 - SPARE_M) * 100).toFixed(0) }), lang);
  }

  const welcome = useEffectEvent(() => {
    if (countOf(readings) === 0) say(0);
  });
  useEffect(() => {
    welcome();
    return stopSpeaking;
  }, []);

  function save() {
    if (lengthM === null) return;
    // A slip is asked about once. The demo's slips are on purpose.
    if (doubt && !demo && asked !== length) return setAsked(length);
    const mark = { lengthM, riseDb: fork ? null : riseOf(heard) };
    stop();
    forget();
    setLength('');
    setAsked(null);
    say(readings.marks.filter((m, i) => m !== null || i === step).length);
    onAction({ type: 'save', mark });
  }

  function faultsTo(f: DemoFaults) {
    stop();
    forget();
    demo?.onFaults(f);
  }

  if (phase === 'denied' || phase === 'missing' || phase === 'silent') return <MicProblem kind={phase} onRetry={play} onDemo={onDemo} onBack={stop} />;
  if (phase === 'faint') {
    return (
      <Problem
        title={T('faint.title')}
        text={T('faint.text', 'en', { hz: setup.hz })}
        steps={[T('faint.1'), T('faint.2'), T('faint.3')]}
        main={[T('retry'), play]}
        other={[T('toSetup'), onBack]}
        onBack={stop}
      />
    );
  }
  if (short) {
    const back = () => setShort(false);
    return (
      <Problem
        title={T('short.title')}
        text={T('short.text', 'en', { hz: setup.hz, l: near.l })}
        steps={[T('short.1'), T('short.2')]}
        main={[T('short.keep'), back]}
        other={[T('short.use'), () => onAction({ type: 'finish' })]}
        onBack={back}
      />
    );
  }

  const state = heard?.search.state ?? 'quiet';
  function title(): string {
    if (phase === 'opening' || phase === 'room' || phase === 'setting') return T(`meter.${phase}`);
    if (phase === 'idle' && !heard) return T(fork ? 'meter.offFork' : 'meter.off');
    if (fork) return T(phase === 'listening' ? 'meter.fork' : 'meter.offFork');
    if (faint) return T('meter.faint');
    return phase === 'idle' && !found ? T('meter.off') : T(`meter.${state}`);
  }
  function line(): string {
    if (phase === 'opening' || phase === 'room' || phase === 'setting') return T('say.wait');
    if (phase === 'idle') return heard ? T('say.stopped') : T(fork ? `say.fork${step}` : `say.${step}`, 'en', near);
    if (fork) return T('say.fork');
    if (faint) return T('say.faint');
    if (demo && (state === 'past' || state === 'at')) return T(`demo.${state}`);
    return T(`say.${state}`);
  }

  const stopButton = (
    <button type="button" className="btn btn-danger" onClick={stop}>
      <span className="stop-sq" aria-hidden="true" />
      {T(demo || (fork && canType) ? 'demo.stop' : fork ? 'stopFork' : 'stop')}
    </button>
  );
  const saveButton = (ready: boolean) => (
    <button type="button" className="btn btn-primary" disabled={!ready || lengthM === null} onClick={save}>
      {T('save')}
    </button>
  );
  const playButton = (
    <button type="button" className="btn btn-primary" onClick={play}>
      {T(fork ? 'listen' : 'play')}
    </button>
  );
  function actions() {
    if (demo) {
      if (on) {
        return (
          <>
            {stopButton}
            {/* The water is the reading here, so only while it stands at the loud point. */}
            {saveButton(state === 'at' || faint)}
          </>
        );
      }
      return (
        <>
          <button type="button" className="btn btn-secondary" onClick={demo.onFill}>
            {T('demo.fill')}
          </button>
          {playButton}
        </>
      );
    }
    if (!canType) return on ? stopButton : playButton;
    return (
      <>
        {fork && on ? (
          stopButton
        ) : (
          <button type="button" className="btn btn-secondary" onClick={again}>
            {T('again')}
          </button>
        )}
        {saveButton(true)}
      </>
    );
  }

  const meter = <Meter title={title()} heard={heard} trace={trace} fork={fork} compact={demo !== undefined} />;
  const wrong = length.trim() !== '' && lengthM === null;
  return (
    <Live title={T(step < 2 ? 'top.first' : 'top.second')} demo={demo !== undefined} onBack={onBack} actions={actions()}>
      {offline && !demo && <Notice kind="info">{T('offline')}</Notice>}
      <section className="lcard rt-card">
        <ol className="rt-steps" aria-label={T('steps', 'en', { n: step + 1 })}>
          {STEPS.map((i) => (
            <li key={i} className={i === step ? 'is-on' : readings.marks[i] ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>
              {T(`step.${i}`)}
            </li>
          ))}
        </ol>
      </section>
      {demo ? (
        <DemoRig air={airOf(waterCm, demo.faults)} on={on} saved={step >= 2} quarters={found && state === 'at' ? (step < 2 ? 1 : demo.faults.past ? 5 : 3) : undefined} onCm={setWaterCm}>
          {meter}
        </DemoRig>
      ) : (
        <section className="lcard rt-card">{meter}</section>
      )}
      <p className="rt-say" role="status">
        {line()}
      </p>
      {canType && !demo && (
        <section className="lcard rt-card">
          <div className="row">
            <label className="row-label" htmlFor="rt-length">
              {T(step < 2 ? 'length.1' : 'length.2')}
              <small>{T('length.hint')}</small>
            </label>
            <Stepper id="rt-length" value={length} invalid={wrong} describedBy="rt-length-note" nudge={(by) => nudge(length, 'length', by * 0.1, target * 100)} onChange={setLength} />
          </div>
          <p id="rt-length-note" className="rt-error" role="alert">
            {wrong ? T('length.bad') : asked === length && doubt ? T(`check.${doubt}`, 'en', { l: doubt === 'far' && partner ? (partner.lengthM * 100).toFixed(1) : near.l }) : ''}
          </p>
        </section>
      )}
      {step === 0 && !heard && !on && !demo && (
        <section className="lcard rt-card">
          <p className="rt-note">{T('resonance')}</p>
        </section>
      )}
      {demo && <DemoFaultList faults={demo.faults} onFaults={faultsTo} />}
      {countOf(readings) > 0 && (
        <section className="lcard rt-card" aria-label={T('lengths')}>
          <Lengths marks={readings.marks} />
          {!on && step > 0 && readings.marks[step - 1] && (
            <button type="button" className="btn btn-quiet" onClick={() => onAction({ type: 'redo', step: (step - 1) as Step })}>
              {T('redo')}
            </button>
          )}
          {!on && step === 2 && (
            <button type="button" className="btn btn-quiet" onClick={() => setShort(true)}>
              {T('onlyOne')}
            </button>
          )}
        </section>
      )}
    </Live>
  );
}
