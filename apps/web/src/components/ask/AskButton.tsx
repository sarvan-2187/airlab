import { askT } from '@airlab/content';
import { Mascot } from '../../labCoach/Coach';

/** The round header button that opens Ask AirLab. */
export function AskButton({ onAsk }: { onAsk(): void }) {
  return (
    <button type="button" className="round ask-round" onClick={onAsk} aria-label={askT('ask.open')}>
      <Mascot kind="ask" size={30} />
    </button>
  );
}
