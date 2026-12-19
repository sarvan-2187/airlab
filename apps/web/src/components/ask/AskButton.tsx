import { askT } from '@airlab/content';

/** The round header button that opens Ask AirLab. */
export function AskButton({ onAsk }: { onAsk(): void }) {
  return (
    <button type="button" className="round ask-round" onClick={onAsk} aria-label={askT('ask.open')}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5z" />
        <path d="M8 10h8M8 13h5" />
      </svg>
    </button>
  );
}
