import type { MouseEvent } from 'react';

/**
 * On a fold's summary: once the fold opens, scroll its first item into view, so a
 * button near the bottom of the screen never opens hidden under the dock.
 * The page's scroll-padding keeps it above the dock and tab bar.
 */
export function revealFold(e: MouseEvent<HTMLElement>): void {
  const fold = e.currentTarget.parentElement;
  requestAnimationFrame(() => {
    if (!(fold instanceof HTMLDetailsElement) || !fold.open) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    fold.querySelector(':scope > :not(summary)')?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  });
}
