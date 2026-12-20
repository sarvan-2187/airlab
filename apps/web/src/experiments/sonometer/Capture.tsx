import { ViewSwitch } from '../../components/exp/ViewSwitch';
import { Rig as FlatRig } from './Rig';
import { useCallback, useEffect, useRef, useState } from 'react';
import { speak, stopSpeaking } from '@airlab/ai';
import { labT } from '@airlab/content';
import { sonometerT as T } from '@airlab/content/experiments/sonometer';
import type { Lang } from '@airlab/contracts';
import { SONOMETER_MIN_LENGTHS, analyseSonometer } from '@airlab/physics/experiments/sonometer';
import type { SonometerReading } from '@airlab/physics/experiments/sonometer';
import { Icon } from '../../components/Icon';
import { Notice } from '../../components/Notice';
import { toggleOn } from '../../state/toggles';
import { DEMO_LENGTHS, demoPluck, demoSound, demoSteps } from './demo';
import type { DemoFaults } from './demo';
import { Level } from './Level';
import { OVER_ROOM_DB } from './pluck';
import { Problem } from './Problem';
import { Readings } from './Readings';
import { Model } from './Model';
import { buzz } from './model3d';
import { CLEAR_PLUCKS, MAX_CM, MIN_CM, parseLength, session } from './session';
import type { Action, Session } from './session';
import { Spectrum } from './Spectrum';
import { Stepper } from './Stepper';
import { useListen } from './useListen';
import { fixed } from './working';

type Props = {
  lang: Lang;
  demo: boolean;
  session: Session;
  onSession(s: Session): void;
  onSee(): void;
  onBack(): void;
  onDemo(): void;
};

// The 3D model ships separately. Keep the original flat demo usable in
// builds without that module, without offering a duplicate view.
const hasModel = Object.keys(import.meta.glob('./Model.tsx')).length > 0;
const FAULTS = ['touched', 'misread', 'slipping', 'noisy'] as const;
const NO_FAULTS: DemoFaults = { touched: false, misread: false, slipping: false, noisy: false };
/** If the detector says nothing about a demo pluck by now, it heard nothing clear. */
const DEMO_WAIT_MS = 2200;
const FILL_GAP_MS = 400;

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

