// The AI speed test, laid out like an internet speed test: one round GO
// button, then a half-circle dial with a needle and a big live tok/s number
// while each model streams, then one result card per model and the AI level.
// Downloads nothing; the result becomes the automatic level (runSpeedCheck).
import { useState } from 'react';
import { speedT } from '@airlab/content';
import type { SpeedKey } from '@airlab/content';
import { runSpeedCheck, SPEED_MIN_TOKENS_PER_SEC } from '@airlab/ai';
import type { ModelId, ModelSpeed, SpeedCheck, SpeedEvent } from '@airlab/ai';
import type { Lang, TierReport } from '@airlab/contracts';
import { Band } from '../components/Band';
import { Icon } from '../components/Icon';
import './speed-test.css';

type Props = { lang: Lang; onBack(): void; onResult(report: TierReport): void };

const NAME: Record<ModelId, SpeedKey> = { full: 'speed.full', lite: 'speed.lite', mini: 'speed.mini' };
const MODEL: Record<ModelId, SpeedKey> = { full: 'speed.fullModel', lite: 'speed.liteModel', mini: 'speed.miniModel' };
const TIER: Record<TierReport['tier'], SpeedKey> = { full: 'speed.tierFull', lite: 'speed.tierLite', basic: 'speed.tierBasic' };

/** The dial runs from 0 to DIAL_MAX tok/s; a faster phone pins the needle at the end. */
export const DIAL_MAX = 60;
const R = 120;
const CX = 150;
const CY = 150;

/** Angle in degrees on the half circle: −90° at 0 tok/s, +90° at DIAL_MAX. */
export function dialAngle(tokensPerSec: number): number {
  const v = Math.max(0, Math.min(DIAL_MAX, tokensPerSec));
  return -90 + (v / DIAL_MAX) * 180;
}

function point(deg: number, r: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [CX + r * Math.cos(rad), CY + r * Math.sin(rad)];
}

