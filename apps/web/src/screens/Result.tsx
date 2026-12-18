import { useEffect, useState } from 'react';
import { explanationTemplate, spokenFeedback, t } from '@airlab/content';
import { createExplainer, speak } from '@airlab/ai';
import type { AiTier, Lang, Mistake, RunResult } from '@airlab/contracts';
import { Band } from '../components/Band';
import { Icon } from '../components/Icon';
import { LtCard, useTodayGraph } from '../components/LtCard';
import { Notice } from '../components/Notice';
import { SwingChart } from '../components/SwingChart';
import { CHIP, tierFor } from '../state/ai';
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
  onAgain(): void;
  onSetup(): void;
  onSettings(): void;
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

/** The main mistake and the next step, read aloud in the student's language. */
function MistakeCard({ result, lang }: { result: RunResult; lang: Lang }) {
  const [voice, setVoice] = useState<'idle' | 'speaking' | 'missing'>('idle');
  const text = spokenFeedback(result, lang);
  const main = result.mistakes[0];
  async function say() {
    setVoice('speaking');
    setVoice((await speak(text, lang)) ? 'idle' : 'missing');
  }
  return (
    <section className="scard" aria-label={t('result.mainMistake', lang)}>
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
        <button type="button" className="listen" onClick={() => void say()} disabled={voice === 'speaking'} aria-busy={voice === 'speaking'}>
          <Icon name="speaker" className="" />
          {t('viva.speak', lang)}
        </button>
      </div>
      {main && <p className="text">{t(`mistake.${main.id}.advice`, lang)}</p>}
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
    </section>
  );
}

/** A bar on a 8.0 to 10.5 m/s² scale, so the gap between measured and corrected g shows. */
function GBar({ label, g, main }: { label: string; g: number | null; main?: boolean }) {
  const pct = g === null ? 0 : Math.max(4, Math.min(100, ((g - 8) / 2.5) * 100));
  return (
    <div className="bar-row">
      <span>{label}</span>
      <span className={`bar${main ? ' is-main' : ''}`}>
        <span style={{ width: `${pct}%` }} />
      </span>
      <span>{g === null ? '–' : g.toFixed(2)}</span>
    </div>
  );
}

export function Result({ runId, run, result, previous, onViva, onAgain, onSetup, onSettings, onGraph, aiPref }: Props) {
  const { lang } = run.settings;
  const explanation = useExplanation(result, lang, aiPref);
  const graph = useTodayGraph({ id: runId, run, result });

  function save() {
    const now = new Date();
    downloadJson(runFileName(now, run.settings.lengthM), buildRunExport(run, result, now));
  }

  const ok = result.cycles > 0;
  const offPct = ok ? (Math.abs(result.gCorrected - LOCAL_G) / LOCAL_G) * 100 : null;

  return (
    <main className="screen">
      <Band heightPx={330} />
      <header className="topbar">
        <button type="button" className="round" onClick={onSetup} aria-label={t('common.back', lang)}>
          <Icon name="back" className="" />
        </button>
        <span className="topbar-title">L = {run.settings.lengthM.toFixed(2)} m</span>
        {explanation.state === 'ready' ? (
          <button type="button" className="pill" onClick={onSettings} aria-label={`${t(CHIP[explanation.tier], lang)}, ${t('settings.open', lang)}`}>
            <span className="dot" aria-hidden="true" />
            {t(CHIP[explanation.tier], lang)}
          </button>
        ) : (
          <span className="round" style={{ visibility: 'hidden' }} aria-hidden="true" />
        )}
      </header>
      <h1 className="screen-title">{t('result.title', lang)}</h1>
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
        <div className="bars">
          <GBar label={t('result.gMeasured', lang)} g={ok ? result.gMeasured : null} />
          <GBar label={t('result.gCorrected', lang)} g={ok ? result.gCorrected : null} main />
        </div>
        <div className="stats3">
          <span>
            {t('result.period', lang)}
            <b>{ok ? `${result.periodS.toFixed(3)} s` : '–'}</b>
          </span>
          <span>
            {t('result.cycles', lang)}
            <b>{result.cycles}</b>
          </span>
          <span>
            {t('gauge.label', lang)}
            <b>{ok ? `${result.theta0Deg.toFixed(1)}°` : '–'}</b>
          </span>
        </div>
      </section>

      {previous && previous.result.cycles > 0 && ok && <Compare before={previous.result} after={result} lang={lang} />}

      <MistakeCard result={result} lang={lang} />

      <section className="scard" aria-busy={explanation.state === 'loading'}>
        <h2 className="card-title">{t('result.explanation', lang)}</h2>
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
      </section>

      <section className="scard">
        <h2 className="card-title">{t('chart.swingTitle', lang)}</h2>
        <p className="text-muted">{t('chart.swingSummary', lang)}</p>
        <SwingChart run={run} say={(k) => t(k, lang)} />
      </section>

      {graph.fit ? (
        <LtCard fit={graph.fit} say={(k) => t(k, lang)} />
      ) : (
        !run.settings.demo && (
          <section className="scard">
            <h2 className="card-title">{t('graph.title', lang)}</h2>
            <p className="text">
              {t('graph.needMore', lang)} <b className="num">{graph.needed}</b>
            </p>
          </section>
        )
      )}
      <button type="button" className="link-btn" onClick={onGraph}>
        {t('graph.open', lang)}
      </button>

      <button type="button" className="link-btn" onClick={save}>
        {t('result.saveSamples', lang)}
      </button>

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
