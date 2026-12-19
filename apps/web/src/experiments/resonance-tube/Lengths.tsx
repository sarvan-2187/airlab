import { tubeT as T } from '@airlab/content/experiments/resonance-tube';
import type { TubeMark } from '@airlab/physics/experiments/resonance-tube';
import { cm } from './working';

/** The two loud points, each read with the water falling and rising, and their means. */
export function Lengths({ marks }: { marks: (TubeMark | null)[] }) {
  return (
    <table className="rt-table">
      <thead>
        <tr>
          <th scope="col">{T('table.length')}</th>
          <th scope="col">{T('table.falling')}</th>
          <th scope="col">{T('table.rising')}</th>
          <th scope="col">{T('table.mean')}</th>
        </tr>
      </thead>
      <tbody>
        {(['first', 'second'] as const).map((which, row) => {
          const pair = [marks[row * 2] ?? null, marks[row * 2 + 1] ?? null];
          const read = pair.filter((m) => m !== null);
          return (
            <tr key={which}>
              <th scope="row">{T(`table.${which}`)}</th>
              {pair.map((m, i) => (
                <td key={i}>{m ? cm(m.lengthM) : '–'}</td>
              ))}
              <td>
                <b>{read.length === 2 ? cm((read[0]!.lengthM + read[1]!.lengthM) / 2) : '–'}</b>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
