import { ohmsLawT as T } from '@airlab/content/experiments/ohms-law';
import { ExpIcon } from '../../components/exp/ExpIcon';
import { Live } from './Live';

type Props = {
  title: string;
  text: string;
  steps?: string[];
  main: [label: string, go: () => void];
  other: [label: string, go: () => void];
  onBack(): void;
};

/** A full screen that says what looks wrong and what to do about it. */
export function Problem({ title, text, steps = [], main, other, onBack }: Props) {
  return (
    <Live
      title={T('title')}
      onBack={onBack}
      actions={
        <>
          <button type="button" className="btn btn-primary btn-block" onClick={main[1]}>
            {main[0]}
          </button>
          <button type="button" className="btn btn-secondary btn-block" onClick={other[1]}>
            {other[0]}
          </button>
        </>
      }
    >
      <div className="ohm-state" role="alert">
        <span className="exp-head-icon">
          <ExpIcon id="ohms-law" />
        </span>
        <h2>{title}</h2>
        <p>{text}</p>
        {steps.length > 0 && (
          <ol>
            {steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        )}
      </div>
    </Live>
  );
}
