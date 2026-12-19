import { useEffect, useState } from 'react';
import { experimentLine, experimentTitle, labT, t } from '@airlab/content';
import type { AiTier, ExperimentId, Lang } from '@airlab/contracts';
import { AiDownload } from '../components/AiDownload';
import { Band } from '../components/Band';
import { Logo } from '../components/Logo';
import { ExpIcon } from '../components/exp/ExpIcon';
import { LastRunCard, useLastRun } from '../components/exp/LastRunCard';
import { CHIP, tierFor } from '../state/ai';
import type { AiPref } from '../state/ai';
import type { SavedRun } from '../state/db';
import { listFor } from './registry';
import { AskButton } from '../components/ask/AskButton';
import type { LabCard } from './types';

type Props = {
  lang: Lang;
  dev: boolean;
  aiPref: AiPref;
  onOpen(id: ExperimentId): void;
  onOpenRun(run: SavedRun): void;
  onSettings(): void;
  onAsk(): void;
};

/** The tier chip in the corner: what the phone check picked for this setting. */
function useTier(pref: AiPref): AiTier | null {
  const [tier, setTier] = useState<AiTier | null>(null);
  useEffect(() => {
    let alive = true;
    tierFor(pref)
      .then((x) => alive && setTier(x))
      .catch(() => alive && setTier('basic'));
    return () => {
      alive = false;
    };
  }, [pref]);
  return tier;
}

/** Ready experiments carry no tag; only the ones that are not open to everyone say so. */
const TAG = { ready: null, dev: 'lab.dev', soon: 'lab.soon' } as const;

function Tile({ card, onOpen }: { card: LabCard; onOpen(id: ExperimentId): void }) {
  const tag = TAG[card.status];
  return (
    <button type="button" className={`lab-tile is-${card.status}`} disabled={!card.openable} onClick={() => onOpen(card.id)}>
      <span className="lab-tile-top">
        <ExpIcon id={card.id} />
        {tag && <span className="lab-tag">{labT(tag)}</span>}
      </span>
      <b>{experimentTitle(card.id)}</b>
      <small>{experimentLine(card.id)}</small>
    </button>
  );
}

/** The Lab home: every experiment from the registry, Class 11 then Class 12 (Gate A, Dec 19). */
export function LabHome({ lang, dev, aiPref, onOpen, onOpenRun, onSettings, onAsk }: Props) {
  const tier = useTier(aiPref);
  const last = useLastRun();
  const cards = listFor(dev);
  const group = (cls: 11 | 12) => (
    <section className="lab-group" aria-labelledby={`lab-c${cls}`}>
      <h2 id={`lab-c${cls}`} className="lab-group-title">
        {labT(cls === 11 ? 'lab.class11' : 'lab.class12')}
      </h2>
      <div className="lab-grid">
        {cards
          .filter((c) => c.cls === cls)
          .map((c) => (
            <Tile key={c.id} card={c} onOpen={onOpen} />
          ))}
      </div>
    </section>
  );

  return (
    <main className="lab lab-home lab-index" lang={lang}>
      <Band heightPx={420} />
      <div className="lab-inner">
        <header className="topbar">
          <h1 className="brand">
            <Logo />
            {t('app.name', lang)}
          </h1>
          <span className="topbar-end">
            {tier && (
              <button type="button" className="pill" onClick={onSettings} aria-label={`${t(CHIP[tier], lang)}, ${t('settings.open', lang)}`}>
                <span className="dot" aria-hidden="true" />
                {t(CHIP[tier], lang)}
              </button>
            )}
            <AskButton onAsk={onAsk} />
            <button type="button" className="round" onClick={onSettings} aria-label={t('settings.open', lang)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden="true" focusable="false">
                <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
                <circle cx="16" cy="7" r="2" />
                <circle cx="10" cy="17" r="2" />
              </svg>
            </button>
          </span>
        </header>

        <AiDownload lang={lang} enabled={aiPref !== 'basic'} />

        <div className="lab-intro">
          <p className="lab-title">{labT('lab.title')}</p>
          <p className="lab-sub">{labT('lab.sub')}</p>
        </div>

        {last && <LastRunCard run={last} lang={lang} label={`${labT('lab.lastRun')} · ${experimentTitle('pendulum')}`} onOpen={onOpenRun} />}

        {group(11)}
        {group(12)}
        <p className="lab-foot">{labT('lab.more')}</p>
        {dev && <p className="lab-dev" role="note">{labT('lab.devBanner')}</p>}
      </div>
    </main>
  );
}
