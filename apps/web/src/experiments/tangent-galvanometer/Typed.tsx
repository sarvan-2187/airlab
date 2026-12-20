import { useState } from 'react';
import { tangentGalvanometerT as T } from '@airlab/content/experiments/tangent-galvanometer';
import type { TgChecks, TgReading } from '@airlab/physics/experiments/tangent-galvanometer';
import { ReadingsTable } from '../../components/exp/ReadingsTable';
import { completeRows, parseReading } from '../../components/exp/readings';
import type { ReadingColumn } from '../../components/exp/readings';
import { LIMITS } from './coil';
import { Live } from './Parts';

const ANGLE = { unit: '°', min: 1, max: 89 };
const COLUMNS: ReadingColumn[] = [
  { key: 'i', label: 'I', unit: 'A', ...LIMITS.amps },
  { key: 'a', label: 'θ₁', ...ANGLE },
  { key: 'b', label: 'θ₂', ...ANGLE },
];
const DRIFT = { min: 0, max: 45 };

/** For a student who reads the compass by eye. The same physics and the same rules. */
export function Typed({ onDone, onBack }: { onDone(readings: TgReading[], checks: TgChecks): void; onBack(): void }) {
  const [rows, setRows] = useState<Record<string, string>[]>([{}, {}, {}]);
  const [drift, setDrift] = useState('0');
  const good = completeRows(COLUMNS, rows);
  const moved = parseReading(drift, DRIFT);
  // A half-typed row would drop out of the result without a word.
  const half = rows.some((r) => Object.values(r).some((v) => v.trim() !== '') && completeRows(COLUMNS, [r]).length === 0);
  return (
    <Live
      title={T('typed.title')}
      onBack={onBack}
      actions={
        <button
          type="button"
          className="btn btn-primary btn-block"
          disabled={good.length === 0 || half || !moved.ok}
          onClick={() => onDone(good.map((r) => ({ i: r.i!, forwardDeg: r.a!, reverseDeg: r.b! })), { zeroDriftDeg: moved.ok ? moved.value : 0 })}
        >
          {T('see')}
        </button>
      }
    >
      <p className="tg-say">{T('typed.text')}</p>
      <ReadingsTable columns={COLUMNS} rows={rows} onChange={setRows} hint={(c) => T('typed.bad', 'en', { min: c.min, max: c.max })} addLabel={T('typed.add')} />
      <section className="lcard tg-card">
        <div className="tg-amps">
          <label htmlFor="tg-drift">{T('typed.drift')}</label>
          <input id="tg-drift" className="input num" inputMode="decimal" value={drift} aria-invalid={!moved.ok} aria-describedby="tg-drift-hint" onChange={(e) => setDrift(e.target.value)} />
        </div>
        <p id="tg-drift-hint" className="lcard-note">
          {T('typed.driftHint')}
        </p>
      </section>
    </Live>
  );
}
