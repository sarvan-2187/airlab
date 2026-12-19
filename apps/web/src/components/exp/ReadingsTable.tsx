import { useId } from 'react';
import { parseReading } from './readings';
import type { ReadingColumn } from './readings';

type Props = {
  columns: ReadingColumn[];
  rows: Record<string, string>[];
  onChange(rows: Record<string, string>[]): void;
  /** Says why a cell is refused, e.g. "Type a number from 0 to 10 V". */
  hint(col: ReadingColumn): string;
  addLabel: string;
  /** Rows the student cannot remove below. */
  minRows?: number;
};

/** A table of typed readings. A cell that does not read is outlined and says why; nothing is guessed. */
export function ReadingsTable({ columns, rows, onChange, hint, addLabel, minRows = 1 }: Props) {
  const base = useId();
  function set(i: number, key: string, value: string) {
    onChange(rows.map((r, j) => (j === i ? { ...r, [key]: value } : r)));
  }
  return (
    <section className="scard">
      <table className="obs5">
        <thead>
          <tr>
            <th scope="col">#</th>
            {columns.map((c) => (
              <th key={c.key} scope="col">
                {c.label} ({c.unit})
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <th scope="row" className="num">
                {i + 1}
              </th>
              {columns.map((c) => {
                const raw = row[c.key] ?? '';
                const check = parseReading(raw, c);
                const bad = raw !== '' && !check.ok;
                const id = `${base}-${i}-${c.key}`;
                return (
                  <td key={c.key}>
                    <input
                      id={id}
                      className="input num"
                      inputMode="decimal"
                      value={raw}
                      aria-label={`${c.label} ${i + 1}`}
                      aria-invalid={bad}
                      aria-describedby={bad ? `${id}-why` : undefined}
                      onChange={(e) => set(i, c.key, e.target.value)}
                    />
                    {bad && (
                      <span id={`${id}-why`} className="field-error">
                        {hint(c)}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="row">
        <button type="button" className="btn btn-secondary" onClick={() => onChange([...rows, {}])}>
          {addLabel}
        </button>
        {rows.length > minRows && (
          <button type="button" className="btn btn-secondary" aria-label="−" onClick={() => onChange(rows.slice(0, -1))}>
            −
          </button>
        )}
      </div>
    </section>
  );
}
