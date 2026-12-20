import { labCoachBanner } from '@airlab/content';
import { useEffect, useMemo, useState } from 'react';
import { explanationTemplate, idealLagLine, spokenFeedback, t, workingNarration, workingSteps } from '@airlab/content';
import { createExplainer, speak } from '@airlab/ai';
import type { AiTier, Lang, Mistake, RunResult } from '@airlab/contracts';
import { Band } from '../components/Band';
import { BeforeAfter } from '../components/BeforeAfter';
import { Icon } from '../components/Icon';
import { LtCard, useTodayGraph } from '../components/LtCard';
import { Notice } from '../components/Notice';
import { PlayWorking } from '../components/PlayWorking';
import { revealFold } from '../components/revealFold';
import { SwingChart } from '../components/SwingChart';
import { Twin, type TwinView } from '../components/Twin';
import { TwinChart } from '../components/TwinChart';
import { loadDetail } from '../state/detail';
import { toggleOn } from '../state/toggles';
import { handPushed } from '../tracking/handPush';
import { releaseCheck } from '@airlab/physics';
import { finalLag, twinSeries } from '../twin/series';
import { StepStrip } from '../components/StepStrip';
import { tierFor } from '../state/ai';
import type { AiPref } from '../state/ai';
import { buildRunExport, downloadJson, runFileName } from '../state/exportRun';
import { plusMinus } from '../state/format';
import { AskButton } from '../components/ask/AskButton';
import type { RecordedRun } from '../state/run';

import { DecisionCard } from '../labCoach/Coach';
import type { CoachControls } from '../labCoach/Coach';

type Props = {
  labCoach?: CoachControls;
  lang: Lang;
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
  onAsk(): void;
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


export function Result({ labCoach, lang, runId, run, result, previous, onViva, onRecord, onAgain, onSetup, onGraph, aiPref, onAsk }: Props) {
  const explanation = useExplanation(result, lang, aiPref);
  const graph = useTodayGraph({ id: runId, run, result });

  function save() {
    const now = new Date();
    downloadJson(runFileName(now, run.settings.lengthM), buildRunExport(run, result, now));
  }

  const ok = result.cycles > 0;
  const push = useMemo(() => {
    if (!toggleOn('pushCheck') || run.settings.experiment === 'spring') return null;
    const path = releaseCheck(run.samples, run.calibration.pivot);
    const found = run.samples.filter((s) => s.found);
    const mid = found[Math.floor(found.length / 2)];
    const stringPx = mid ? Math.hypot(mid.x - run.calibration.pivot.x, mid.y - run.calibration.pivot.y) : 0;
    const hand = run.hands ? handPushed(run.hands, stringPx) : false;
    return { path, hand, pushed: hand || (path?.pushed ?? false) };
  }, [run]);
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
        <AskButton onAsk={onAsk} />
      </header>
      <h1 className="screen-title">{t('result.title', lang)}</h1>
      <StepStrip lang={lang} step="result" onPick={(s) => (s === 'viva' ? onViva() : onRecord())} />
      {labCoach && <DecisionCard {...labCoach} />}
      {run.settings.demo && <Notice kind="info">{labCoachBanner(t('demo.banner', lang), run.settings.lengthM)}</Notice>}
      {push?.pushed && (
        <Notice kind="warn">
          {t('push.warn', lang)}
          {push.path?.pushed && (
            <>
              {' '}
              {t('push.held', lang)} {push.path.heldDeg.toFixed(0)}°, {t('push.first', lang)} {push.path.firstSwingDeg.toFixed(0)}°.
            </>
          )}
          {push.hand && <> {t('push.hand', lang)}</>}
        </Notice>
      )}
      {previous && <BeforeAfter last={previous.result} now={result} lang={lang} />}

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
        {ok && (
          <button type="button" className="btn btn-primary btn-block play-btn no-print" onClick={() => setPlaying(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
            </svg>
            {t('play.button', lang)}
          </button>
        )}
      </section>

      {ok && (
        <details className="scard details" open={detail === 'detailed'}>
          <summary onClick={revealFold}>{t('result.workingTitle', lang)}</summary>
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

            <button type="button" className="scard line-link" onClick={onGraph}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          <path d="M4 19h16M4 19V5M7.5 15l4-4 3 3 5-6" />
        </svg>
        <span>{t('result.graphLine', lang)}</span>
        {graphLine && <b className="num">{graphLine}</b>}
      </button>

      <details className="scard details">
        <summary onClick={revealFold}>{t('result.details', lang)}</summary>
        <h2 className="card-title">{t('chart.swingTitle', lang)}</h2>
        <p className="text-muted">{t('chart.swingSummary', lang)}</p>
        <SwingChart run={run} say={(k) => t(k, lang)} />
        <LtCard graph={graph} say={(k) => t(k, lang)} className="details-inner" />
        <button type="button" className="link-btn" onClick={save}>
          {t('result.saveSamples', lang)}
        </button>
      </details>

      {!labCoach && <div className="dock">
        <button type="button" className="btn btn-secondary" onClick={onViva}>
          {t('result.toViva', lang)}
        </button>
        <button type="button" className="btn btn-primary" onClick={onAgain}>
          {t('result.tryAgain', lang)}
        </button>
      </div>}
    </main>
  );
}
