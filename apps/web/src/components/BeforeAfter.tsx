import { t } from '@airlab/content';
import type { Lang, MistakeId, RunResult, StringKey } from '@airlab/contracts';
import { WIDE_RELEASE_DEG } from '@airlab/physics';
import { compareRuns } from '../live/beforeAfter';
import { Icon } from './Icon';
import '../coach.css';

const title = (id: MistakeId, lang: Lang) => t(`mistake.${id}.title` as StringKey, lang);
const advice = (id: MistakeId, lang: Lang) => t(`mistake.${id}.advice` as StringKey, lang);

/** One run: measured g large, the release angle under it. Nothing but a note when it has no full swing. */
function Half({ result, label, lang }: { result: RunResult; label: StringKey; lang: Lang }) {
  const ok = result.cycles > 0;
  return (
    <div className="ba-half">
      <span className="ba-which">{t(label, lang)}</span>
      {ok ? (
        <>
          <span className="ba-g">
            {result.gMeasured.toFixed(2)}
            <small> m/s²</small>
          </span>
          <span className="ba-sub">{t('result.gMeasured', lang)}</span>
          <span className={`ba-angle${result.theta0Deg > WIDE_RELEASE_DEG ? ' is-wide' : ''}`}>
            {t('gauge.label', lang)} {result.theta0Deg.toFixed(1)}°
          </span>
        </>
      ) : (
        <span className="ba-sub ba-none">{t('compare.noSwing', lang)}</span>
      )}
    </div>
  );
}

/**
 * The run before this one next to this one, after Swing again. Measured g, because
 * that is the number technique moves; corrected g stays in the main card. The
 * headline comes from the mistake rules only.
 */
export function BeforeAfter({ last, now, lang }: { last: RunResult; now: RunResult; lang: Lang }) {
  const c = compareRuns(last, now);
  const good = c.kind === 'fixed' || c.kind === 'clean' || c.kind === 'nowClean';
  let head: string;
  let detail: string | null = null;
  switch (c.kind) {
    case 'fixed':
      head = t('compare.fixed', lang);
      detail = `${t('compare.lastHad', lang)} ${title(c.mistake, lang)}.`;
      break;
    case 'still':
    case 'other':
      head = `${t(c.kind === 'still' ? 'compare.still' : 'compare.other', lang)} ${title(c.mistake, lang)}`;
      detail = advice(c.mistake, lang);
      break;
    case 'clean':
      head = t('compare.clean', lang);
      break;
    case 'nowClean':
      head = t('compare.noneNow', lang);
      break;
  }
  return (
    <section className={`scard ba${good ? ' is-good' : ' is-bad'}`} aria-label={t('compare.title', lang)}>
      <h2 className="ba-head">
        <Icon name={good ? 'check' : 'alert'} />
        {head}
      </h2>
      {detail && <p className="ba-detail">{detail}</p>}
      <div className="ba-pair">
        <Half result={last} label="compare.last" lang={lang} />
        <Half result={now} label="compare.this" lang={lang} />
      </div>
    </section>
  );
}
