// The AI speed test: times every AI model already on the phone and shows the
// numbers behind the AI level. Downloads nothing; the result becomes the
// automatic level (packages/ai runSpeedCheck).
import { useState } from 'react';
import { speedT } from '@airlab/content';
import type { SpeedKey } from '@airlab/content';
import { runSpeedCheck } from '@airlab/ai';
import type { ModelId, ModelSpeed, SpeedCheck } from '@airlab/ai';
import type { Lang, TierReport } from '@airlab/contracts';
import { Band } from '../components/Band';
import { Icon } from '../components/Icon';

type Props = { lang: Lang; onBack(): void; onResult(report: TierReport): void };

const MODEL_NAME: Record<ModelId, SpeedKey> = { full: 'speed.full', lite: 'speed.lite', mini: 'speed.mini' };
const TIER_NAME: Record<TierReport['tier'], SpeedKey> = { full: 'speed.tierFull', lite: 'speed.tierLite', basic: 'speed.tierBasic' };

function verdict(m: ModelSpeed): string {
  if (!m.downloaded) return speedT('speed.notDownloaded');
  if (m.error) return speedT('speed.error');
  return speedT(m.passes ? 'speed.pass' : 'speed.fail');
}

export function SpeedTest({ lang, onBack, onResult }: Props) {
  const [check, setCheck] = useState<SpeedCheck | null>(null);
  const [testing, setTesting] = useState<ModelId | 'start' | null>(null);

  async function run() {
    setTesting('start');
    try {
      const c = await runSpeedCheck((id) => setTesting(id));
      setCheck(c);
      onResult(c.report);
    } finally {
      setTesting(null);
    }
  }

  const busy = testing !== null;
  const noModel = check && check.webgpu && !check.models.some((m) => m.downloaded);

  return (
    <main className="screen" lang={lang}>
      <Band heightPx={220} />
      <header className="topbar">
        <button type="button" className="round" onClick={onBack} aria-label={speedT('speed.back')} disabled={busy}>
          <Icon name="back" className="" />
        </button>
      </header>
      <h1 className="screen-title">{speedT('speed.title')}</h1>

      <section className="scard">
        <p className="text">{speedT('speed.intro')}</p>
        <p className="field-hint">{speedT('speed.nothingDownloads')}</p>
        <button type="button" className="btn btn-primary btn-block" onClick={() => void run()} disabled={busy} aria-busy={busy}>
          {busy
            ? `${speedT('speed.running')}${testing !== 'start' ? ` ${speedT(MODEL_NAME[testing])}` : ''}…`
            : speedT(check ? 'speed.again' : 'speed.run')}
        </button>
      </section>

      {check && (
        <section className="scard" aria-live="polite">
          <table className="obs">
            <tbody>
              <tr>
                <th scope="row">{speedT('speed.webgpu')}</th>
                <td>{speedT(check.webgpu ? 'speed.yes' : 'speed.no')}</td>
              </tr>
              <tr>
                <th scope="row">{speedT('speed.memory')}</th>
                <td>{check.memoryGb ? `${check.memoryGb} GB` : speedT('speed.memoryUnknown')}</td>
              </tr>
            </tbody>
          </table>

          {check.webgpu && !noModel && (
            <table className="obs">
              <thead>
                <tr>
                  <th scope="col">{speedT('speed.model')}</th>
                  <th scope="col">{speedT('speed.firstToken')}</th>
                  <th scope="col">{speedT('speed.speed')}</th>
                  <th scope="col">{speedT('speed.verdict')}</th>
                </tr>
              </thead>
              <tbody>
                {check.models.map((m) => (
                  <tr key={m.id}>
                    <th scope="row">{speedT(MODEL_NAME[m.id])}</th>
                    <td className="num">{m.firstTokenMs !== undefined ? `${m.firstTokenMs} ms` : '–'}</td>
                    <td className="num">{m.tokensPerSec !== undefined ? `${m.tokensPerSec.toFixed(1)} tok/s` : '–'}</td>
                    <td>{verdict(m)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {!check.webgpu && <p className="note">{speedT('speed.noWebgpu')}</p>}
          {noModel && <p className="note">{speedT('speed.noModel')}</p>}

          <table className="obs">
            <tbody>
              <tr>
                <th scope="row">{speedT('speed.tier')}</th>
                <td>
                  <strong>{speedT(TIER_NAME[check.report.tier])}</strong>
                </td>
              </tr>
            </tbody>
          </table>
          <p className="diag-line">{check.report.reason}</p>
          {!noModel && <p className="field-hint">{speedT('speed.saved')}</p>}
        </section>
      )}
    </main>
  );
}
