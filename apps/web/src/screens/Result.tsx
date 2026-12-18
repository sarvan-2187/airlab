import { useEffect, useMemo, useState } from 'react';
import { explanationTemplate, idealLagLine, spokenFeedback, t, workingNarration, workingSteps } from '@airlab/content';
import { createExplainer, speak } from '@airlab/ai';
import type { AiTier, Lang, Mistake, RunResult } from '@airlab/contracts';
import { Band } from '../components/Band';
import { Icon } from '../components/Icon';
import { LtCard, useTodayGraph } from '../components/LtCard';
import { Notice } from '../components/Notice';
import { PlayWorking } from '../components/PlayWorking';
import { SwingChart } from '../components/SwingChart';
import { Twin, type TwinView } from '../components/Twin';
import { TwinChart } from '../components/TwinChart';
import { loadDetail } from '../state/detail';
import { finalLag, twinSeries } from '../twin/series';
import { StepStrip } from '../components/StepStrip';
import { tierFor } from '../state/ai';
import type { AiPref } from '../state/ai';
import { buildRunExport, downloadJson, runFileName } from '../state/exportRun';
import { plusMinus, signed } from '../state/format';
import type { RecordedRun } from '../state/run';

type Props = {
  runId: string;
  run: RecordedRun;
  result: RunResult;
  /** The run before, when the student pressed Swing again. */
  previous?: { run: RecordedRun; result: RunResult };
  onViva(): void;
  onRecord(): void;
  onAgain(): void;
  onSetup(): void;
  onGraph(): void;
  aiPref: AiPref;
};

/** Local reference g for Chennai, m/s² (CONTEXT.md section 7). */
const LOCAL_G = 9.78;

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

