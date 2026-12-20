import { useCallback } from 'react';
import { springVivaFor, t, vivaFor } from '@airlab/content';
import type { SpringVivaKey } from '@airlab/content';
import type { Lang, MistakeId } from '@airlab/contracts';
import { VivaRunner } from '../components/exp/VivaRunner';
import type { Step } from '../components/StepStrip';

import { labCoachText } from '@airlab/content';
import { sessionViva } from '../labCoach/session';
import type { Session } from '../labCoach/session';

type Props = {
  session?: Session;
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
export function Viva({ session, lang, mistake, spring, onDone, onBack, onStep }: Props) {
  const questionsFor = useCallback((l: Lang) => (session ? sessionViva(session, l) : spring ? springVivaFor(spring, l) : vivaFor(mistake, l)), [mistake, spring, session]);
  return (
    <VivaRunner
      lang={lang}
      questionsFor={questionsFor}
      subtitle={session ? labCoachText(session.lang).vivaIntro : mistake !== 'none' ? t(`mistake.${mistake}.title`, lang) : undefined}
      onDone={onDone}
      onBack={onBack}
      onStep={onStep}
    />
  );
}