function arc(fromDeg: number, toDeg: number, r: number): string {
  const [x1, y1] = point(fromDeg, r);
  const [x2, y2] = point(toDeg, r);
  return `M${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${toDeg - fromDeg > 180 ? 1 : 0} 1 ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

function Dial({ tokensPerSec }: { tokensPerSec: number }) {
  const angle = dialAngle(tokensPerSec);
  const bar = dialAngle(SPEED_MIN_TOKENS_PER_SEC);
  const ticks = [0, 10, 20, 30, 40, 50, 60];
  const [bx, by] = point(bar, R + 14);
  return (
    <svg className="st-dial" viewBox="0 0 300 170" aria-hidden="true">
      <path className="st-track" d={arc(-90, 90, R)} />
      <path className="st-fill" d={arc(-90, Math.max(-89.9, angle), R)} />
      <path className="st-slow" d={arc(-90, bar, R)} />
      {ticks.map((v) => {
        const a = dialAngle(v);
        const [x1, y1] = point(a, R - 16);
        const [x2, y2] = point(a, R - 30);
        return (
          <g key={v}>
            <line className="st-tick" x1={x1} y1={y1} x2={x2} y2={y2} />
            <text className="st-ticklabel" x={x2} y={y2 + 4} textAnchor="middle">
              {v}
            </text>
          </g>
        );
      })}
      <line className="st-bar" x1={point(bar, R - 10)[0]} y1={point(bar, R - 10)[1]} x2={bx} y2={by} />
      <g className="st-needle" style={{ transform: `rotate(${angle}deg)` }}>
        <path d={`M${CX - 5},${CY} L${CX},${CY - R + 22} L${CX + 5},${CY} Z`} />
      </g>
      <circle className="st-hub" cx={CX} cy={CY} r={9} />
    </svg>
  );
}

function verdict(m: ModelSpeed): string {
  if (!m.downloaded) return speedT('speed.notDownloaded');
  if (m.error) return speedT('speed.error');
  return speedT(m.passes ? 'speed.pass' : 'speed.fail');
}

export function SpeedTest({ lang, onBack, onResult }: Props) {
  const [check, setCheck] = useState<SpeedCheck | null>(null);
  const [live, setLive] = useState<SpeedEvent | null>(null);
  const [done, setDone] = useState<ModelSpeed[]>([]);
  const [running, setRunning] = useState(false);

  async function go() {
    setRunning(true);
    setCheck(null);
    setDone([]);
    setLive(null);
    try {
      const c = await runSpeedCheck((e) => {
        setLive(e);
        if (e.phase === 'done') setDone((d) => [...d, e.result]);
      });
      setCheck(c);
      onResult(c.report);
    } finally {
      setRunning(false);
      setLive(null);
    }
  }

  const speed = live?.phase === 'timing' ? live.tokensPerSec : live?.phase === 'done' ? (live.result.tokensPerSec ?? 0) : 0;
  const first = live?.phase === 'timing' ? live.firstTokenMs : live?.phase === 'done' ? live.result.firstTokenMs : undefined;
  const status = live ? `${speedT(live.phase === 'loading' ? 'speed.loading' : 'speed.timing')} ${speedT(NAME[live.id])}` : '';
  const shown = check ? check.models : done;
  const noModel = check && check.webgpu && !check.models.some((m) => m.downloaded);

  return (
    <main className="screen" lang={lang}>
      <Band heightPx={220} />
      <header className="topbar">
        <button type="button" className="round" onClick={onBack} aria-label={speedT('speed.back')} disabled={running}>
          <Icon name="back" className="" />
        </button>
      </header>
      <h1 className="screen-title">{speedT('speed.title')}</h1>

      <section className="scard st-stage">
        {running ? (
          <div className="st-live" aria-live="polite">
            <div className="st-stats">
              <div>
                <span className="st-label">{speedT('speed.model')}</span>
                <span className="st-stat">{live ? speedT(NAME[live.id]) : '–'}</span>
              </div>
              <div>
                <span className="st-label">{speedT('speed.firstWord')}</span>
                <span className="st-stat">{first !== undefined ? `${Math.round(first)} ms` : '–'}</span>
              </div>
            </div>
            <Dial tokensPerSec={speed} />
            <p className="st-number">
              <span className="num">{speed.toFixed(1)}</span>
              <span className="st-unit">{speedT('speed.unit')}</span>
            </p>
            <p className="st-status">{status || '…'}</p>
            <p className="field-hint st-needed">{speedT('speed.needed')}</p>
          </div>
        ) : (
          <div className="st-start">
            <button type="button" className="st-go" onClick={() => void go()} aria-label={speedT('speed.goLabel')}>
              {check ? speedT('speed.again') : speedT('speed.go')}
            </button>
            <p className="field-hint">{speedT('speed.intro')}</p>
          </div>
        )}
      </section>

      {check && (
        <section className="scard st-summary">
          <div className="st-tier">
            <span className="st-label">{speedT('speed.tier')}</span>
            <strong className="st-tier-name">{speedT(TIER[check.report.tier])}</strong>
          </div>
          <div className="st-facts">
            <span>
              {speedT('speed.webgpu')}: {speedT(check.webgpu ? 'speed.yes' : 'speed.no')}
            </span>
            <span>
              {speedT('speed.memory')}: {check.memoryGb ? `${check.memoryGb} GB` : speedT('speed.memoryUnknown')}
            </span>
          </div>
          {!check.webgpu && <p className="note">{speedT('speed.noWebgpu')}</p>}
          {noModel && <p className="note">{speedT('speed.noModel')}</p>}
          {!noModel && check.webgpu && <p className="field-hint">{speedT('speed.saved')}</p>}
        </section>
      )}

      {shown.length > 0 && check?.webgpu !== false && !noModel && (
        <ul className="st-cards">
          {shown.map((m) => (
            <li key={m.id} className={`scard st-card${m.passes ? ' is-pass' : ''}`}>
              <div className="st-card-head">
                <span className="st-card-name">{speedT(NAME[m.id])}</span>
                <span className="st-card-model">{speedT(MODEL[m.id])}</span>
              </div>
              <div className="st-card-body">
                <span className="st-card-speed">
                  {m.tokensPerSec !== undefined ? m.tokensPerSec.toFixed(1) : '–'}
                  <small> {speedT('speed.unit')}</small>
                </span>
                <span className="st-card-first">
                  {speedT('speed.firstWord')}: {m.firstTokenMs !== undefined ? `${m.firstTokenMs} ms` : '–'}
                </span>
              </div>
              <span className={`st-badge${m.passes ? ' is-pass' : ''}`}>{verdict(m)}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
