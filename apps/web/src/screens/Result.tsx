import { useEffect, useState } from 'react';
import { explanationTemplate, spokenFeedback, t } from '@airlab/content';
import { createExplainer, speak } from '@airlab/ai';
import type { AiTier, Lang, Mistake, RunResult } from '@airlab/contracts';
import { Icon } from '../components/Icon';
import { Notice } from '../components/Notice';
import { CHIP, tierFor } from '../state/ai';
import type { AiPref } from '../state/ai';
import { buildRunExport, downloadJson, runFileName } from '../state/exportRun';
import { plusMinus, signed } from '../state/format';
import type { RecordedRun } from '../state/run';

type Props = {
  run: RecordedRun;
  result: RunResult;
  /** The run before, when the student pressed Swing again. */
  previous?: { run: RecordedRun; result: RunResult };
  onViva(): void;
  onRecord(): void;
  onAgain(): void;
  onSetup(): void;
  onSettings(): void;
  aiPref: AiPref;
};

type Explanation =
  | { state: 'loading' }
  | { state: 'ready'; text: string; tier: AiTier; modelMissing: boolean };

/** The figure behind a mistake, with its unit. */
function mistakeFigure(m: Mistake): string {
  switch (m.id) {
    case 'wide_release':
      return `${Math.round(m.value)}°`;
    case 'out_of_plane':
    case 'bob_lost':
      return `${(m.value * 100).toFixed(0)}%`;
    case 'too_few':
      return `${Math.round(m.value)}`;
    case 'length_suspect':
      return `${m.value.toFixed(2)} m/s²`;
  }
}

/** Gets the explanation: AI rewrite when a model is there, the template otherwise. Never empty. */
function useExplanation(result: RunResult, lang: Lang, pref: AiPref): Explanation {
  const [exp, setExp] = useState<Explanation>({ state: 'loading' });
  useEffect(() => {
    let alive = true;
    void (async () => {
      let tier: AiTier = 'basic';
      try {
        tier = await tierFor(pref);
        const explainer = await createExplainer(tier);
        const text = await explainer.explain(result, lang);
        if (alive) setExp({ state: 'ready', text, tier: explainer.tier, modelMissing: explainer.tier !== tier });
      } catch {
        if (alive) setExp({ state: 'ready', text: explanationTemplate(result, lang), tier: 'basic', modelMissing: tier !== 'basic' });
      }
    })();
    return () => {
      alive = false;
    };
  }, [result, lang, pref]);
  return exp;
}

/**
 * A number line in m/s². It shows how far the large-angle correction moved g:
 * hollow mark for the measured value, solid mark for the corrected one.
 */
function GScale({ measured, corrected }: { measured: number; corrected: number }) {
  const lo = Math.min(8.4, Math.floor(Math.min(measured, corrected) * 5) / 5);
  const hi = Math.max(10.4, Math.ceil(Math.max(measured, corrected) * 5) / 5);
  const W = 320;
  const pad = 14;
  const x = (v: number) => pad + ((v - lo) / (hi - lo)) * (W - pad * 2);
  const ticks: number[] = [];
  for (let v = lo; v <= hi + 1e-9; v += 0.2) ticks.push(Math.round(v * 10) / 10);
  const xm = x(measured);
  const xc = x(corrected);
  const near = Math.abs(xc - xm) < 34;
  return (
    <svg className="gscale" viewBox={`0 0 ${W} 74`} role="img" aria-label={`${measured.toFixed(2)} → ${corrected.toFixed(2)} m/s²`}>
      <line x1={pad} x2={W - pad} y1={44} y2={44} stroke="var(--field-edge)" strokeWidth={1.5} />
      {ticks.map((v) => {
        const major = Math.abs(v - Math.round(v)) < 1e-9;
        return (
          <g key={v}>
            <line x1={x(v)} x2={x(v)} y1={44} y2={major ? 54 : 49} stroke="var(--field-edge)" strokeWidth={major ? 1.5 : 1} />
            {major && (
              <text x={x(v)} y={70} textAnchor="middle" fontSize={12} fill="var(--ink-muted)">
                {v.toFixed(1)}
              </text>
            )}
          </g>
        );
      })}
      {!near && (
        <line x1={xm + 8} x2={xc - 10} y1={30} y2={30} stroke="var(--ink)" strokeWidth={1.5} markerEnd="url(#gs-arrow)" />
      )}
      <defs>
        <marker id="gs-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="8" markerHeight="8" orient="auto">
          <path d="M1 1 7 4 1 7" fill="none" stroke="var(--ink)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>
      <line x1={xm} x2={xm} y1={36} y2={44} stroke="var(--ink-muted)" strokeWidth={1.5} />
      <circle cx={xm} cy={30} r={6} fill="var(--paper)" stroke="var(--ink-muted)" strokeWidth={2} />
      {!near && (
        <text x={xm} y={14} textAnchor="middle" fontSize={12} fontWeight={500} fill="var(--ink-muted)">
          {measured.toFixed(2)}
        </text>
      )}
      <line x1={xc} x2={xc} y1={36} y2={44} stroke="var(--ink)" strokeWidth={1.5} />
      <circle cx={xc} cy={30} r={6} fill="var(--ink)" />
      <text x={xc} y={14} textAnchor="middle" fontSize={12} fontWeight={650} fill="var(--ink)">
        {corrected.toFixed(2)}
      </text>
    </svg>
  );
}

