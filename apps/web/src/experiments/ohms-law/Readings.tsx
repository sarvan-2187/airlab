import { useEffect, useRef, useState } from 'react';
import { ohmsLawT as T } from '@airlab/content/experiments/ohms-law';
import type { OhmsResult } from '@airlab/physics/experiments/ohms-law';
import { parseReading } from '../../components/exp/readings';
import { Icon } from '../../components/Icon';
import { I_RANGE, V_RANGE, looksLikeMilliamps } from './table';
import type { Action, Row, Table, Unit } from './table';
import { cells, fixed } from './working';

type Col = keyof Row;
const cellId = (col: Col, at: number) => `ohm-${col}-${at}`;
/** Puts the keyboard in a cell. */
export const focusCell = (col: Col, at: number) => document.getElementById(cellId(col, at))?.focus();

const Head = ({ unit }: { unit: Unit }) => (
  <>
    <th scope="col">#</th>
    <th scope="col">
      <i className="ohm-v">V</i> (V)
    </th>
    <th scope="col">
      <i className="ohm-v">I</i> ({unit})
    </th>
    <th scope="col">
      <i className="ohm-v">V</i> ÷ <i className="ohm-v">I</i> (Ω)
    </th>
  </>
);

type Props = {
  table: Table;
  unit: Unit;
  onAction(a: Action): void;
  /** Rows far off the line. */
  odd: number[];
  /** The row being typed in, or null. */
  active: number | null;
  onActive(at: number | null): void;
};

/** The table the student types in. Next on the phone's keyboard goes V, I, then V of the next row. */
export function Readings({ table: t, unit, onAction, odd, active, onActive }: Props) {
  // An empty cell is only wrong once the student tries to go past it.
  const [passed, setPassed] = useState<string | null>(null);
  const body = useRef<HTMLTableSectionElement>(null);

  // The phone's keyboard opens after the focus moves: bring the row back above it.
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const show = () => {
      const at = document.activeElement;
      if (at && body.current?.contains(at)) at.closest('tr')?.scrollIntoView({ block: 'center' });
    };
    view.addEventListener('resize', show);
    return () => view.removeEventListener('resize', show);
  }, []);

  const check = (r: Row, col: Col) => parseReading(r[col], col === 'v' ? V_RANGE : I_RANGE[unit]);

  function next(at: number, col: Col) {
    const row = t.rows[at];
    if (!row || !check(row, col).ok) {
      setPassed(cellId(col, at));
      // Leaving the cell finishes the row, and Capture asks if the meter reads mA.
      if (row && col === 'i' && looksLikeMilliamps([row], unit) !== null) document.getElementById(cellId(col, at))?.blur();
      return;
    }
    setPassed(null);
    if (col === 'v') focusCell('i', at);
    else if (!check(row, 'v').ok) focusCell('v', at);
    else focusCell('v', at + 1);
  }

  let problem: string | null = null;
  const rows = t.rows.map((r, at) => {
    const v = check(r, 'v');
    const i = check(r, 'i');
    const cell = (col: Col) => {
      const id = cellId(col, at);
      const c = col === 'v' ? v : i;
      const bad = !c.ok && (passed === id || (c.reason !== 'empty' && active !== at));
      if (bad) problem ??= T(col === 'v' ? 'cell.badV' : 'cell.badI', 'en', { r: at + 1, max: `${I_RANGE[unit].max} ${unit}` });
      return (
        <td>
          <input
            id={id}
            className="ohm-in"
            inputMode="decimal"
            enterKeyHint="next"
            autoComplete="off"
            aria-label={T(`cell.${col}`, 'en', { r: at + 1, unit })}
            aria-invalid={bad || undefined}
            aria-describedby={bad ? 'ohm-problem' : undefined}
            value={r[col]}
            onChange={(e) => onAction({ type: 'edit', at, col, text: e.target.value })}
            onFocus={() => onActive(at)}
            onBlur={() => onActive(null)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return;
              e.preventDefault();
              next(at, col);
            }}
          />
        </td>
      );
    };
    const amps = i.ok ? (unit === 'mA' ? i.value / 1000 : i.value) : 0;
    const blank = r.v.trim() === '' && r.i.trim() === '';
    return (
      <tr key={at} className={odd.includes(at) ? 'ohm-odd' : undefined}>
        <td>{at + 1}</td>
        {cell('v')}
        {cell('i')}
        <td>{v.ok && i.ok && amps > 0 ? fixed(v.value / amps) : '–'}</td>
        <td>
          {!blank && (
            <button type="button" className="ohm-x" aria-label={T('remove', 'en', { r: at + 1 })} onClick={() => onAction({ type: 'remove', at })}>
              <Icon name="cross" className="" />
            </button>
          )}
        </td>
      </tr>
    );
  });

  return (
    <>
      <table className="ohm-cells">
        <thead>
          <tr>
            <Head unit={unit} />
            <td />
          </tr>
        </thead>
        <tbody ref={body}>{rows}</tbody>
      </table>
      <p id="ohm-problem" className="ohm-error" role="alert">
        {problem}
      </p>
    </>
  );
}

/** The finished table, for the result and the demo. */
export function ReadingsList({ result, unit }: { result: OhmsResult; unit: Unit }) {
  return (
    <table className="obs5">
      <thead>
        <tr>
          <Head unit={unit} />
        </tr>
      </thead>
      <tbody>
        {cells(result, unit).map((row, k) => (
          <tr key={k} className={result.rows[k]!.odd ? 'ohm-odd' : undefined}>
            {row.map((c, j) => (
              <td key={j}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
