import { ohmsLawT as T } from '@airlab/content/experiments/ohms-law';

type Props = {
  id: string;
  value: string;
  invalid?: boolean;
  describedBy?: string;
  /** Returns the text after a tap on − or +. */
  nudge(by: 1 | -1): string;
  onChange(text: string): void;
};

/** A typed number with − and + beside it. */
export function Stepper({ id, value, invalid, describedBy, nudge, onChange }: Props) {
  return (
    <span className="stepper">
      <button type="button" aria-label={T('less')} aria-controls={id} onClick={() => onChange(nudge(-1))}>
        −
      </button>
      <input id={id} inputMode="decimal" autoComplete="off" enterKeyHint="next" value={value} aria-invalid={invalid || undefined} aria-describedby={describedBy} onChange={(e) => onChange(e.target.value)} />
      <button type="button" aria-label={T('more')} aria-controls={id} onClick={() => onChange(nudge(1))}>
        +
      </button>
    </span>
  );
}
