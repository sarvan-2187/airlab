import { sonometerT as T } from '@airlab/content/experiments/sonometer';

type Props = {
  id: string;
  value: string;
  placeholder?: string;
  invalid?: boolean;
  describedBy?: string;
  /** Returns the text after a tap on − or +. */
  nudge(by: 1 | -1): string;
  onChange(text: string): void;
  disabled?: boolean;
};

/** A typed number with − and + beside it. */
export function Stepper({ id, value, placeholder, invalid, describedBy, nudge, onChange, disabled }: Props) {
  return (
    <span className="stepper">
      <button type="button" aria-label={T('less')} aria-controls={id} disabled={disabled} onClick={() => onChange(nudge(-1))}>
        −
      </button>
      <input id={id} inputMode="decimal" autoComplete="off" value={value} placeholder={placeholder} aria-invalid={invalid || undefined} aria-describedby={describedBy} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
      <button type="button" aria-label={T('more')} aria-controls={id} disabled={disabled} onClick={() => onChange(nudge(1))}>
        +
      </button>
    </span>
  );
}
