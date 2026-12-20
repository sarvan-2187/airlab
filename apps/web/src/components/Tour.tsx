import { useEffect, useRef, useState } from 'react';
import { t } from '@airlab/content';
import type { Lang, StringKey } from '@airlab/contracts';
import { PENDULUM_TOUR as DONE_KEY } from '../state/welcome';

export function tourSeen(): boolean {
  try {
    return localStorage.getItem(DONE_KEY) === '1';
  } catch {
    return true; // storage blocked: never nag
  }
}

export function resetTour(): void {
  try {
    localStorage.removeItem(DONE_KEY);
  } catch {
    // storage blocked; nothing to reset
  }
}

type Step = { title: StringKey; body: StringKey; art: string };

// Line drawings on a 120 x 80 grid: the rig, the tape, the phone, the swing.
const STEPS: Step[] = [
  { title: 'tour.hangTitle', body: 'tour.hangBody', art: 'M30 10h60M60 10v48' },
  { title: 'tour.lengthTitle', body: 'tour.lengthBody', art: 'M30 10h60M60 10v48M80 10v48M76 14l4-4 4 4M76 54l4 4 4-4' },
  { title: 'tour.markTitle', body: 'tour.markBody', art: 'M70 10h40M90 10v48M8 30h18v30H8zM30 45h34' },
  { title: 'tour.swingTitle', body: 'tour.swingBody', art: 'M30 10h60M60 10l18 46M36 62q24 12 48 0' },
];

const BOB: Array<[number, number]> = [
  [60, 62],
  [60, 62],
  [90, 62],
  [80, 60],
];

/** A short walkthrough on the first visit. It never blocks: Skip is always there and it shows once. */
export function Tour({ lang, onClose }: { lang: Lang; onClose(): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const last = i === STEPS.length - 1;
  const step = STEPS[i]!;
  const [bx, by] = BOB[i]!;

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open && typeof d.showModal === 'function') d.showModal();
  }, []);

  function close() {
    try {
      localStorage.setItem(DONE_KEY, '1');
    } catch {
      // storage blocked: the tour may show again next time, which is harmless
    }
    ref.current?.close();
    onClose();
  }

  return (
    <dialog ref={ref} className="tour" aria-labelledby="tour-title" onCancel={close} lang={lang}>
      <p className="tour-count">
        {t('tour.step', lang)} {i + 1} / {STEPS.length}
      </p>
      <svg className="tour-art" viewBox="0 0 120 80" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d={step.art} />
        <circle cx={bx} cy={by} r="6" fill="#ff7a1a" stroke="none" />
      </svg>
      <h2 id="tour-title" className="section-title">
        {t(step.title, lang)}
      </h2>
      <p className="body-text">{t(step.body, lang)}</p>
      <div className="tour-dots" aria-hidden="true">
        {STEPS.map((_, k) => (
          <span key={k} className={k === i ? 'on' : undefined} />
        ))}
      </div>
      <div className="actions-row">
        <button type="button" className="btn btn-secondary" onClick={close}>
          {t('tour.skip', lang)}
        </button>
        <button type="button" className="btn btn-primary" onClick={() => (last ? close() : setI(i + 1))} autoFocus>
          {t(last ? 'tour.start' : 'tour.next', lang)}
        </button>
      </div>
    </dialog>
  );
}
