import { Icon } from '../../components/Icon';
import { sonometerT as T } from '@airlab/content/experiments/sonometer';
import type { SonometerRow } from '@airlab/physics/experiments/sonometer';
import { cm, fixed } from './working';

/** Header and cells of the manual's table, shared by the screens and the record. A star marks a reading left out of the mean. */
export const HEAD = ['#', 'ℓ (cm)', 'n (Hz)', '1/ℓ (m⁻¹)', 'n × ℓ (Hz m)'];
export const cells = (r: SonometerRow, i: number) => [`${i + 1}${r.mark ? '*' : ''}`, cm(r.lengthM), fixed(r.nHz), fixed(r.invL, 2), fixed(r.nl)];

export function Readings({ rows, marks, onRemove }: { rows: SonometerRow[]; marks?: boolean; onRemove?(i: number): void }) {
  return (
    <table className="obs5">
      <thead>
        <tr>
          <th scope="col">#</th>
          <th scope="col">
            <i className="sono-v">ℓ</i> (cm)
          </th>
          <th scope="col">
            <i className="sono-v">n</i> (Hz)
          </th>
          <th scope="col">
            1/<i className="sono-v">ℓ</i> (m⁻¹)
          </th>
          <th scope="col">
            <i className="sono-v">n</i> × <i className="sono-v">ℓ</i> (Hz m)
          </th>
          {onRemove && <th scope="col" aria-hidden="true" />}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className={marks && r.mark ? 'sono-bad' : undefined}>
            {cells(marks ? r : { ...r, mark: undefined }, i).map((c, j) => (
              <td key={j}>{c}</td>
            ))}
            {onRemove && (
              <td className="sono-x">
                <button type="button" onClick={() => onRemove(i)} aria-label={T('remove', 'en', { r: i + 1 })}>
                  <Icon name="cross" className="" />
                </button>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