/** Last run next to this one: the reattempt step of the loop, in numbers. */
function Compare({ before, after, lang }: { before: RunResult; after: RunResult; lang: Lang }) {
  const rows: [string, string, string][] = [
    [t('result.releaseAngle', lang), `${before.theta0Deg.toFixed(1)}°`, `${after.theta0Deg.toFixed(1)}°`],
    [t('result.gMeasured', lang), before.gMeasured.toFixed(2), after.gMeasured.toFixed(2)],
    [t('compare.correction', lang), signed(before.gCorrected - before.gMeasured), signed(after.gCorrected - after.gMeasured)],
    [t('result.gCorrected', lang), before.gCorrected.toFixed(2), after.gCorrected.toFixed(2)],
  ];
  return (
    <section className="section">
      <h2 className="section-title">{t('compare.title', lang)}</h2>
      <table className="obs compare">
        <thead>
          <tr>
            <td />
            <th scope="col">{t('compare.last', lang)}</th>
            <th scope="col">{t('compare.this', lang)}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, a, b], i) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{a}</td>
              <td>
                {b}
                {i > 0 && <span className="unit">&nbsp;m/s²</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="body-text note">{t('compare.note', lang)}</p>
    </section>
  );
}

/** The main mistake and the next step, read aloud in the student's language. */
function SpokenFeedback({ result, lang }: { result: RunResult; lang: Lang }) {
  const [voice, setVoice] = useState<'idle' | 'speaking' | 'missing'>('idle');
  const text = spokenFeedback(result, lang);
  async function say() {
    setVoice('speaking');
    setVoice((await speak(text, lang)) ? 'idle' : 'missing');
  }
  return (
    <div className="feedback" lang={lang}>
      {(lang !== 'en' || voice === 'missing') && <p className="body-text">{text}</p>}
      <div>
        <button type="button" className="btn btn-secondary" onClick={() => void say()} disabled={voice === 'speaking'} aria-busy={voice === 'speaking'}>
          <Icon name="speaker" />
          {t('viva.speak', lang)}
        </button>
      </div>
      {voice === 'missing' && (
        <Notice kind="info" live="polite">
          {t('feedback.noVoice', lang)}
        </Notice>
      )}
    </div>
  );
}

