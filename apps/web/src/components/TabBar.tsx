import { t } from '@airlab/content';
import type { Lang } from '@airlab/contracts';

export type Tab = 'lab' | 'runs' | 'graph';

const ICONS: Record<Tab, string> = {
  lab: 'M12 3v8M8 3h8M12 11l-4.5 8M12 11l4.5 8M6 21h12',
  runs: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  graph: 'M4 19h16M4 19V5M7.5 15l4-4 3 3 5-6',
};

type Props = {
  lang: Lang;
  active: Tab;
  /** Nothing scrolls behind the bar on this screen, so the edge needs no blur. */
  clear?: boolean;
  onPick(tab: Tab): void;
};

/** The one place to move between screens, always under the thumb (docs/design.md). */
export function TabBar({ lang, active, clear = false, onPick }: Props) {
  const tabs: Tab[] = ['lab', 'runs', 'graph'];
  return (
    <nav className={`tabbar no-print${clear ? ' tabbar-clear' : ''}`} aria-label={t('tab.label', lang)}>
      <div className="tabbar-glass">
        <span className="tab-lens" style={{ ['--i' as string]: tabs.indexOf(active) }} aria-hidden="true" />
        {tabs.map((tab) => {
          return (
            <button
              key={tab}
              type="button"
              className="tab"
              aria-current={tab === active ? 'page' : undefined}
              // Always handled: Runs, tapped inside a run, goes back to the list.
              onClick={() => onPick(tab)}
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
