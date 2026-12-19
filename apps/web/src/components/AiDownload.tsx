import { useEffect, useState } from 'react';
import { modelT, t } from '@airlab/content';
import type { Lang } from '@airlab/contracts';
import { checkOffer, decline, downloadState, onDownloadState, startDownload } from '../state/aiDownload';
import { Notice } from './Notice';

/** The yes-first offer for the Lite model (CONTEXT.md section 9). Renders nothing when there is nothing to ask. */
export function AiDownload({ lang, enabled }: { lang: Lang; enabled: boolean }) {
  const [s, setS] = useState(downloadState);
  useEffect(() => onDownloadState(setS), []);
  useEffect(() => {
    if (enabled) void checkOffer();
  }, [enabled]);

  if (!enabled || s.kind === 'hidden') return null;
  if (s.kind === 'done') return <Notice kind="info">{t('ai.download.done', lang)}</Notice>;

  return (
    <section className="block block-ai" aria-live="polite">
      <p className="block-title">{t('ai.download.title', lang)}</p>
      {s.kind === 'downloading' ? (
        <>
          <p>
            {t('ai.download.progress', lang)}
            {s.percent !== null && <span className="num"> · {s.percent}%</span>}
          </p>
          <progress className="dl-bar" max={100} value={s.percent ?? undefined} />
        </>
      ) : (
        <>
          <p>
            {s.kind === 'failed'
              ? t('ai.download.failed', lang)
              : s.model === 'mini'
                ? modelT('mini.body')
                : t(s.model === 'full' ? 'ai.download.bodyFull' : 'ai.download.body', lang)}
          </p>
          <div className="actions-row">
            <button type="button" className="btn btn-primary" onClick={() => startDownload(s.model)}>
              {s.kind === 'failed'
                ? t('common.retry', lang)
                : s.model === 'mini'
                  ? modelT('mini.yes')
                  : t(s.model === 'full' ? 'ai.download.yesFull' : 'ai.download.yes', lang)}
            </button>
            <button type="button" className="btn btn-secondary" onClick={decline}>
              {t('ai.download.no', lang)}
            </button>
          </div>
          {s.kind === 'offer' && s.model === 'full' && (
            <button type="button" className="btn btn-quiet" onClick={() => startDownload('lite')}>
              {t('ai.download.smaller', lang)}
            </button>
          )}
        </>
      )}
    </section>
  );
}
