import { t } from '@airlab/content';
import type { Lang } from '@airlab/contracts';

export type Tab = 'lab' | 'runs' | 'viva' | 'record';

const ICONS: Record<Tab, string> = {
  lab: 'M12 3v8M8 3h8M12 11l-4.5 8M12 11l4.5 8M6 21h12',
  runs: 'M4 19h16M7 16V10M12 16V5M17 16v-4',
  viva: 'M6 4.5h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 3.5v-3.5H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM8 9h8M8 12.5h5',
  record: 'M7 3h7l5 5v13H7V3ZM14 3v5h5M10 13h6M10 17h6',
};

type Props = {
  lang: Lang;
  active: Tab;
  /** Result, Viva and Record need a finished run. */
  hasRun: boolean;
  /** Nothing scrolls behind the bar on this screen, so the edge needs no blur. */
  clear?: boolean;
  onPick(tab: Tab): void;
};

/** The one place to move between screens, always under the thumb (docs/design.md). */
export function TabBar({ lang, active, hasRun, clear = false, onPick }: Props) {
  const tabs: Tab[] = ['lab', 'runs', 'viva', 'record'];
  return (
    <nav className={`tabbar no-print${clear ? ' tabbar-clear' : ''}`} aria-label={t('tab.label', lang)}>
      <div className="tabbar-glass">
        <span className="tab-lens" style={{ ['--i' as string]: tabs.indexOf(active) }} aria-hidden="true" />
        {tabs.map((tab) => {
          const locked = tab !== 'lab' && !hasRun;
          return (
            <button
              key={tab}
              type="button"
              className="tab"
              aria-current={tab === active ? 'page' : undefined}
              aria-disabled={locked || undefined}
              title={locked ? t('tab.needsRun', lang) : undefined}
              onClick={() => {
                if (!locked && tab !== active) onPick(tab);
              }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                <path d={ICONS[tab]} />
              </svg>
              <span>{t(`tab.${tab}`, lang)}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