export function Result({ run, result, previous, onViva, onRecord, onAgain, onSetup, onSettings, aiPref }: Props) {
  const { lang } = run.settings;
  const explanation = useExplanation(result, lang, aiPref);
  const main = result.mistakes[0];
  const found = run.samples.filter((s) => s.found).length;

  function save() {
    const now = new Date();
    downloadJson(runFileName(now, run.settings.lengthM), buildRunExport(run, result, now));
  }

  return (
    <main className="page">
      <header className="page-head">
        <div className="topline">
          <button type="button" className="btn btn-quiet" onClick={onSetup}>
            <Icon name="back" />
            {t('common.back', lang)}
          </button>
          {explanation.state === 'ready' && (
            <button type="button" className="chip-btn" onClick={onSettings} aria-label={`${t(CHIP[explanation.tier], lang)}, ${t('settings.open', lang)}`}>
              <span className={`chip${explanation.tier === 'basic' ? '' : ' chip-ai'}`}>{t(CHIP[explanation.tier], lang)}</span>
            </button>
          )}
        </div>
        <h1 className="title">{t('result.title', lang)}</h1>
      </header>

      <section className="section" aria-label={t('result.gCorrected', lang)}>
        <div className="figures">
          <div className="figure">
            <span className="figure-label">{t('result.gCorrected', lang)}</span>
            <span className="figure-value">
              {result.gCorrected.toFixed(2)}
              {result.cycles > 0 && <span className="unit pm">&nbsp;±&nbsp;{plusMinus(result.gUncertainty)}</span>}
              <span className="unit">&nbsp;m/s²</span>
            </span>
          </div>
          <div className="figure">
            <span className="figure-label">{t('result.gMeasured', lang)}</span>
            <span className="figure-value secondary">
              {result.gMeasured.toFixed(2)}
              <span className="unit">&nbsp;m/s²</span>
            </span>
          </div>
        </div>
        <GScale measured={result.gMeasured} corrected={result.gCorrected} />
      </section>

      {previous && previous.result.cycles > 0 && result.cycles > 0 && (
        <Compare before={previous.result} after={result} lang={lang} />
      )}

      <section className="section">
        <h2 className="section-title">{t('result.mainMistake', lang)}</h2>
        {main ? (
          <div className={`block ${main.severity === 'strong' ? 'block-strong' : 'block-warn'}`}>
            <p className="block-title">
              {t(`mistake.${main.id}.title`, lang)} <span className="num">· {mistakeFigure(main)}</span>
            </p>
            <p>{t(`mistake.${main.id}.advice`, lang)}</p>
          </div>
        ) : (
          <div className="block block-ok">
            <p className="block-title">{t('result.noMistake', lang)}</p>
          </div>
        )}
        <SpokenFeedback result={result} lang={lang} />
      </section>

      <section className="section" aria-busy={explanation.state === 'loading'}>
        <h2 className="section-title">{t('result.explanation', lang)}</h2>
        {explanation.state === 'loading' ? (
          <div className="skeleton" role="status" aria-label={t('ai.thinking', lang)}>
            <span />
            <span />
          </div>
        ) : (
          <>
            {explanation.modelMissing && <Notice kind="info">{t('ai.notLoaded', lang)}</Notice>}
            <p className="body-text">{explanation.text}</p>
          </>
        )}
      </section>

      <section className="section">
        <h2 className="section-title">{t('record.observations', lang)}</h2>
        <table className="obs">
          <tbody>
            <tr>
              <th scope="row">{t('setup.lengthLabel', lang)}</th>
              <td>{run.settings.lengthM.toFixed(2)}&nbsp;m</td>
            </tr>
            <tr>
              <th scope="row">{t('result.period', lang)}</th>
              <td>{result.periodS.toFixed(3)}&nbsp;s</td>
            </tr>
            <tr>
              <th scope="row">{t('result.releaseAngle', lang)}</th>
              <td>{result.theta0Deg.toFixed(1)}°</td>
            </tr>
            {result.cycles > 0 && (
              <tr>
                <th scope="row">{t('result.uncertainty', lang)}</th>
                <td>±&nbsp;{plusMinus(result.gUncertainty)}&nbsp;m/s²</td>
              </tr>
            )}
            <tr>
              <th scope="row">{t('result.cycles', lang)}</th>
              <td>{result.cycles}</td>
            </tr>
            <tr>
              <th scope="row">{t('cameraTest.frames', lang)}</th>
              <td>
                {found} / {run.samples.length}
              </td>
            </tr>
          </tbody>
        </table>
        {result.cycles > 0 && <p className="note">{t('result.uncertaintyHint', lang)}</p>}
      </section>

      <div className="actions">
        <button type="button" className="btn btn-primary btn-block" onClick={onViva}>
          {t('result.toViva', lang)}
        </button>
        <button type="button" className="btn btn-secondary btn-block" onClick={onRecord}>
          {t('result.toRecord', lang)}
        </button>
        <div className="actions-row">
          <button type="button" className="btn btn-secondary" onClick={onAgain}>
            {t('result.tryAgain', lang)}
          </button>
          <button type="button" className="btn btn-secondary" onClick={save}>
            {t('result.saveSamples', lang)}
          </button>
        </div>
      </div>
    </main>
  );
}
