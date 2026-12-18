import { useEffect, useRef, useState } from 'react';
import { t } from '@airlab/content';
import type { Lang, RunResult } from '@airlab/contracts';
import { LOCAL_G, WIDE_RELEASE_DEG, periodAtAngleS, smallAngleBiasPercent, smallAngleG } from '@airlab/physics';
import { Icon } from './Icon';
import { idealAngle, lagAt, realAngle, type TwinSeries } from '../twin/series';

export type TwinView = 'replay' | 'whatif';

type Props = {
  lang: Lang;
  s: TwinSeries;
  result: RunResult;
  lengthM: number;
  view: TwinView;
  onClose(): void;
};

const DEG = Math.PI / 180;
const PRESETS = [8, 20, 45];
const MIN_DEG = 2;
const MAX_DEG = 60;

/**
 * The digital twin, after the run. Replay: the student's own bob and an ideal
 * one on the same pivot, so the gap can be watched as it grows. What if: the
 * same pendulum at another release angle, with the g the small-angle formula
 * would give. Every figure comes from @airlab/physics; nothing runs live.
 */
export function Twin({ lang, s, result, lengthM, view: first, onClose }: Props) {
  const [view, setView] = useState<TwinView>(first);
  const closeRef = useRef<HTMLButtonElement>(null);
  const say = (k: Parameters<typeof t>[0]) => t(k, lang);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return (
    <div className="twin-backdrop" role="dialog" aria-modal="true" aria-labelledby="twin-title">
      <div className="twin">
        <header className="twin-top">
          <div>
            <h2 id="twin-title">{say(view === 'replay' ? 'twin.title' : 'twin.whatIfTitle')}</h2>
            <p className="text-muted">{say(view === 'replay' ? 'twin.sub' : 'twin.whatIfSub')}</p>
          </div>
          <button ref={closeRef} type="button" className="round" onClick={onClose} aria-label={say('play.close')}>
            <Icon name="cross" className="" />
          </button>
        </header>
        <div className="seg twin-tabs" role="group" aria-label={say('twin.title')}>
          <button type="button" aria-pressed={view === 'replay'} onClick={() => setView('replay')}>
            {say('twin.replay')}
          </button>
          <button type="button" aria-pressed={view === 'whatif'} onClick={() => setView('whatif')}>
            {say('twin.whatIf')}
          </button>
        </div>
        {view === 'replay' ? <Replay s={s} say={say} /> : <WhatIf result={result} lengthM={lengthM} say={say} />}
      </div>
    </div>
  );
}

type Say = (k: Parameters<typeof t>[0]) => string;

/** Bob position for an angle on a 300 × 220 stage, pivot at the top centre. */
const STAGE = { w: 300, h: 220, px: 150, py: 16, r: 180 };
const bobAt = (deg: number) => ({ x: STAGE.px + STAGE.r * Math.sin(deg * DEG), y: STAGE.py + STAGE.r * Math.cos(deg * DEG) });

function Replay({ s, say }: { s: TwinSeries; say: Say }) {
  const [time, setTime] = useState(s.peak.t);
  const [playing, setPlaying] = useState(false);
  const [fast, setFast] = useState(true);
  const raf = useRef(0);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = ((now - last) / 1000) * (fast ? 4 : 1);
      last = now;
      setTime((v) => {
        const next = v + dt;
        if (next >= s.endS) {
          setPlaying(false);
          return s.endS;
        }
        return next;
      });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [playing, fast, s.endS]);

  const real = bobAt(realAngle(s, time));
  const ideal = bobAt(idealAngle(s, time));
  const lag = lagAt(s, time);
  const fullLag = Math.max(0.01, Math.abs(lagAt(s, s.endS)));
  const swing = Math.max(1, Math.min(s.cycles, Math.floor((time - s.peak.t) / s.periodS) + 1));
  const ahead = s.periodS < s.idealS;

  const togglePlay = () => {
    if (!playing && time >= s.endS - 0.01) setTime(s.peak.t);
    setPlaying((p) => !p);
  };

  return (
    <div className="twin-body">
      <svg className="twin-stage" viewBox={`0 0 ${STAGE.w} ${STAGE.h}`} role="img" aria-label={say('twin.title')}>
        <line className="twin-rail" x1={STAGE.px - 40} x2={STAGE.px + 40} y1={STAGE.py} y2={STAGE.py} />
        <line className="twin-string-ideal" x1={STAGE.px} y1={STAGE.py} x2={ideal.x} y2={ideal.y} />
        <circle className="twin-bob-ideal" cx={ideal.x} cy={ideal.y} r={13} />
        <line className="twin-string" x1={STAGE.px} y1={STAGE.py} x2={real.x} y2={real.y} />
        <circle className="twin-bob" cx={real.x} cy={real.y} r={12} />
        <circle className="twin-pivot" cx={STAGE.px} cy={STAGE.py} r={4} />
      </svg>
      <p className="twin-legend">
        <span className="twin-key twin-key-real" /> {say('twin.yourRun')}
        <span className="twin-key twin-key-ideal" /> {say('twin.ideal')}
      </p>

      <div className="twin-controls">
        <button type="button" className="btn btn-primary play-btn" onClick={togglePlay}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            {playing ? <path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor" /> : <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />}
          </svg>
          {say(playing ? 'twin.pause' : 'twin.play')}
        </button>
        <div className="seg" role="group" aria-label={say('twin.speed')}>
          <button type="button" aria-pressed={fast} onClick={() => setFast(true)}>4×</button>
          <button type="button" aria-pressed={!fast} onClick={() => setFast(false)}>1×</button>
        </div>
      </div>
      <label className="twin-slider">
        <span className="text-muted">
          {say('twin.time')} <b className="num">{time.toFixed(1)} s</b> · {say('twin.swing')} <b className="num">{swing}</b>
        </span>
        <input
          type="range"
          min={s.peak.t}
          max={s.endS}
          step={0.05}
          value={time}
          onChange={(e) => {
            setPlaying(false);
            setTime(Number(e.target.value));
          }}
        />
      </label>

      <div className="twin-read">
        <p className="twin-lag">
          <span className="text-muted">{say(lag >= 0 ? 'twin.behind' : 'twin.ahead')}</span>
          <b className="num">{Math.abs(lag).toFixed(2)} s</b>
        </p>
        <div className="twin-meter" aria-hidden="true">
          <i style={{ width: `${Math.min(100, (Math.abs(lag) / fullLag) * 100)}%` }} />
        </div>
        <div className="stats3 twin-periods">
          <span>
            {say('twin.yourPeriod')}
            <b className="num">{s.periodS.toFixed(3)} s</b>
          </span>
          <span>
            {say('twin.idealPeriod')}
            <b className="num">{s.idealS.toFixed(3)} s</b>
          </span>
        </div>
        <p className="twin-why">{say(ahead ? 'twin.whyAhead' : 'twin.why')}</p>
      </div>
    </div>
  );
}

