type Props = {
  label: string;
  /** Already formatted with the right significant figures; '–' when there is no result. */
  value: string;
  unit: string;
  /** e.g. "± 0.2" */
  error?: string;
  /** Up to three small figures under the big one. */
  stats?: Array<[label: string, value: string]>;
};

/** The big number of a result, as the pendulum and spring show theirs. */
export function ResultHero({ label, value, unit, error, stats = [] }: Props) {
  return (
    <section className="gcard no-print" aria-label={label}>
      <div className="hero-top">
        <p className="big">
          <span className="label">{label}</span>
          <span className="big-value">{value}</span>
          <span className="big-unit">
            {error && <> {error}</>} {unit}
          </span>
        </p>
      </div>
      {stats.length > 0 && (
        <div className="stats3">
          {stats.map(([l, v]) => (
            <span key={l}>
              {l}
              <b>{v}</b>
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