export function Capture({ lang, demo, session: s, onSession, onSee, onBack, onDemo }: Props) {
  const [faults, setFaults] = useState(NO_FAULTS);
  // The demo's wire is sounding: one pluck at a time.
  const [plucking, setPlucking] = useState<{ cm: number } | null>(null);
  const [filling, setFilling] = useState(false);
  const fillTurn = useRef(0);
  const [flat, setFlat] = useState(false);
  const offline = useOffline();

  const ear = useListen(
    demo,
    (hz) => heard(hz),
    () => onSession(session(s, { type: 'stop' })),
  );
  // The student chose to go on in this loud room, so do not stop them again at every length.
  const loudRoom = useRef<number | undefined>(undefined);
  const { start: startEar, stop: stopEar, play } = ear;

  function heard(hz: number | null) {
    if (demo && !plucking) return; // "Fill in 6 readings" measures its own sounds
    setPlucking(null);
    const next = session(s, { type: 'pluck', hz, cm: plucking?.cm });
    onSession(next);
    if (next.last.kind !== 'saved' && next.last.kind !== 'nothing') return;
    if (demo) {
      setFaults((f) => ({ ...NO_FAULTS, slipping: f.slipping })); // a one-off mistake spoils one reading
      return;
    }
    stopEar();
    if (!toggleOn('coachVoice')) return;
    const enough = analyseSonometer(next.readings).lengths >= DEMO_LENGTHS;
    void speak(next.last.kind === 'nothing' ? T('coach.again', lang) : enough ? T('coach.done', lang) : T('coach.next', lang, { l: next.lengthCm }), lang);
  }

  const latest = useRef(heard);
  useEffect(() => {
    latest.current = heard;
  });
  useEffect(() => {
    if (!plucking) return;
    const timer = setTimeout(() => latest.current(null), DEMO_WAIT_MS);
    return () => clearTimeout(timer);
  }, [plucking]);

  const leave = useCallback(() => {
    fillTurn.current++;
    stopSpeaking();
  }, []);
  useEffect(() => leave, [leave]);

  const send = (a: Action) => onSession(session(s, a));
  const cm = parseLength(s.lengthCm);
  const { rows, lengths } = analyseSonometer(s.readings);
  const listening = ear.phase === 'opening' || ear.phase === 'room' || ear.phase === 'listening' || ear.phase === 'hearing';
  const busy = demo ? filling || plucking !== null : listening;

  function start(room?: number) {
    loudRoom.current = room;
    stopSpeaking();
    send({ type: 'listen' });
    void startEar(room);
  }
  function stop() {
    stopEar();
    send({ type: 'stop' });
  }
  const [strike, setStrike] = useState(0);
  const [feedback, setFeedback] = useState(() => toggleOn('tickBuzz'));
  function pluck() {
    if (cm === null) return;
    stopSpeaking();
    const p = demoPluck(cm, s.redo ?? s.readings.length, faults, s.tries);
    setStrike(n => n + 1);
    if (feedback) buzz([13, 24, 7]);
    setPlucking({ cm: p.typedCm });
    void play((rate) => demoSound(p, rate));
  }
  async function fill() {
    const turn = ++fillTurn.current;
    stopSpeaking();
    setFilling(true);
    const source = await startEar();
    const readings: SonometerReading[] = [];
    for (const step of demoSteps(faults, source?.sampleRate ?? 48000)) {
      if (turn !== fillTurn.current) return;
      setStrike(n => n + 1);
      source?.play?.(step.sound);
      readings.push(step.reading);
      onSession({ ...session(s, { type: 'load', readings: [...readings] }), last: { kind: 'saved', index: readings.length - 1 } });
      await new Promise((done) => setTimeout(done, FILL_GAP_MS));
    }
    if (turn !== fillTurn.current) return;
    stopEar();
    setFaults(NO_FAULTS);
    setFilling(false);
  }

  if (!demo && (ear.phase === 'denied' || ear.phase === 'missing' || ear.phase === 'loud' || ear.phase === 'silent')) {
    return <Problem kind={ear.phase} roomDb={ear.roomDb} onBack={stopEar} onRetry={() => start()} onDemo={onDemo} onGoOn={() => start(ear.roomDb ?? undefined)} />;
  }

  const l = s.lengthCm;
  function line(): string {
    if (filling) return T('demo.filling');
    if (demo ? plucking : ear.phase === 'hearing') return T('say.hearing');
    if (!demo) {
      if (ear.phase === 'opening') return T('say.opening');
      if (ear.phase === 'room') return T('say.room');
      if (ear.phase === 'timeout') return T('say.timeout');
    }
    switch (s.last.kind) {
      case 'saved':
        return T(lengths >= SONOMETER_MIN_LENGTHS ? 'say.enough' : demo ? 'demo.saved' : 'say.saved', 'en', { r: s.last.index + 1, l });
      case 'nothing':
        return T('say.again');
      case 'clear':
        return T(demo ? 'demo.more' : 'say.more');
      case 'unclear':
        return T(demo ? 'demo.unclear' : 'say.unclear');
      case 'none':
        if (!demo && listening) return T('say.pluck');
        if (cm === null) return T('length.bad');
        if (s.redo !== null) return T('say.redo', 'en', { r: s.redo + 1 });
        return T(demo ? 'demo.ready' : 'say.ready', 'en', { l });
    }
  }

  const db = ear.live?.db ?? null;
  const loudEnough = ear.roomDb !== null && db !== null && db >= ear.roomDb + OVER_ROOM_DB;
  const hearing = loudEnough ? (ear.live?.hz ?? null) : null;
  const heardHz = hearing ?? s.plucks[s.plucks.length - 1] ?? null;
  const enough = lengths >= DEMO_LENGTHS;

  function title(): string {
    if (s.redo !== null) return T('reading', 'en', { r: s.redo + 1 });
    if (demo && s.readings.length === 0) return T('demo.title');
    if (s.readings.length === 0 || s.readings.length > DEMO_LENGTHS) return T('reading', 'en', { r: s.readings.length + 1 });
    return T('reading.count', 'en', { n: s.readings.length });
  }

  return (
    <main className="live sono-live" lang="en">
      <header className="topbar">
        <button type="button" className="round" onClick={onBack} aria-label={labT('lab.back')}>
          <Icon name="back" className="" />
        </button>
        <h1 className="topbar-title">{title()}</h1>
        {demo ? <span className="pill">{T('demo.tag')}</span> : <span className="round" style={{ visibility: 'hidden' }} aria-hidden="true" />}
      </header>

      {offline && !demo && <Notice kind="info">{T('offline')}</Notice>}

      {demo && hasModel && <ViewSwitch flat={flat} onChange={setFlat} />}
      {demo && flat ? (
        <section className="lcard sono-card sono-demo">
          <FlatRig cm={cm ?? 50} loops={faults.touched ? 2 : 1}
            onCm={value => !busy && value !== cm && send({type:'length',cm:String(value)})} />
        </section>
      ) : demo ? (
        <section className="lcard sono-card sono-demo">
          <Model cm={cm ?? 50} strike={strike} disabled={busy} pluck={pluck} feedback={feedback} setFeedback={setFeedback} loops={faults.touched ? 2 : 1} onCm={(v) => !busy && v !== cm && send({ type: 'length', cm: String(v) })} />
        </section>
      ) : (
        <section className="lcard sono-card">
          <div className="row">
            <label className="row-label" htmlFor="sono-length">
              {T('length.label')}
              <small id="sono-length-hint">{T('length.hint')}</small>
            </label>
            <Stepper
              id="sono-length"
              value={s.lengthCm}
              disabled={busy}
              invalid={cm === null}
              describedBy="sono-length-hint"
              nudge={(by) => String(Math.max(MIN_CM, Math.min(MAX_CM, Math.round((cm ?? 50) + by))))}
              onChange={(v) => send({ type: 'length', cm: v })}
            />
          </div>
        </section>
      )}

      <section className="lcard sono-card sono-scope">
        <p className="sono-say" role="status">
          {line()}
        </p>
        <div className="sono-top">
          <p>
            <span className="label">{T('frequency')}</span>
            <span className="sono-n">
              {heardHz === null ? '–' : fixed(heardHz)} <small>Hz</small>
            </span>
          </p>
          <span className="sono-plucks" role="img" aria-label={T('plucks', 'en', { n: s.plucks.length })}>
            {T('pluck')}
            {Array.from({ length: CLEAR_PLUCKS }, (_, i) => (
              <i key={i} className={i < s.plucks.length ? 'is-on' : ''} />
            ))}
          </span>
        </div>
        <Spectrum data={ear.live?.spectrum ?? null} hz={hearing} height={demo ? 92 : 124} />
        <Level db={db} roomDb={ear.roomDb} text={T(loudEnough ? 'level.good' : 'level.quiet')} />
      </section>

      {demo && (
        <section className="lcard sono-card sono-toggles">
          {FAULTS.map((f) => (
            <label key={f}>
              <span>{T(`demo.${f}`)}</span>
              <input type="checkbox" role="switch" className="switch" checked={faults[f]} disabled={busy} onChange={(e) => setFaults({ ...faults, [f]: e.target.checked })} />
            </label>
          ))}
          <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => void fill()}>
            {T('demo.fill')}
          </button>
        </section>
      )}

      <section className="lcard sono-card" aria-label={T('tableTitle')}>
        {rows.length > 0 ? (
          <Readings rows={rows} onRemove={busy ? undefined : (index) => send({ type: 'remove', index })} />
        ) : (
          <p className="lcard-note">{T('firstNote')}</p>
        )}
        {s.plucks.length > 0 && (
          <p className="lcard-note">
            {s.plucks.map((hz, i) => (
              <span key={i} className="sono-pluck">
                {T('pluckN', 'en', { i: i + 1, hz: fixed(hz) })}
              </span>
            ))}
          </p>
        )}
      </section>

      <div className="live-actions sono-actions">
        {rows.length >= 2 && (
          <button type="button" className={`btn ${enough ? 'btn-primary' : 'btn-secondary'}`} disabled={busy} onClick={onSee}>
            {T('see')}
          </button>
        )}
        {demo ? (
          <button type="button" className={`btn ${enough ? 'btn-secondary' : 'btn-primary'}`} disabled={busy} onClick={pluck}>
            {T('demo.pluck')}
          </button>
        ) : listening ? (
          <button type="button" className="btn btn-danger" onClick={stop}>
            <span className="stop-sq" aria-hidden="true" />
            {T('stop')}
          </button>
        ) : (
          <button type="button" className={`btn ${enough ? 'btn-secondary' : 'btn-primary'}`} disabled={cm === null} onClick={() => start(loudRoom.current)}>
            {T('listen')}
          </button>
        )}
      </div>
    </main>
  );
}
