import { t } from '@airlab/content';
import type { Lang, StringKey } from '@airlab/contracts';
import { Icon } from './Icon';

export type Step = 'result' | 'viva' | 'record';

const STEPS: ReadonlyArray<[Step, StringKey]> = [
  ['result', 'step.result'],
  ['viva', 'tab.viva'],
  ['record', 'tab.record'],
];

/** The three steps of one run, under the run's header: result, then viva, then the practical record. */
export function StepStrip({ lang, step, onPick }: { lang: Lang; step: Step; onPick(step: Step): void }) {
  const at = STEPS.findIndex(([s]) => s === step);
  return (
    <nav className="seg step-strip no-print" aria-label={t('step.label', lang)}>
      {STEPS.map(([s, key], i) => (
        <button key={s} type="button" aria-pressed={s === step} aria-current={s === step ? 'step' : undefined} onClick={() => s !== step && onPick(s)}>
          <span className="step-row">
            <span className={`step-dot${i < at ? ' is-done' : ''}`} aria-hidden="true">
              {i < at ? <Icon name="check" className="" /> : i + 1}
            </span>
            {t(key, lang)}
          </span>
        </button>
      ))}
    </nav>
  );
}
