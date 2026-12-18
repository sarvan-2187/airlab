import { useState } from 'react';
import { t } from '@airlab/content';
import type { Lang } from '@airlab/contracts';
import type { Check } from '../live/checks';
import { Icon } from './Icon';

/**
 * The checks before Start. Simple: one line with the first problem, or "all
 * pass"; tap for the list. Detailed: the list is open.
 */
export function SetupChecks({ checks, lang, open: openAtFirst, angleDeg }: { checks: Check[]; lang: Lang; open: boolean; angleDeg?: number | null }) {
  const [open, setOpen] = useState(openAtFirst);
  const bad = checks.filter((c) => !c.ok);
  const allOk = bad.length === 0;
  return (
    <div className="checks">
      <button type="button" className={`checks-sum${allOk ? ' is-ok' : ' is-bad'}`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="checks-dot" aria-hidden="true">
          <Icon name={allOk ? 'check' : 'alert'} className="" />
        </span>
        <span className="checks-text">
          <b>{allOk ? t('check.allGood', lang) : t(`check.${bad[0]!.id}Bad`, lang)}</b>
          <small>
            {checks.length - bad.length} {t('play.of', lang)} {checks.length} {t('check.pass', lang)}
          </small>
        </span>
        <svg className="checks-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" focusable="false">
          <path d={open ? 'M7 14l5-5 5 5' : 'M7 10l5 5 5-5'} />
        </svg>
      </button>
      {open && (
        <ul className="checks-list" aria-label={t('check.title', lang)}>
          {checks.map((c) => (
            <li key={c.id} className={c.ok ? 'is-ok' : 'is-bad'}>
              <Icon name={c.ok ? 'check' : 'cross'} className="" />
              <span>{t(`check.${c.id}`, lang)}</span>
              {c.id === 'angle' && angleDeg != null && <b className="num checks-val">{Math.round(angleDeg)}°</b>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
