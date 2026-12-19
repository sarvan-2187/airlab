import { useEffect } from 'react';
import { askT } from '@airlab/content';

const SHOW_MS = 6000;

/** "Opened the viva. Undo": shown after Ask AirLab opens a screen. */
export function UndoBar({ text, onUndo, onGone }: { text: string; onUndo(): void; onGone(): void }) {
  useEffect(() => {
    const timer = setTimeout(onGone, SHOW_MS);
    return () => clearTimeout(timer);
  }, [text, onGone]);
  return (
    <div className="undo-bar" role="status">
      <span>{text}</span>
      <button type="button" className="link-btn" onClick={onUndo}>
        {askT('ask.undo')}
      </button>
    </div>
  );
}
