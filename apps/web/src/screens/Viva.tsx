import { useCallback } from 'react';
import { springVivaFor, t, vivaFor } from '@airlab/content';
import type { SpringVivaKey } from '@airlab/content';
import type { Lang, MistakeId } from '@airlab/contracts';
import { VivaRunner } from '../components/exp/VivaRunner';
import type { Step } from '../components/StepStrip';

type Props = {
  lang: Lang;
  mistake: MistakeId | 'none';
  /** A spring run: its own question bank, keyed by the spring's main mistake. */
  spring?: SpringVivaKey;
  onDone(): void;
  onBack(): void;
  /** The run's steps: Result, Viva, Record. */
  onStep(step: Step): void;
};

/** The pendulum's and spring's viva, on the shared runner every experiment uses. */
export function Viva({ lang, mistake, spring, onDone, onBack, onStep }: Props) {
  const questionsFor = useCallback((l: Lang) => (spring ? springVivaFor(spring, l) : vivaFor(mistake, l)), [mistake, spring]);
  return (
    <VivaRunner
      lang={lang}
      questionsFor={questionsFor}
      subtitle={mistake !== 'none' ? t(`mistake.${mistake}.title`, lang) : undefined}
      onDone={onDone}
      onBack={onBack}
      onStep={onStep}
    />
  );
}
