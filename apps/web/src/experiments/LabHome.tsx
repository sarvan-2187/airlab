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
import { AskButton } from '../components/ask/AskButton';
import { labSections } from './labSections';
import type { LabSection, LabTile } from './labSections';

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

/** A plain flask for manual experiments AirLab has not drawn an icon for yet. */
function SoonIcon() {
  return (
    <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M16 6h8M17 6v10L9 31a3 3 0 0 0 2.7 4h16.6A3 3 0 0 0 31 31L23 16V6" />
      <path d="M13 26h14" />
    </svg>
  );
}

function Tile({ tile, ready, onOpen }: { tile: LabTile; ready: boolean; onOpen(id: ExperimentId): void }) {
  if (tile.kind === 'manual') {
    return (
      <button type="button" className="lab-tile is-soon" disabled>
        <span className="lab-tile-top">
          <SoonIcon />
          <span className="lab-tag">{labT('lab.soon')}</span>
        </span>
        <span className="lab-code">{tile.entry.code}</span>
        <b>{tile.entry.title}</b>
        <small>{tile.entry.line}</small>
      </button>
    );
  }
  const { card, code } = tile;
  const tag = TAG[card.status];
  const where = ready ? `${labT(card.cls === 11 ? 'lab.class11' : 'lab.class12')}${code ? ` · ${code}` : ''}` : code;
  return (
    <button type="button" className={`lab-tile is-${card.status}`} disabled={!card.openable} onClick={() => onOpen(card.id)}>
      <span className="lab-tile-top">
        <ExpIcon id={card.id} />
        {tag && <span className="lab-tag">{labT(tag)}</span>}
      </span>
      <span className="lab-code">{where ?? labT('lab.notInManual')}</span>
      <b>{experimentTitle(card.id)}</b>
      <small>{experimentLine(card.id)}</small>
    </button>
  );
}

const HEADING = { ready: 'lab.ready', c11: 'lab.class11', c12: 'lab.class12' } as const;

/** The Lab home: ready experiments, then the NCERT kit manual's list, Class 11 then Class 12. */
export function LabHome({ lang, dev, aiPref, onOpen, onOpenRun, onSettings, onAsk }: Props) {
  const tier = useTier(aiPref);
  const last = useLastRun();
  const group = (section: LabSection) =>
    section.tiles.length > 0 && (
      <section key={section.key} className="lab-group" aria-labelledby={`lab-${section.key}`}>
        <h2 id={`lab-${section.key}`} className="lab-group-title">
          {labT(HEADING[section.key])}
        </h2>
        <div className="lab-grid">
          {section.tiles.map((tile) => (
            <Tile
              key={tile.kind === 'exp' ? tile.card.id : `${tile.entry.cls}-${tile.entry.code}`}
              tile={tile}
              ready={section.key === 'ready'}
              onOpen={onOpen}
            />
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

        {labSections(dev).map(group)}
        <p className="lab-foot">{labT('lab.more')}</p>
        {dev && <p className="lab-dev" role="note">{labT('lab.devBanner')}</p>}
      </div>
    </main>
  );
}