/** Last run next to this one: the reattempt step of the loop, in numbers. */
function Compare({ before, after, lang }: { before: RunResult; after: RunResult; lang: Lang }) {
  const rows: [string, string, string][] = [
    [t('result.releaseAngle', lang), `${before.theta0Deg.toFixed(1)}°`, `${after.theta0Deg.toFixed(1)}°`],
    [t('result.gMeasured', lang), before.gMeasured.toFixed(2), after.gMeasured.toFixed(2)],
    [t('compare.correction', lang), signed(before.gCorrected - before.gMeasured), signed(after.gCorrected - after.gMeasured)],
    [t('result.gCorrected', lang), before.gCorrected.toFixed(2), after.gCorrected.toFixed(2)],
  ];
  return (
    <section className="scard">
      <h2 className="card-title">{t('compare.title', lang)}</h2>
      <table className="cmp">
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
                {i > 0 && <>&nbsp;m/s²</>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-muted">{t('compare.note', lang)}</p>
    </section>
  );
}

/** The main mistake, why it moved g, and the next step: read aloud in the student's language. */
function MistakeBlock({ result, lang, explanation }: { result: RunResult; lang: Lang; explanation: Explanation }) {
  const [voice, setVoice] = useState<'idle' | 'speaking' | 'missing'>('idle');
  const text = spokenFeedback(result, lang);
  const main = result.mistakes[0];
  async function say() {
    setVoice('speaking');
    setVoice((await speak(text, lang)) ? 'idle' : 'missing');
  }
  return (
    <div className="verdict-mistake" aria-label={t('result.mainMistake', lang)} aria-busy={explanation.state === 'loading'}>
      <div className="card-head">
        <h2 className="card-title">
          {main ? (
            <>
              <span className={`flag${main.severity === 'strong' ? '' : ' flag-warn'}`} aria-hidden="true">!</span>
              <span>
                {t(`mistake.${main.id}.title`, lang)} <span className="num">· {mistakeFigure(main)}</span>
              </span>
            </>
          ) : (
            <>
              <span className="flag flag-ok" aria-hidden="true">
                <Icon name="check" className="" />
              </span>
              {t('result.noMistake', lang)}
            </>
          )}
        </h2>
        <button type="button" className="listen listen-round" onClick={() => void say()} disabled={voice === 'speaking'} aria-busy={voice === 'speaking'} aria-label={t('viva.speak', lang)}>
          <Icon name="speaker" className="" />
        </button>
      </div>
      {explanation.state === 'loading' ? (
        <div className="skeleton" role="status" aria-label={t('ai.thinking', lang)}>
          <span />
          <span />
        </div>
      ) : (
        <>
          {explanation.modelMissing && <Notice kind="info">{t('ai.notLoaded', lang)}</Notice>}
          <p className="text">{explanation.text}</p>
        </>
      )}
      {main && <p className="text verdict-next">{t(`mistake.${main.id}.advice`, lang)}</p>}
      {(lang !== 'en' || voice === 'missing') && (
        <p className="text-muted" lang={lang}>
          {text}
        </p>
      )}
      {voice === 'missing' && (
        <Notice kind="info" live="polite">
          {t('feedback.noVoice', lang)}
        </Notice>
      )}
    </div>
  );
}


export function Result({ runId, run, result, previous, onViva, onRecord, onAgain, onSetup, onGraph, aiPref }: Props) {
  const { lang } = run.settings;
  const explanation = useExplanation(result, lang, aiPref);
  const graph = useTodayGraph({ id: runId, run, result });

  function save() {
    const now = new Date();
    downloadJson(runFileName(now, run.settings.lengthM), buildRunExport(run, result, now));
  }

  const ok = result.cycles > 0;
  const [playing, setPlaying] = useState(false);
  const [detail] = useState(loadDetail);
  const [twinView, setTwinView] = useState<TwinView | null>(null);
  const twin = useMemo(
    () => (ok ? twinSeries(run.samples, run.calibration.pivot, run.settings.lengthM, result.periodS, result.cycles) : null),
    [ok, run, result],
  );
  const offPct = ok ? (Math.abs(result.gCorrected - LOCAL_G) / LOCAL_G) * 100 : null;
  const steps = ok
    ? [
        ...workingSteps(result, run.settings.lengthM),
        {
          label: t('result.workingOff', lang),
          line: `|${result.gCorrected.toFixed(2)} − ${LOCAL_G.toFixed(2)}| ÷ ${LOCAL_G.toFixed(2)} × 100 = ${(offPct ?? 0).toFixed(1)}%`,
        },
      ]
    : [];

  const graphLine = graph.example ? null : graph.fit ? `g = ${graph.fit.g.toFixed(2)} m/s²` : `${3 - graph.needed}/3`;

  return (
    <main className="screen">
      <Band heightPx={300} />
      <header className="topbar">
        <button type="button" className="round" onClick={onSetup} aria-label={t('common.back', lang)}>
          <Icon name="back" className="" />
        </button>
        <span className="topbar-title">L = {run.settings.lengthM.toFixed(2)} m</span>
        <span className="round" style={{ visibility: 'hidden' }} aria-hidden="true" />
      </header>
      <h1 className="screen-title">{t('result.title', lang)}</h1>
      <StepStrip lang={lang} step="result" onPick={(s) => (s === 'viva' ? onViva() : onRecord())} />
      {run.settings.demo && <Notice kind="info">{t('demo.banner', lang)}</Notice>}

      <section className="gcard" aria-label={t('result.gCorrected', lang)}>
        <div className="hero-top">
          <p className="big">
            <span className="label">{t('result.gCorrected', lang)}</span>
            <span className="big-value">{ok ? result.gCorrected.toFixed(2) : '–'}</span>
            <span className="big-unit">
              {ok && <> ± {plusMinus(result.gUncertainty)}</>} m/s²
            </span>
          </p>
          {offPct !== null && (
            <span className={`badge${offPct > 2 ? ' badge-warn' : ''}`}>
              {offPct.toFixed(1)}% {t('result.fromChennai', lang)}
            </span>
          )}
        </div>
        <div className="stats3">
          <span>
            {t('result.gMeasured', lang)}
            <b>{ok ? result.gMeasured.toFixed(2) : '–'}</b>
          </span>
          <span>
            {t('result.period', lang)}
            <b>{ok ? `${result.periodS.toFixed(3)} s` : '–'}</b>
          </span>
          <span>
            {t('gauge.label', lang)}
            <b>{ok ? `${result.theta0Deg.toFixed(1)}°` : '–'}</b>
          </span>
        </div>
        <MistakeBlock result={result} lang={lang} explanation={explanation} />
      </section>

      {ok && (
        <details className="scard details" open={detail === 'detailed'}>
          <summary>{t('result.workingTitle', lang)}</summary>
          <button type="button" className="btn btn-primary btn-block play-btn" onClick={() => setPlaying(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
            </svg>
            {t('play.button', lang)}
          </button>
          <ol className="working working-steps">
            {steps.map((w, i) => (
              <li key={w.label}>
                <span className="text-muted">
                  {i + 1}. {w.label}
                </span>
                <span className="num">{w.line}</span>
                {i === 4 && <small className="working-note">{t('result.agmNote', lang)}</small>}
              </li>
            ))}
          </ol>
        </details>
      )}

      {twin && (
        <section className="scard twin-card" aria-labelledby="twin-card-title">
          <h2 id="twin-card-title" className="card-title">{t('twin.title', lang)}</h2>
          <TwinChart s={twin} say={(k) => t(k, lang)} />
          <p className="twin-line">{idealLagLine(result.cycles, finalLag(twin))}</p>
          {detail === 'detailed' && <p className="text-muted twin-note">{t('chart.idealNote', lang)}</p>}
          <div className="twin-actions">
            <button type="button" className="btn btn-secondary play-btn" onClick={() => setTwinView('replay')}>
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
              </svg>
              {t('twin.replay', lang)}
            </button>
            <button type="button" className="link-btn" onClick={() => setTwinView('whatif')}>
              {t('twin.whatIf', lang)}
            </button>
          </div>
        </section>
      )}

      {twin && twinView && (
        <Twin lang={lang} s={twin} result={result} lengthM={run.settings.lengthM} view={twinView} onClose={() => setTwinView(null)} />
      )}

      {playing && (
        <PlayWorking
          lang={lang}
          samples={run.samples}
          pivot={run.calibration.pivot}
          steps={steps}
          narration={workingNarration(result, run.settings.lengthM, lang)}
          // English: the explanation, AI-reworded when a model is loaded. Other languages: the spoken feedback in that language.
          meaning={lang !== 'en' ? spokenFeedback(result, lang) : explanation.state === 'ready' ? explanation.text : undefined}
          onClose={() => setPlaying(false)}
        />
      )}

      {previous && previous.result.cycles > 0 && ok && <Compare before={previous.result} after={result} lang={lang} />}

      <button type="button" className="scard line-link" onClick={onGraph}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M4 19h16M4 19V5M7.5 15l4-4 3 3 5-6" />
        </svg>
        <span>{t('result.graphLine', lang)}</span>
        {graphLine && <b className="num">{graphLine}</b>}
      </button>

      <details className="scard details">
        <summary>{t('result.details', lang)}</summary>
        <h2 className="card-title">{t('chart.swingTitle', lang)}</h2>
        <p className="text-muted">{t('chart.swingSummary', lang)}</p>
        <SwingChart run={run} say={(k) => t(k, lang)} />
        <LtCard graph={graph} say={(k) => t(k, lang)} className="details-inner" />
        <button type="button" className="link-btn" onClick={save}>
          {t('result.saveSamples', lang)}
        </button>
      </details>

      <div className="dock">
        <button type="button" className="btn btn-secondary" onClick={onViva}>
          {t('result.toViva', lang)}
        </button>
        <button type="button" className="btn btn-primary" onClick={onAgain}>
          {t('result.tryAgain', lang)}
        </button>
      </div>
    </main>
  );
}