const CURVE = { w: 300, h: 140, l: 34, r: 16, t: 10, b: 26 };
const BIAS_MAX = 15;

function WhatIf({ result, lengthM, say }: { result: RunResult; lengthM: number; say: Say }) {
  const yours = Math.round(Math.min(MAX_DEG, Math.max(MIN_DEG, result.theta0Deg)));
  const [deg, setDeg] = useState(yours);
  const period = periodAtAngleS(lengthM, deg);
  const g = smallAngleG(deg);
  const bias = smallAngleBiasPercent(deg);
  const tone = deg <= WIDE_RELEASE_DEG ? 'ok' : deg <= 20 ? 'warn' : 'strong';

  const x = (d: number) => CURVE.l + (d / MAX_DEG) * (CURVE.w - CURVE.l - CURVE.r);
  const y = (b: number) => CURVE.t + (b / BIAS_MAX) * (CURVE.h - CURVE.t - CURVE.b);
  const path = Array.from({ length: MAX_DEG + 1 }, (_, d) => `${d ? 'L' : 'M'}${x(d).toFixed(1)} ${y(smallAngleBiasPercent(d)).toFixed(1)}`).join('');

  return (
    <div className="twin-body">
      <label className="twin-slider">
        <span className="twin-angle">
          {say('twin.angle')} <b className="num">{deg}°</b>
        </span>
        <input type="range" min={MIN_DEG} max={MAX_DEG} step={1} value={deg} onChange={(e) => setDeg(Number(e.target.value))} />
      </label>
      <div className="twin-presets">
        {PRESETS.map((p) => (
          <button key={p} type="button" className="twin-preset" aria-pressed={deg === p} onClick={() => setDeg(p)}>
            {p}°
          </button>
        ))}
        <button type="button" className="twin-preset" aria-pressed={deg === yours} onClick={() => setDeg(yours)}>
          {say('twin.yourRun')} {yours}°
        </button>
      </div>

      <div className="stats3 twin-periods">
        <span>
          {say('twin.period')}
          <b className="num">{period.toFixed(3)} s</b>
        </span>
        <span>
          {say('twin.gSmall')}
          <b className="num">{g.toFixed(2)} m/s²</b>
        </span>
      </div>
      <p className={`twin-verdict is-${tone}`}>
        {say('twin.comesOut')} {bias.toFixed(1)}% {say(tone === 'ok' ? 'twin.lowOk' : 'twin.lowFix')}
      </p>

      <figure className="twin-curve">
        <svg viewBox={`0 0 ${CURVE.w} ${CURVE.h}`} role="img" aria-label={say('twin.curveLabel')}>
          <rect className="twin-okband" x={x(0)} width={x(WIDE_RELEASE_DEG) - x(0)} y={y(0)} height={y(BIAS_MAX) - y(0)} />
          {[0, 5, 10, 15].map((b) => (
            <text key={b} className="lt-tick" x={CURVE.l - 5} y={y(b) + 4} textAnchor="end">{b}%</text>
          ))}
          {[0, 10, 20, 30, 40, 50, 60].map((d) => (
            <text key={d} className="lt-tick" x={x(d)} y={CURVE.h - CURVE.b + 13} textAnchor="middle">{d}°</text>
          ))}
          <line className="lt-axis" x1={x(0)} x2={x(MAX_DEG)} y1={y(0)} y2={y(0)} />
          <path className="twin-real" d={path} />
          <circle className={`twin-dot is-${tone}`} cx={x(deg)} cy={y(bias)} r={6} />
        </svg>
        <figcaption className="text-muted">{say('twin.curveNote')}</figcaption>
      </figure>
      <p className="text-muted twin-foot">
        L = {lengthM.toFixed(2)} m · g = {LOCAL_G.toFixed(2)} m/s²
      </p>
    </div>
  );
}
